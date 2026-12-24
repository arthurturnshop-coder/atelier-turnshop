import { enVacances } from "../vacances";
import { app } from "../app";
import { sql } from "../db";
import { genererRelancesGarantie } from "./garantie";
// Doit passer après la protection /api/* (voir auth.ts).
import "./auth";
import { lireAuto, numeroSms } from "../brevo";
import { AppError, clean, exigeAdmin, magDe } from "../util";
import { D, actif } from "../regles";

const vers = (r: any) => ({ reparationId: r.reparation_id ?? null, tel: r.telephone ?? "", client: r.client ?? "", trott: r.trott ?? "", recurrente: r.recurrente_id != null, prive: r.prive_pour != null, id: r.id, texte: r.texte, echeance: r.echeance ?? null, epingle: r.epingle === true, priorite: r.priorite === true, fait: r.fait === true, faitPar: r.fait_par ?? "", creePar: r.cree_par ?? "" });

await sql`ALTER TABLE taches ADD COLUMN IF NOT EXISTS ligne_id INT`;
await sql`ALTER TABLE taches ADD COLUMN IF NOT EXISTS retour_site_id INT`;
// Tâches privées : visibles uniquement par la personne dont c'est le prénom (NULL = tâche partagée).
await sql`ALTER TABLE taches ADD COLUMN IF NOT EXISTS prive_pour TEXT`;
await sql`ALTER TABLE taches ADD COLUMN IF NOT EXISTS magasin TEXT`;
await sql`ALTER TABLE taches_rec ADD COLUMN IF NOT EXISTS magasin TEXT`;
await sql`ALTER TABLE taches_rec ADD COLUMN IF NOT EXISTS prive_pour TEXT`;
// Avant la séparation par magasin (05/12/2026), toutes les tâches et récurrentes étaient celles d'Amiens.
await sql`UPDATE taches k SET magasin = COALESCE((SELECT r.magasin FROM reparations r WHERE r.id = k.reparation_id), 'Amiens') WHERE k.magasin IS NULL AND k.prive_pour IS NULL AND k.cree_le < '2026-12-05T10:30:00Z'`;
await sql`UPDATE taches_rec SET magasin = 'Amiens' WHERE magasin IS NULL AND prive_pour IS NULL AND cree_le < '2026-12-05T10:30:00Z'`;
// Tâche privée demandée par Arthur le 04/12/2026 (ajoutée une seule fois).
await sql`INSERT INTO taches (texte, priorite, cree_par, prive_pour) SELECT 'Changer la clé API Ewheel', true, 'Arthur', 'Arthur' WHERE NOT EXISTS (SELECT 1 FROM taches WHERE texte = 'Changer la clé API Ewheel' AND prive_pour = 'Arthur')`;
const moi = (c: any) => String(c.get("user")?.prenom ?? "");
async function exigeProprio(table: "taches" | "taches_rec", id: number, c: any) {
  const [r] = (table === "taches" ? await sql`SELECT prive_pour FROM taches WHERE id = ${id}` : await sql`SELECT prive_pour FROM taches_rec WHERE id = ${id}`) as any[];
  if (r?.prive_pour != null && r.prive_pour !== moi(c)) throw new AppError(404, "Tâche introuvable.");
  return r?.prive_pour != null;
}
// Commande pas arrivée depuis plus d'une semaine : une tâche « vérifier la commande » (une à la fois par ligne, renouvelée chaque semaine).
async function genererCommandesEnRetard() {
  if (!actif("cmdf") || enVacances()) return;
  const rows = (await sql`SELECT l.id, l.libelle, COALESCE(l.suivi, co.suivi) AS suivi, l.reparation_id, f.nom AS fournisseur, trim(c.prenom || ' ' || c.nom) AS client
    FROM commande_lignes l JOIN fournisseurs f ON f.id = l.fournisseur_id LEFT JOIN commandes co ON co.id = l.commande_id LEFT JOIN reparations r ON r.id = l.reparation_id LEFT JOIN clients c ON c.id = r.client_id
    WHERE l.statut = 'commandee' AND fs_gel(l.commandee_le) < now() - make_interval(days => ${D("cmdf_jours")}::int) AND (l.relance_le IS NULL OR fs_gel(l.relance_le) < now() - make_interval(days => ${D("cmdf_jours")}::int))
      AND NOT EXISTS (SELECT 1 FROM taches k WHERE k.ligne_id = l.id AND k.fait = false)`) as any[];
  const auj = await AUJ();
  for (const l of rows) {
    const texte = `Toujours pas arrivé : vérifier la commande « ${l.libelle} » (${l.fournisseur})${l.suivi ? ", suivi " + l.suivi : ""}${l.client ? " pour " + l.client : ""}`;
    await sql`INSERT INTO taches (texte, echeance, priorite, cree_par, reparation_id, ligne_id) VALUES (${texte}, ${auj}::date, true, 'Commande en retard', ${l.reparation_id}, ${l.id})`;
    await sql`UPDATE commande_lignes SET relance_le = now() WHERE id = ${l.id}`;
  }
}

