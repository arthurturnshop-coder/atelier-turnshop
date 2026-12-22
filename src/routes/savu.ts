import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, magDe } from "../util";

// Page SAV : une seule liste pour tout ce qui revient d'un client.
// Rien n'est déplacé : la liste lit les trois sources existantes
//   - rep : prises en charge avec le tag Garantie (reparations.sous_garantie)
//   - sav : dossiers SAV créés depuis une vente (sav_dossiers)
//   - rs  : retours du site et retours de pièces au fournisseur (retours_site)
// La table sav_meta garde seulement ce qui est propre à la page SAV (type choisi, relance tous les 7 jours).
await sql`CREATE TABLE IF NOT EXISTS sav_meta (
  source TEXT NOT NULL, sid INT NOT NULL, type TEXT, relance_le DATE, maj_le TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (source, sid))`;

const TYPES = ["pose", "achat", "trott", "site", "fourn"];
const RELANCE_JOURS = 7;

// Étapes communes : recu (À traiter) · atelier (En atelier) · four (Chez le fournisseur) · pret (Prêt à rendre) · clos
function etapeRep(r: any): string {
  if (r.garantie_close === true || r.statut === "récupéré") return "clos";
  if (r.statut === "prêt") return "pret";
  if (r.garantie_demande_le && !r.garantie_close) return "four";
  if (r.statut === "en commande" || r.statut === "en attente de pièce") return "four";
  if (r.statut === "reçu") return "recu";
  return "atelier";
}
function etapeSav(d: any): string {
  if (d.type !== "garantie" || d.statut === "termine" || d.statut === "annule") return "clos";
  return d.statut === "demande_faite" ? "four" : "recu";
}
function etapeRs(r: any): string {
  if (["rembourse", "refuse", "clos"].includes(r.statut)) return "clos";
  if (r.statut === "fournisseur") return "four";
  if (r.statut === "ok") return "pret";
  if (r.statut === "recu" || r.statut === "ko") return "atelier";
  return "recu";
}
const issueSav = (d: any) => d.type === "echange" ? "Échange (bon d'achat)" : d.type === "remboursement" ? "Remboursé" : d.statut === "annule" ? "Annulé" : ({ piece_recue: "Pièce reçue", rembourse_fournisseur: "Remboursé par le fournisseur", refus: "Refusé par le fournisseur" } as any)[d.issue] ?? "Clos";
const issueRs = (r: any) => ({ rembourse: "Remboursé", refuse: "Refusé", clos: "Clôturé" } as any)[r.statut] ?? "";
const pcn = (id: number) => "PC-" + String(id).padStart(4, "0");
const iso = (d: any) => (d ? new Date(d).toISOString() : null);

