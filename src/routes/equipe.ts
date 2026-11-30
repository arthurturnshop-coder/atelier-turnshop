import { app } from "../app";
import { sql } from "../db";
// Doit passer après la protection /api/* (voir auth.ts).
import "./auth";
import { AppError, clean } from "../util";

// ---------- Équipe : demandes de congés, arrêts maladie, heures effectuées (chacun voit son profil, les responsables voient tout) ----------
await sql`CREATE TABLE IF NOT EXISTS equipe_absences (id SERIAL PRIMARY KEY, prenom TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'conge', date_debut DATE NOT NULL, date_fin DATE NOT NULL, motif TEXT NOT NULL DEFAULT '', statut TEXT NOT NULL DEFAULT 'demande', decide_par TEXT, decide_le TIMESTAMPTZ, cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`CREATE TABLE IF NOT EXISTS equipe_heures (id SERIAL PRIMARY KEY, prenom TEXT NOT NULL, jour DATE NOT NULL, minutes INT NOT NULL, debut TEXT NOT NULL DEFAULT '', fin TEXT NOT NULL DEFAULT '', pause_min INT NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;

const TYPES = ["conge", "maladie", "autre"];
const dateOk = (s: unknown) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const hm = (s: unknown) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s ?? "").trim()); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const moi = (c: any) => String(c.get("user")?.prenom ?? "");
// Seuls Arthur et Antoine voient les demandes de congés, les arrêts maladie et les heures des autres.
const estResp = (c: any) => /^(arthur|antoine)\b/i.test(String(c.get("user")?.prenom ?? "").trim());
const estAdmin = estResp;
const sansHeures = (p: string) => /^(arthur|antoine)\b/i.test(p.trim());
const mois = (s: unknown) => (/^\d{4}-\d{2}$/.test(String(s ?? "")) ? String(s) : new Date().toISOString().slice(0, 7));

app.get("/api/equipe", async (c) => {
  const resp = estResp(c), admin = estAdmin(c), je = moi(c);
  const m = mois(c.req.query("mois"));
  const membres = resp ? ((await sql`SELECT prenom FROM utilisateurs WHERE actif IS NOT FALSE ORDER BY prenom`) as any[]).map((r) => r.prenom) : [je];
  const qui = resp && membres.includes(String(c.req.query("qui") ?? "")) ? String(c.req.query("qui")) : je;
  const debut = m + "-01";
  const abs = (await sql`SELECT id, prenom, type, to_char(date_debut,'YYYY-MM-DD') AS debut, to_char(date_fin,'YYYY-MM-DD') AS fin, motif, statut, decide_par FROM equipe_absences WHERE (${resp} OR prenom = ${je}) AND date_fin >= (now() - interval '400 days')::date ORDER BY date_debut DESC LIMIT 200`) as any[];
  const heures = (await sql`SELECT id, to_char(jour,'YYYY-MM-DD') AS jour, minutes, debut, fin, pause_min, note FROM equipe_heures WHERE prenom = ${qui} AND jour >= ${debut}::date AND jour < (${debut}::date + interval '1 month') ORDER BY jour DESC, id DESC`) as any[];
  const totaux = resp ? ((await sql`SELECT prenom, COALESCE(SUM(minutes),0)::int AS minutes FROM equipe_heures WHERE jour >= ${debut}::date AND jour < (${debut}::date + interval '1 month') GROUP BY prenom ORDER BY prenom`) as any[]).filter((t) => !sansHeures(t.prenom)) : [];
  // Le motif d'un arrêt maladie reste privé : visible par la personne et les administrateurs seulement.
  const demandes = abs.map((a) => ({ id: a.id, prenom: a.prenom, type: a.type, debut: a.debut, fin: a.fin, motif: a.type === "maladie" && !(admin || a.prenom === je) ? "" : a.motif, statut: a.statut, decidePar: a.decide_par ?? "" }));
  return c.json({ sansHeures: sansHeures(qui), moi: je, resp, mois: m, qui, membres, demandes, heures, totalMinutes: heures.reduce((s, h) => s + h.minutes, 0), totaux });
});

app.post("/api/equipe/demande", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const type = TYPES.includes(b.type) ? b.type : "conge";
  if (!dateOk(b.debut) || !dateOk(b.fin)) throw new AppError(400, "Choisis la date de début et la date de fin.");
  if (b.fin < b.debut) throw new AppError(400, "La date de fin est avant la date de début.");
  // Un arrêt maladie se déclare (pas de validation) ; un congé attend la réponse d'un responsable.
  const statut = type === "maladie" ? "declare" : "demande";
  await sql`INSERT INTO equipe_absences (prenom, type, date_debut, date_fin, motif, statut) VALUES (${moi(c)}, ${type}, ${b.debut}::date, ${b.fin}::date, ${clean(b.motif, 300)}, ${statut})`;
  return c.json({ message: type === "maladie" ? "Arrêt maladie déclaré. Pense à remettre l'arrêt de travail à Arthur." : "Demande envoyée, Arthur ou Antoine va te répondre." });
});

app.post("/api/equipe/decision", async (c) => {
  if (!estResp(c)) throw new AppError(403, "Réservé à Arthur et Antoine.");
  const b = await c.req.json().catch(() => ({}));
  const st = b.decision === "accepte" ? "accepte" : "refuse";
  await sql`UPDATE equipe_absences SET statut = ${st}, decide_par = ${moi(c)}, decide_le = now() WHERE id = ${Number(b.id)} AND statut = 'demande'`;
  return c.json({ ok: true });
});

app.post("/api/equipe/demande/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM equipe_absences WHERE id = ${Number(b.id)} AND (prenom = ${moi(c)} OR ${estAdmin(c)})`;
  return c.json({ ok: true });
});

app.post("/api/equipe/heures", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  if (sansHeures(moi(c))) throw new AppError(400, "Arthur et Antoine ne saisissent pas d'heures.");
  if (!dateOk(b.jour)) throw new AppError(400, "Choisis le jour.");
  const d = hm(b.debut), f = hm(b.fin);
  if (d === null || f === null || f <= d) throw new AppError(400, "Heures invalides (ex : 09:00 → 18:00).");
  const pause = Math.max(0, Math.min(600, Math.round(Number(b.pause) || 0)));
  const minutes = f - d - pause;
  if (minutes <= 0) throw new AppError(400, "La pause est plus longue que la journée.");
  await sql`INSERT INTO equipe_heures (prenom, jour, minutes, debut, fin, pause_min, note) VALUES (${moi(c)}, ${b.jour}::date, ${minutes}, ${String(b.debut).trim()}, ${String(b.fin).trim()}, ${pause}, ${clean(b.note, 200)})`;
  return c.json({ message: "Heures enregistrées." });
});

app.post("/api/equipe/heures/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM equipe_heures WHERE id = ${Number(b.id)} AND (prenom = ${moi(c)} OR ${estAdmin(c)})`;
  return c.json({ ok: true });
});