// Retours (site / fournisseur) qui traînent : une tâche « relancer » par retour (une seule ouverte à la fois, renouvelée si ça dure).
async function genererRetoursEnRetard() {
  if (!actif("retours") || enVacances()) return;
  const rows = (await sql`SELECT id, type, statut, produit, nom, fournisseur FROM retours_site r
    WHERE statut NOT IN ('rembourse','refuse','clos')
      AND ((statut = 'demande' AND fs_gel(cree_le) < now() - make_interval(days => ${D("retour_demande")}::int))
        OR (statut = 'attente' AND fs_gel(COALESCE(mail_le, cree_le)) < now() - make_interval(days => ${D("retour_attente")}::int))
        OR (statut = 'recu' AND fs_gel(COALESCE(recu_le, cree_le)) < now() - make_interval(days => ${D("retour_recu")}::int))
        OR (statut = 'ok' AND fs_gel(COALESCE(teste_le, cree_le)) < now() - make_interval(days => ${D("retour_ok")}::int))
        OR (statut = 'ko' AND fs_gel(COALESCE(teste_le, cree_le)) < now() - make_interval(days => ${D("retour_ko")}::int))
        OR (statut = 'fournisseur' AND fs_gel(cree_le) < now() - make_interval(days => ${D("retour_fourn")}::int)))
      AND NOT EXISTS (SELECT 1 FROM taches k WHERE k.retour_site_id = r.id AND (k.fait = false OR k.cree_le > now() - interval '7 days'))`) as any[];
  const auj = await AUJ();
  const quoi: Record<string, string> = { demande: "envoyer le mail d'instructions", attente: "colis toujours pas reçu, relancer le client", recu: "colis reçu, à tester", ok: "testé OK, à rembourser dans Shopify", ko: "défaut constaté, à envoyer au fournisseur", fournisseur: "relancer le fournisseur (avoir ou remplacement)" };
  for (const r of rows) {
    const texte = `Retour R${r.id} (${r.produit}${r.nom ? ", " + r.nom : ""}${r.fournisseur ? ", " + r.fournisseur : ""}) : ${quoi[r.statut] ?? "à traiter"}`;
    await sql`INSERT INTO taches (texte, echeance, priorite, cree_par, retour_site_id) VALUES (${texte}, ${auj}::date, true, 'Retours', ${r.id})`;
  }
}