export async function dossiers(mag: string | null) {
  const meta = new Map<string, any>();
  for (const m of (await sql`SELECT * FROM sav_meta`) as any[]) meta.set(m.source + ":" + m.sid, m);

  const reps = (await sql`SELECT r.id, r.statut, r.panne, r.magasin, r.client_id, r.cree_le, r.garantie_rma, r.garantie_demande_le, r.garantie_close, r.garantie_motif,
      GREATEST(r.maj_le, (SELECT max(j.date) FROM journal j WHERE j.reparation_id = r.id)) AS bouge_le,
      EXISTS (SELECT 1 FROM reparations p WHERE p.client_id = r.client_id AND p.id < r.id AND p.supprime_le IS NULL) AS deja_venu,
      trim(c.prenom || ' ' || c.nom) AS client, t.marque, t.modele
    FROM reparations r JOIN clients c ON c.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id
    WHERE r.supprime_le IS NULL AND r.sous_garantie = true
      AND (${mag}::text IS NULL OR r.magasin = ${mag} OR COALESCE(r.magasin, '') = '')`) as any[];
  const savs = (await sql`SELECT d.*, v.numero_facture, trim(cl.prenom || ' ' || cl.nom) AS client,
      GREATEST(d.cree_le, d.demande_le, d.close_le, (SELECT max(j.cree_le) FROM sav_journal j WHERE j.dossier_id = d.id)) AS bouge_le
    FROM sav_dossiers d LEFT JOIN ventes v ON v.id = d.vente_id LEFT JOIN clients cl ON cl.id = d.client_id
    WHERE (${mag}::text IS NULL OR d.magasin = ${mag} OR COALESCE(d.magasin, '') = '')`) as any[];
  const rss = (await sql`SELECT r.*,
      GREATEST(r.cree_le, r.mail_le, r.recu_le, r.teste_le, r.clos_le,
        (SELECT max(n.cree_le) FROM retours_notes n WHERE n.retour_id = r.id),
        (SELECT max(e.cree_le) FROM retours_echanges e WHERE e.retour_id = r.id)) AS bouge_le
    FROM retours_site r
    WHERE (${mag}::text IS NULL OR r.magasin = ${mag} OR COALESCE(r.magasin, '') = '')`) as any[];

  const out: any[] = [];
  for (const r of reps) {
    const m = meta.get("rep:" + r.id), etape = etapeRep(r);
    out.push({ source: "rep", sid: r.id, num: pcn(r.id), client: r.client || "", magasin: r.magasin || "",
      type: m?.type || (r.deja_venu ? "pose" : "trott"), typeDevine: !m?.type,
      probleme: r.panne || "", objet: `${r.marque ?? ""} ${r.modele ?? ""}`.trim(), origine: "Prise en charge " + pcn(r.id),
      fournisseur: "", rma: r.garantie_rma || "", etape, issue: etape === "clos" ? (r.garantie_motif || (r.statut === "récupéré" ? "Rendu au client" : "Clos")) : "",
      statutSource: r.statut, creeLe: iso(r.cree_le), bougeLe: iso(r.bouge_le), relanceAuto: !!r.garantie_demande_le && !r.garantie_close });
  }
  for (const d of savs) {
    const m = meta.get("sav:" + d.id), etape = etapeSav(d);
    out.push({ source: "sav", sid: d.id, num: "SAV-" + d.id, client: d.client || "", magasin: d.magasin || "",
      type: m?.type || "achat", typeDevine: false,
      probleme: d.motif || "", objet: d.libelle || "", origine: d.numero_facture ? "Facture " + d.numero_facture : "Ticket n° " + d.vente_id,
      fournisseur: d.fournisseur || "", rma: d.rma || "", etape, issue: etape === "clos" ? issueSav(d) : "",
      statutSource: d.statut, creeLe: iso(d.cree_le), bougeLe: iso(d.bouge_le), relanceAuto: d.type === "garantie" && etape !== "clos" });
  }
  for (const r of rss) {
    const m = meta.get("rs:" + r.id), etape = etapeRs(r), fourn = r.type === "fournisseur";
    out.push({ source: "rs", sid: r.id, num: (fourn ? "RF-" : "RS-") + r.id, client: fourn ? (r.fournisseur || "Fournisseur") : (r.nom || ""), magasin: r.magasin || "",
      type: m?.type || (fourn ? "fourn" : "site"), typeDevine: false,
      probleme: r.motif || "", objet: r.produit || "", origine: r.commande ? (fourn ? "Commande fournisseur " : "Commande ") + r.commande : "",
      fournisseur: r.fournisseur || "", rma: "", etape, issue: etape === "clos" ? issueRs(r) : "",
      statutSource: r.statut, creeLe: iso(r.cree_le), bougeLe: iso(r.bouge_le), relanceAuto: false });
  }
  const now = Date.now();
  for (const x of out) {
    const j = x.bougeLe ? Math.floor((now - new Date(x.bougeLe).getTime()) / 86400000) : 0;
    x.joursSansBouger = j;
    x.enRetard = x.etape !== "clos" && j >= RELANCE_JOURS;
  }
  out.sort((a, b) => (b.creeLe || "").localeCompare(a.creeLe || ""));
  return out;
}

