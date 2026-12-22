import { app } from "../app";
import { sql } from "../db";
import { AppError, clean, exigeAdmin } from "../util";

// ---------- Gestes commerciaux : on offre quelque chose à UN client (prestation, montant en €, ou remise en %). ----------
// Se crée depuis le compte du client (toute l'équipe). FS le propose quand le client revient (caisse, fiche). Un seul usage.
await sql`CREATE TABLE IF NOT EXISTS gestes (
  id SERIAL PRIMARY KEY,
  client_id INTEGER NOT NULL,
  genre TEXT NOT NULL CHECK (genre IN ('presta', 'eur', 'pct')),
  presta TEXT,
  valeur_cents INTEGER NOT NULL DEFAULT 0,
  pct INTEGER NOT NULL DEFAULT 0,
  pieces BOOLEAN NOT NULL DEFAULT false,
  raison TEXT NOT NULL,
  jusqu_au DATE,
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now(),
  cree_par TEXT,
  utilise_le TIMESTAMPTZ,
  utilise_par TEXT,
  reparation_id INTEGER,
  vente_id INTEGER,
  annule_le TIMESTAMPTZ,
  annule_par TEXT,
  annule_raison TEXT
)`;
await sql`CREATE INDEX IF NOT EXISTS gestes_client ON gestes (client_id)`;

const AUJ = sql`(now() AT TIME ZONE 'Europe/Paris')::date`;
const eur = (c: number) => (c / 100).toFixed(2).replace(".", ",") + " €";
export function titreGeste(g: any): string {
  return g.genre === "presta" ? `${g.presta} offerte` : g.genre === "eur" ? `Bon de ${eur(g.valeur_cents)}` : `Remise de ${g.pct} %`;
}
function versGeste(g: any) {
  const jour = (d: any) => (d ? new Date(d).toISOString().slice(0, 10) : null);
  const etat = g.annule_le ? "annule" : g.utilise_le ? "utilise" : g.jusqu_au && jour(g.jusqu_au)! < new Date().toISOString().slice(0, 10) ? "expire" : "attente";
  return {
    id: g.id, clientId: g.client_id, genre: g.genre, presta: g.presta ?? "", valeurCents: g.valeur_cents, pct: g.pct, pieces: g.pieces,
    raison: g.raison, jusquAu: jour(g.jusqu_au), creeLe: g.cree_le, creePar: g.cree_par ?? "", utiliseLe: g.utilise_le, utilisePar: g.utilise_par ?? "",
    reparationId: g.reparation_id, venteId: g.vente_id, annuleLe: g.annule_le, annulePar: g.annule_par ?? "", annuleRaison: g.annule_raison ?? "",
    etat, titre: titreGeste(g),
  };
}

app.get("/api/gestes", async (c) => {
  const id = Number(c.req.query("clientId"));
  if (!(id > 0)) throw new AppError(404, "Client introuvable.");
  const rows = (await sql`SELECT * FROM gestes WHERE client_id = ${id} ORDER BY (utilise_le IS NULL AND annule_le IS NULL) DESC, id DESC LIMIT 50`) as any[];
  const L = rows.map(versGeste);
  return c.json({ gestes: L, enAttente: L.filter((g) => g.etat === "attente") });
});

app.post("/api/gestes", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const u = c.get("user") as any;
  const clientId = Number(b.clientId);
  const [cl] = (await sql`SELECT id FROM clients WHERE id = ${clientId}`) as any[];
  if (!cl) throw new AppError(404, "Client introuvable.");
  const genre = ["presta", "eur", "pct"].includes(b.genre) ? b.genre : "";
  if (!genre) throw new AppError(400, "Choisis ce qu'on offre.");
  const raison = clean(b.raison, 300);
  if (!raison) throw new AppError(400, "Écris pourquoi on offre ce geste.");
  const n = Number(String(b.valeur ?? "").replace(",", "."));
  let presta: string | null = null, valeur = 0, pct = 0;
  if (genre === "presta") {
    presta = clean(b.presta, 120);
    if (!presta) throw new AppError(400, "Choisis la prestation offerte.");
    valeur = Math.max(0, Math.round((Number(b.prixCents) || 0)));
  } else if (genre === "eur") {
    if (!(n > 0) || n > 2000) throw new AppError(400, "Indique le montant offert (en €).");
    valeur = Math.round(n * 100);
  } else {
    if (!(n > 0) || n > 100) throw new AppError(400, "Indique la remise (entre 1 et 100 %).");
    pct = Math.round(n);
  }
  const jq = /^\d{4}-\d{2}-\d{2}$/.test(String(b.jusquAu ?? "")) ? String(b.jusquAu) : null;
  const [g] = (await sql`INSERT INTO gestes (client_id, genre, presta, valeur_cents, pct, pieces, raison, jusqu_au, cree_par)
    VALUES (${clientId}, ${genre}, ${presta}, ${valeur}, ${pct}, ${b.pieces === true}, ${raison}, ${jq}, ${u?.prenom ?? ""}) RETURNING *`) as any[];
  return c.json({ message: "Geste commercial enregistré : il sera proposé quand le client reviendra.", geste: versGeste(g) });
});

// Utilisé sur une prise en charge (au clic depuis la fiche). En caisse, il est marqué utilisé à l'encaissement.
export async function utiliserGeste(id: number, par: string, o: { reparationId?: number | null; venteId?: number | null }) {
  const [g] = (await sql`UPDATE gestes SET utilise_le = now(), utilise_par = ${par}, reparation_id = ${o.reparationId ?? null}, vente_id = ${o.venteId ?? null}
    WHERE id = ${id} AND utilise_le IS NULL AND annule_le IS NULL AND (jusqu_au IS NULL OR jusqu_au >= ${AUJ}) RETURNING *`) as any[];
  return g ?? null;
}
app.post("/api/gestes/utiliser", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const u = c.get("user") as any;
  const rep = Number(b.reparationId) > 0 ? Number(b.reparationId) : null;
  const g = await utiliserGeste(Number(b.id), u?.prenom ?? "", { reparationId: rep });
  if (!g) throw new AppError(409, "Ce geste a déjà été utilisé, annulé ou a expiré.");
  if (rep) await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${rep}, 'note', ${"🎁 Geste commercial utilisé : " + titreGeste(g) + " (" + g.raison + ")"})`;
  return c.json({ message: "Geste commercial utilisé.", geste: versGeste(g) });
});
// Remettre en attente (si on s'est trompé de dossier) ou annuler : réservé aux admins.
app.post("/api/gestes/annuler", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const u = c.get("user") as any;
  const id = Number(b.id);
  if (b.remettre === true) {
    const [g] = (await sql`UPDATE gestes SET utilise_le = NULL, utilise_par = NULL, reparation_id = NULL, vente_id = NULL WHERE id = ${id} AND annule_le IS NULL RETURNING id`) as any[];
    if (!g) throw new AppError(404, "Geste introuvable.");
    return c.json({ message: "Geste remis en attente." });
  }
  const raison = clean(b.raison, 200);
  if (!raison) throw new AppError(400, "Indique pourquoi tu l'annules.");
  const [g] = (await sql`UPDATE gestes SET annule_le = now(), annule_par = ${u?.prenom ?? ""}, annule_raison = ${raison} WHERE id = ${id} AND annule_le IS NULL AND utilise_le IS NULL RETURNING id`) as any[];
  if (!g) throw new AppError(409, "Ce geste est déjà utilisé ou annulé.");
  return c.json({ message: "Geste annulé." });
});