// ---------- Tâches récurrentes ----------
const AUJ = async () => ((await sql`SELECT to_char((now() AT TIME ZONE 'Europe/Paris')::date, 'YYYY-MM-DD') AS d`) as any[])[0].d as string;
const JOURS = ["", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const ajoute = (d: string, n: number) => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
function ajouteMois(d: string, n: number, jour: number) {
  const x = new Date(d + "T00:00:00Z");
  const m = x.getUTCMonth() + n, y = x.getUTCFullYear() + Math.floor(m / 12), mm = ((m % 12) + 12) % 12;
  const dernier = new Date(Date.UTC(y, mm + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, mm, Math.min(jour, dernier))).toISOString().slice(0, 10);
}
// Première date valable à partir de `depuis` (incluse) pour la règle.
function premiere(r: { unite: string; jour_semaine: number; jour_mois: number }, depuis: string) {
  if (r.unite === "semaines") { const dow = ((new Date(depuis + "T00:00:00Z").getUTCDay() + 6) % 7) + 1; return ajoute(depuis, (r.jour_semaine - dow + 7) % 7); }
  if (r.unite === "mois") { const c = ajouteMois(depuis, 0, r.jour_mois); return c >= depuis ? c : ajouteMois(depuis, 1, r.jour_mois); }
  return depuis;
}
// Date suivante après une échéance, strictement après aujourd'hui.
function suivante(r: any, de: string, auj: string) {
  let p = de;
  for (let i = 0; i < 1000 && p <= auj; i++) p = r.unite === "mois" ? ajouteMois(p, r.intervalle, r.jour_mois) : ajoute(p, r.intervalle * (r.unite === "semaines" ? 7 : 1));
  return p;
}
const libelleFreq = (r: any) => r.unite === "jours" ? (r.intervalle === 1 ? "Chaque jour" : `Tous les ${r.intervalle} jours`)
  : r.unite === "semaines" ? (r.intervalle === 1 ? `Chaque semaine (${JOURS[r.jour_semaine]})` : `Toutes les ${r.intervalle} semaines (${JOURS[r.jour_semaine]})`)
  : (r.intervalle === 1 ? `Chaque mois (le ${r.jour_mois})` : `Tous les ${r.intervalle} mois (le ${r.jour_mois})`);

// Crée les tâches arrivées à échéance (une seule tâche ouverte à la fois par récurrence).
async function genererRecurrentes() {
  if (!actif("rec")) return;
  const auj = await AUJ();
  const dues = (await sql`SELECT id, texte, unite, intervalle, jour_semaine, jour_mois, priorite, prive_pour, magasin, to_char(prochaine, 'YYYY-MM-DD') AS prochaine FROM taches_rec WHERE actif = true AND prochaine <= ${auj}::date`) as any[];
  for (const r of dues) {
    const suiv = suivante(r, r.prochaine, auj);
    const [pris] = (await sql`UPDATE taches_rec SET prochaine = ${suiv}::date WHERE id = ${r.id} AND prochaine = ${r.prochaine}::date RETURNING id`) as any[];
    if (!pris) continue;
    const [ouverte] = (await sql`SELECT id FROM taches WHERE recurrente_id = ${r.id} AND fait = false LIMIT 1`) as any[];
    if (!ouverte) await sql`INSERT INTO taches (texte, echeance, priorite, cree_par, recurrente_id, prive_pour, magasin) VALUES (${r.texte}, ${r.prochaine}::date, ${r.priorite}, 'Récurrente', ${r.id}, ${r.prive_pour ?? null}, ${r.magasin ?? null})`;
  }
}

// Rappels de rendez-vous : la veille (ou le jour même) d'un RDV, une tâche prioritaire « Rappeler le client » apparaît.
async function genererRappels() {
  const auj = await AUJ();
  const demain = ajoute(auj, 1);
  const rows0 = (await sql`SELECT r.id, c.email, c.telephone, to_char(COALESCE((r.debut AT TIME ZONE 'Europe/Paris')::date, r.date_depot), 'YYYY-MM-DD') AS jour, to_char(r.debut AT TIME ZONE 'Europe/Paris', 'HH24:MI') AS heure,
      trim(c.prenom || ' ' || c.nom) AS client, t.marque, t.modele
    FROM reparations r JOIN clients c ON c.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id
    WHERE r.supprime_le IS NULL AND r.en_magasin = false AND r.statut = 'reçu'
      AND COALESCE((r.debut AT TIME ZONE 'Europe/Paris')::date, r.date_depot) BETWEEN ${auj}::date AND ${demain}::date
      AND NOT EXISTS (SELECT 1 FROM taches k WHERE k.reparation_id = r.id AND k.cree_par = 'Rappel RDV')`) as any[];
  // Si l'envoi automatique du rappel est actif et que le client a un contact valable, inutile de créer une tâche.
  const canal = (await lireAuto()).rdv;
  const rows = rows0.filter((r) => !((canal === "email" || canal === "both") && String(r.email ?? "").trim() || (canal === "sms" || canal === "both") && numeroSms(r.telephone)));
  for (const r of rows) {
    const quand = r.jour === auj ? "aujourd'hui" : "demain";
    const texte = `Rappeler ${r.client} : RDV ${quand}${r.heure ? " à " + r.heure : ""} (${`${r.marque} ${r.modele}`.trim()})`;
    await sql`INSERT INTO taches (texte, echeance, priorite, cree_par, reparation_id) VALUES (${texte}, ${auj}::date, true, 'Rappel RDV', ${r.id})`;
  }
}

const versRec = (r: any) => ({ id: r.id, texte: r.texte, unite: r.unite, intervalle: r.intervalle, jourSemaine: r.jour_semaine, jourMois: r.jour_mois, priorite: r.priorite === true, actif: r.actif === true, prochaine: r.prochaine, libelle: libelleFreq(r) });

app.get("/api/taches/recurrentes", async (c) => {
  const prive = c.req.query("prive") === "1";
  const rows = (prive
    ? await sql`SELECT id, texte, unite, intervalle, jour_semaine, jour_mois, priorite, actif, to_char(prochaine, 'YYYY-MM-DD') AS prochaine FROM taches_rec WHERE prive_pour = ${moi(c)} ORDER BY texte`
    : await sql`SELECT id, texte, unite, intervalle, jour_semaine, jour_mois, priorite, actif, to_char(prochaine, 'YYYY-MM-DD') AS prochaine FROM taches_rec WHERE prive_pour IS NULL AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)}) ORDER BY texte`) as any[];
  return c.json(rows.map(versRec));
});

app.post("/api/recurrentes", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id0 = Number(b.id);
  const prive = id0 > 0 ? await exigeProprio("taches_rec", id0, c) : b.prive === true;
  if (!prive) exigeAdmin(c);
  const texte = clean(b.texte, 300);
  if (!texte) throw new AppError(400, "Écris la tâche.");
  const unite = ["jours", "semaines", "mois"].includes(b.unite) ? b.unite : "jours";
  const intervalle = Math.max(1, Math.min(365, Math.round(Number(b.intervalle) || 1)));
  const jourSemaine = Math.max(1, Math.min(7, Math.round(Number(b.jourSemaine) || 1)));
  const jourMois = Math.max(1, Math.min(31, Math.round(Number(b.jourMois) || 1)));
  const regle = { unite, jour_semaine: jourSemaine, jour_mois: jourMois };
  const prochaine = premiere(regle, await AUJ());
  const id = Number(b.id);
  if (id > 0) await sql`UPDATE taches_rec SET texte = ${texte}, unite = ${unite}, intervalle = ${intervalle}, jour_semaine = ${jourSemaine}, jour_mois = ${jourMois}, priorite = ${b.priorite === true}, prochaine = ${prochaine}::date WHERE id = ${id}`;
  else await sql`INSERT INTO taches_rec (texte, unite, intervalle, jour_semaine, jour_mois, priorite, prochaine, prive_pour, magasin) VALUES (${texte}, ${unite}, ${intervalle}, ${jourSemaine}, ${jourMois}, ${b.priorite === true}, ${prochaine}::date, ${prive ? moi(c) : null}, ${magDe(c)})`;
  return c.json({ message: "Tâche récurrente enregistrée." });
});
app.post("/api/recurrentes/etat", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  if (!(await exigeProprio("taches_rec", Number(b.id), c))) exigeAdmin(c);
  await sql`UPDATE taches_rec SET actif = ${b.actif === true} WHERE id = ${Number(b.id)}`;
  return c.json({ ok: true });
});
app.post("/api/recurrentes/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  if (!(await exigeProprio("taches_rec", Number(b.id), c))) exigeAdmin(c);
  await sql`DELETE FROM taches WHERE recurrente_id = ${Number(b.id)} AND fait = false`;
  await sql`UPDATE taches SET recurrente_id = NULL WHERE recurrente_id = ${Number(b.id)}`;
  await sql`DELETE FROM taches_rec WHERE id = ${Number(b.id)}`;
  return c.json({ ok: true });
});