app.get("/api/savu", async (c) => {
  const L = await dossiers(magDe(c));
  return c.json({ dossiers: L, retard: L.filter((x) => x.enRetard).length, relanceJours: RELANCE_JOURS });
});

// Pastille du menu : dossiers en cours sans changement depuis 7 jours.
app.get("/api/savu/retard", async (c) => {
  const L = await dossiers(magDe(c));
  return c.json({ retard: L.filter((x) => x.enRetard).length });
});

// Reclasser un dossier (type).
app.post("/api/savu/type", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const source = String(b.source ?? ""), sid = Number(b.sid), type = String(b.type ?? "");
  // Seules les prises en charge Garantie se classent à la main (pièce posée ou trottinette), une seule fois : ensuite le type est figé.
  if (source !== "rep" || !Number.isInteger(sid) || !["pose", "trott"].includes(type)) throw new AppError(400, "Type ou dossier invalide.");
  const [m] = (await sql`SELECT type FROM sav_meta WHERE source = ${source} AND sid = ${sid}`) as any[];
  if (m?.type) throw new AppError(400, "Ce dossier est déjà classé : le type ne se change plus.");
  await sql`INSERT INTO sav_meta (source, sid, type) VALUES (${source}, ${sid}, ${type})
    ON CONFLICT (source, sid) DO UPDATE SET type = ${type}, maj_le = now()`;
  return c.json({ message: "Classé." });
});

// Relance : un dossier en cours qui n'a pas bougé depuis 7 jours crée une tâche dans la to-do, puis tous les 7 jours tant qu'il ne bouge pas.
// Les dossiers déjà relancés par l'ancien système (demande faite au fournisseur) ne sont pas relancés une deuxième fois.
export async function relancerSav() {
  try {
    const L = (await dossiers(null)).filter((x) => x.enRetard && !x.relanceAuto);
    if (!L.length) return;
    const meta = new Map<string, any>();
    for (const m of (await sql`SELECT source, sid, to_char(relance_le, 'YYYY-MM-DD') AS r FROM sav_meta`) as any[]) meta.set(m.source + ":" + m.sid, m.r);
    const [{ auj }] = (await sql`SELECT (now() AT TIME ZONE 'Europe/Paris')::date::text AS auj`) as any[];
    const ETAPE: Record<string, string> = { recu: "à traiter", atelier: "en atelier", four: "chez le fournisseur", pret: "prêt à rendre" };
    for (const x of L) {
      const r = meta.get(x.source + ":" + x.sid);
      if (r && r > auj) continue;
      const texte = `SAV ${x.num} : relancer (${ETAPE[x.etape] ?? x.etape} depuis ${x.joursSansBouger} jours${x.client ? ", " + x.client : ""}${x.objet ? ", " + x.objet : ""})`;
      const [ex] = (await sql`SELECT id FROM taches WHERE fait = false AND cree_par = 'SAV' AND texte LIKE ${"SAV " + x.num + " :%"} LIMIT 1`) as any[];
      if (!ex) await sql`INSERT INTO taches (texte, echeance, priorite, cree_par, magasin, reparation_id) VALUES (${texte}, ${auj}::date, true, 'SAV', ${x.magasin || null}, ${x.source === "rep" ? x.sid : null})`;
      await sql`INSERT INTO sav_meta (source, sid, relance_le) VALUES (${x.source}, ${x.sid}, (${auj}::date + ${RELANCE_JOURS}::int))
        ON CONFLICT (source, sid) DO UPDATE SET relance_le = (${auj}::date + ${RELANCE_JOURS}::int)`;
    }
  } catch (e: any) { console.log(JSON.stringify({ event: "savu-relance", message: String(e?.message ?? e).slice(0, 200) })); }
}
setInterval(relancerSav, 30 * 60 * 1000);
setTimeout(relancerSav, 2 * 60 * 1000);

