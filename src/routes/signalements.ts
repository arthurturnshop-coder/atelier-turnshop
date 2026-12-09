import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean } from "../util";

// Signalements clients : « le client nous a prévenus d'un problème » — trace datée, visible de toute l'équipe, sur le profil client.
await sql`CREATE TABLE IF NOT EXISTS client_signalements (id SERIAL PRIMARY KEY, client_id INT NOT NULL, reparation_id INT, texte TEXT NOT NULL, par TEXT, cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), traite_le TIMESTAMPTZ, traite_par TEXT)`;
await sql`CREATE INDEX IF NOT EXISTS client_signalements_cli ON client_signalements (client_id)`;

app.get("/api/clients/signalements", async (c) => {
  const id = Number(c.req.query("id"));
  const rows = (await sql`SELECT s.id, s.texte, s.par, s.cree_le, s.traite_le, s.traite_par, s.reparation_id, r.date_depot, t.marque, t.modele FROM client_signalements s LEFT JOIN reparations r ON r.id = s.reparation_id LEFT JOIN trottinettes t ON t.id = r.trottinette_id WHERE s.client_id = ${id} ORDER BY s.id DESC`) as any[];
  const reps = (await sql`SELECT r.id, r.date_depot, t.marque, t.modele FROM reparations r JOIN trottinettes t ON t.id = r.trottinette_id WHERE r.client_id = ${id} AND r.supprime_le IS NULL ORDER BY r.id DESC LIMIT 30`) as any[];
  return c.json({
    items: rows.map((x) => ({ id: x.id, texte: x.texte, par: x.par, creeLe: x.cree_le, traiteLe: x.traite_le, traitePar: x.traite_par, rep: x.reparation_id, numero: x.reparation_id ? "PC-" + String(x.reparation_id).padStart(4, "0") : null, depot: x.date_depot, trott: x.marque ? x.marque + " " + x.modele : null })),
    reps: reps.map((x) => ({ id: x.id, numero: "PC-" + String(x.id).padStart(4, "0"), depot: x.date_depot, trott: x.marque + " " + x.modele })),
  });
});

app.post("/api/clients/signalements", async (c) => {
  const b = await c.req.json();
  const clientId = Number(b.clientId);
  const texte = clean(b.texte, 2000);
  if (!clientId || !texte) throw new AppError(400, "Décris le problème signalé par le client.");
  let rep: number | null = Number(b.reparationId) || null;
  if (rep) {
    const [r] = await sql`SELECT id FROM reparations WHERE id = ${rep} AND client_id = ${clientId}`;
    if (!r) rep = null;
  }
  const u = c.get("user") as any;
  await sql`INSERT INTO client_signalements (client_id, reparation_id, texte, par) VALUES (${clientId}, ${rep}, ${texte}, ${u?.prenom ?? ""})`;
  return c.json({ ok: true, message: "Signalement enregistré." });
});

app.post("/api/clients/signalements/traite", async (c) => {
  const b = await c.req.json();
  const u = c.get("user") as any;
  if (b.annule) await sql`UPDATE client_signalements SET traite_le = NULL, traite_par = NULL WHERE id = ${Number(b.id)}`;
  else await sql`UPDATE client_signalements SET traite_le = now(), traite_par = ${u?.prenom ?? ""} WHERE id = ${Number(b.id)}`;
  return c.json({ ok: true, message: b.annule ? "Signalement rouvert." : "Signalement marqué comme traité." });
});