// À faire : d'abord les tâches ouvertes (épinglées / prioritaires en haut, puis par date), puis les faites récemment.
app.get("/api/taches", async (c) => {
  await genererRecurrentes();
  await genererRappels();
  await genererCommandesEnRetard();
  try { await genererRetoursEnRetard(); } catch { /* table pas encore créée */ }
  if (!enVacances()) await genererRelancesGarantie();
  const rows = (await sql`SELECT k.id, k.recurrente_id, k.reparation_id, k.texte, to_char(k.echeance, 'YYYY-MM-DD') AS echeance, k.epingle, k.priorite, k.fait, k.fait_par, k.cree_par, k.prive_pour,
      cl.telephone, trim(cl.prenom || ' ' || cl.nom) AS client, t.marque || ' ' || t.modele AS trott
    FROM taches k LEFT JOIN reparations r ON r.id = k.reparation_id LEFT JOIN clients cl ON cl.id = r.client_id LEFT JOIN trottinettes t ON t.id = r.trottinette_id
    WHERE (k.fait = false OR (k.fait_le AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date) AND (k.prive_pour IS NULL OR k.prive_pour = ${moi(c)})
      AND (${magDe(c)}::text IS NULL OR (CASE WHEN k.reparation_id IS NOT NULL THEN COALESCE(r.magasin, k.magasin, 'Amiens') = ${magDe(c)} ELSE (k.magasin IS NULL OR k.magasin = ${magDe(c)}) END))
    ORDER BY k.fait, (k.epingle OR k.priorite) DESC, k.echeance NULLS LAST, k.id`) as any[];
  return c.json(rows.map(vers));
});

app.post("/api/taches", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const texte = clean(b.texte, 300);
  if (!texte) throw new AppError(400, "Écris la tâche.");
  const u = c.get("user");
  const e = /^\d{4}-\d{2}-\d{2}$/.test(String(b.echeance ?? "")) ? String(b.echeance) : null;
  await sql`INSERT INTO taches (texte, echeance, epingle, priorite, cree_par, prive_pour, magasin) VALUES (${texte}, ${e}, ${b.epingle === true}, ${b.priorite === true}, ${u?.prenom ?? ""}, ${b.prive === true ? moi(c) : null}, ${magDe(c)})`;
  return c.json({ message: "Tâche ajoutée." });
});

app.post("/api/taches/maj", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const u = c.get("user");
  await exigeProprio("taches", id, c);
  if (typeof b.fait === "boolean") await sql`UPDATE taches SET fait = ${b.fait}, fait_le = ${b.fait ? sql`now()` : null}, fait_par = ${b.fait ? (u?.prenom ?? "") : null} WHERE id = ${id}`;
  if (typeof b.epingle === "boolean") await sql`UPDATE taches SET epingle = ${b.epingle} WHERE id = ${id}`;
  if (typeof b.priorite === "boolean") await sql`UPDATE taches SET priorite = ${b.priorite} WHERE id = ${id}`;
  return c.json({ ok: true });
});

app.post("/api/taches/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await exigeProprio("taches", Number(b.id), c);
  await sql`DELETE FROM taches WHERE id = ${Number(b.id)}`;
  return c.json({ ok: true });
});

// Récurrences privées de départ pour Arthur (une seule fois, s'il n'en a aucune).
{
  const [deja] = (await sql`SELECT id FROM taches_rec WHERE prive_pour = 'Arthur' LIMIT 1`) as any[];
  const [u] = (await sql`SELECT 1 FROM utilisateurs WHERE prenom = 'Arthur' LIMIT 1`) as any[];
  if (!deja && u) {
    const auj = await AUJ();
    for (const [texte, jm] of [["Relevé de compte dans le logiciel", 1], ["Envoyer au cabinet", 5]] as [string, number][]) {
      const prochaine = premiere({ unite: "mois", jour_semaine: 1, jour_mois: jm }, auj);
      await sql`INSERT INTO taches_rec (texte, unite, intervalle, jour_semaine, jour_mois, priorite, prochaine, prive_pour) VALUES (${texte}, 'mois', 1, 1, ${jm}, false, ${prochaine}::date, 'Arthur')`;
    }
  }
}

// Récurrences privées d'Arthur (création unique) : facturation chaque semaine (lundi), payes le 1er de chaque mois.
{
  const [fait] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_rec_arthur'`) as any[];
  if (!fait) {
    const [u] = (await sql`SELECT prenom FROM utilisateurs WHERE role = 'admin' AND prenom ILIKE 'arthur%' ORDER BY id LIMIT 1`) as any[];
    if (u) {
      const auj = await AUJ();
      const L: [string, string, number, number][] = [["Mettre à jour la facturation", "semaines", 1, 1], ["Faire les payes", "mois", 1, 1]];
      for (const [texte, unite, js, jm] of L) {
        const [ex] = (await sql`SELECT 1 FROM taches_rec WHERE prive_pour = ${u.prenom} AND texte = ${texte}`) as any[];
        if (!ex) await sql`INSERT INTO taches_rec (texte, unite, intervalle, jour_semaine, jour_mois, priorite, prochaine, prive_pour) VALUES (${texte}, ${unite}, 1, ${js}, ${jm}, false, ${premiere({ unite, jour_semaine: js, jour_mois: jm }, auj)}::date, ${u.prenom})`;
      }
      await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_rec_arthur', '1') ON CONFLICT (cle) DO NOTHING`;
    }
  }
}

// Récurrences de l'équipe (création unique) : poubelles. Mercredi soir : poubelle ; samedi soir : poubelle jaune.
{
  const [fait] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_rec_poubelles'`) as any[];
  if (!fait) {
    const auj = await AUJ();
    for (const [texte, js] of [["Sortir la poubelle (mercredi soir)", 3], ["Sortir la poubelle jaune (samedi soir)", 6]] as [string, number][]) {
      const [ex] = (await sql`SELECT 1 FROM taches_rec WHERE prive_pour IS NULL AND texte = ${texte}`) as any[];
      if (!ex) await sql`INSERT INTO taches_rec (texte, unite, intervalle, jour_semaine, jour_mois, priorite, prochaine, prive_pour) VALUES (${texte}, 'semaines', 1, ${js}, 1, false, ${premiere({ unite: "semaines", jour_semaine: js, jour_mois: 1 }, auj)}::date, NULL)`;
    }
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_rec_poubelles', '1') ON CONFLICT (cle) DO NOTHING`;
  }
}
