import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean, magDe, signature } from "../util";

// ===== Tickets SAV =====
// Un ticket SAV = un client + une facture d'origine (+ la prise en charge liée si la trottinette est au magasin).
// Les anciens dossiers (prises en charge Garantie, dossiers SAV des ventes, retours du site) reçoivent chacun leur ticket :
// rien n'est supprimé ni modifié dans les anciennes tables.
await sql`CREATE TABLE IF NOT EXISTS sav_tickets (
  id SERIAL PRIMARY KEY, magasin TEXT, client_id INT, type TEXT,
  reparation_id INT, vente_id INT, retour_site_id INT, sav_dossier_id INT,
  objet TEXT NOT NULL DEFAULT '', probleme TEXT NOT NULL DEFAULT '', diagnostic TEXT NOT NULL DEFAULT '',
  fournisseur TEXT NOT NULL DEFAULT '', rma TEXT NOT NULL DEFAULT '', solution TEXT NOT NULL DEFAULT '', demande_le TIMESTAMPTZ,
  etape TEXT NOT NULL DEFAULT 'recu', etape_le TIMESTAMPTZ NOT NULL DEFAULT now(), issue TEXT NOT NULL DEFAULT '', refus_motif TEXT NOT NULL DEFAULT '',
  relance_le DATE, cree_par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), clos_le TIMESTAMPTZ)`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS sav_tickets_rep ON sav_tickets (reparation_id) WHERE reparation_id IS NOT NULL`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS sav_tickets_rs ON sav_tickets (retour_site_id) WHERE retour_site_id IS NOT NULL`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS sav_tickets_sd ON sav_tickets (sav_dossier_id) WHERE sav_dossier_id IS NOT NULL`;
// Facture faite dans l'ancien logiciel (Shifter) : n°, date et montant saisis à la main, PDF joint au ticket.
await sql`ALTER TABLE sav_tickets ADD COLUMN IF NOT EXISTS facture_ext TEXT NOT NULL DEFAULT ''`;
await sql`ALTER TABLE sav_tickets ADD COLUMN IF NOT EXISTS facture_ext_le DATE`;
await sql`ALTER TABLE sav_tickets ADD COLUMN IF NOT EXISTS facture_ext_total INT`;
await sql`CREATE TABLE IF NOT EXISTS sav_ticket_journal (id SERIAL PRIMARY KEY, ticket_id INT NOT NULL, texte TEXT NOT NULL, par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`CREATE TABLE IF NOT EXISTS sav_ticket_pdfs (id SERIAL PRIMARY KEY, ticket_id INT NOT NULL, nom TEXT NOT NULL, mime TEXT NOT NULL, taille INT NOT NULL, data BYTEA NOT NULL, par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
// Table de l'étape 1 (catégorie choisie à la main) : reprise si elle existe.
await sql`CREATE TABLE IF NOT EXISTS sav_meta (source TEXT NOT NULL, sid INT NOT NULL, type TEXT, relance_le DATE, maj_le TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (source, sid))`;

const TYPES = ["pose", "achat", "trott", "site", "fourn"];
const ETAPES = ["recu", "atelier", "four", "pret", "clos"];
const RELANCE_JOURS = 7;
const DUREES_DEFAUT: Record<string, number> = { pose: 12, achat: 24, trott: 24, site: 24 }; // en mois, réglables
const STATUT_PEC: Record<string, string> = { recu: "reçu", atelier: "en réparation", four: "en attente de pièce", pret: "prêt", clos: "récupéré" };
const NOM_ETAPE: Record<string, string> = { recu: "À traiter", atelier: "En atelier", four: "Chez le fournisseur", pret: "Prêt à rendre", clos: "Clos" };
const NOM_TYPE: Record<string, string> = { pose: "pièce posée", achat: "pièce achetée", trott: "trottinette", site: "commande site", fourn: "retour fournisseur" };

function factureExt(b: any) {
  const f = b?.factureExt;
  if (!f || typeof f !== "object") return null;
  const numero = clean(f.numero, 60), date = String(f.date ?? "");
  if (!numero) throw new AppError(400, "Indique le n° de la facture Shifter.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError(400, "Indique la date de la facture Shifter.");
  const total = f.total === "" || f.total == null ? null : Math.round(Number(String(f.total).replace(",", ".")) * 100);
  return { numero, date, total: Number.isFinite(total as number) ? total : null };
}
const num = (id: number) => "SAV-" + id;
const pcn = (id: number) => "PC-" + String(id).padStart(4, "0");
const iso = (d: any) => (d ? new Date(d).toISOString() : null);
const jn = async (id: number, texte: string, c?: any) => { const u = c?.get?.("user") as any; await sql`INSERT INTO sav_ticket_journal (ticket_id, texte, par) VALUES (${id}, ${texte}, ${u?.prenom ?? ""})`; };

async function durees() {
  const rows = (await sql`SELECT cle, valeur FROM parametres WHERE cle LIKE 'sav_duree_%'`) as any[];
  const d = { ...DUREES_DEFAUT };
  for (const r of rows) { const k = String(r.cle).slice(10), n = parseInt(r.valeur, 10); if (k in d && n > 0) d[k] = n; }
  return d;
}

// Crée les tickets manquants : anciens dossiers, prises en charge passées en Garantie, dossiers créés depuis la caisse ou le site.
export async function syncTickets() {
  await sql`INSERT INTO sav_tickets (magasin, client_id, type, reparation_id, objet, probleme, rma, demande_le, etape, cree_le, etape_le, cree_par)
    SELECT r.magasin, r.client_id, m.type, r.id, trim(COALESCE(t.marque, '') || ' ' || COALESCE(t.modele, '')), COALESCE(r.panne, ''), COALESCE(r.garantie_rma, ''), r.garantie_demande_le,
      'recu', r.cree_le, r.cree_le, 'reprise'
    FROM reparations r LEFT JOIN trottinettes t ON t.id = r.trottinette_id LEFT JOIN sav_meta m ON m.source = 'rep' AND m.sid = r.id
    WHERE r.sous_garantie = true AND r.supprime_le IS NULL AND NOT EXISTS (SELECT 1 FROM sav_tickets s WHERE s.reparation_id = r.id)
    ON CONFLICT DO NOTHING`;
  await sql`INSERT INTO sav_tickets (magasin, client_id, type, vente_id, sav_dossier_id, objet, probleme, fournisseur, rma, demande_le, etape, issue, cree_le, etape_le, clos_le, cree_par)
    SELECT d.magasin, d.client_id, 'achat', d.vente_id, d.id, d.libelle, d.motif, d.fournisseur, d.rma, d.demande_le,
      CASE WHEN d.type <> 'garantie' OR d.statut IN ('termine', 'annule') THEN 'clos' WHEN d.statut = 'demande_faite' THEN 'four' ELSE 'recu' END,
      CASE WHEN d.type = 'echange' THEN 'Échange (bon d''achat)' WHEN d.type = 'remboursement' THEN 'Remboursé' WHEN d.statut = 'annule' THEN 'Annulé'
        WHEN d.issue = 'piece_recue' THEN 'Pièce reçue' WHEN d.issue = 'rembourse_fournisseur' THEN 'Remboursé par le fournisseur' WHEN d.issue = 'refus' THEN 'Refusé par le fournisseur'
        WHEN d.statut = 'termine' THEN 'Clos' ELSE '' END,
      d.cree_le, COALESCE(d.close_le, d.demande_le, d.cree_le), d.close_le, COALESCE(d.cree_par, 'reprise')
    FROM sav_dossiers d WHERE NOT EXISTS (SELECT 1 FROM sav_tickets s WHERE s.sav_dossier_id = d.id)
    ON CONFLICT DO NOTHING`;
  await sql`INSERT INTO sav_tickets (magasin, client_id, type, retour_site_id, objet, probleme, fournisseur, etape, cree_le, etape_le, cree_par)
    SELECT r.magasin, r.client_id, CASE WHEN r.type = 'fournisseur' THEN 'fourn' ELSE 'site' END, r.id, r.produit, r.motif, r.fournisseur, 'recu', r.cree_le, r.cree_le, COALESCE(NULLIF(r.par, ''), 'reprise')
    FROM retours_site r WHERE NOT EXISTS (SELECT 1 FROM sav_tickets s WHERE s.retour_site_id = r.id)
    ON CONFLICT DO NOTHING`;
}

// Étape réelle : celle de la prise en charge liée (synchronisée), celle du retour du site, sinon celle du ticket.
function etapeDe(t: any): string {
  if (t.issue && t.etape === "clos") return "clos";
  if (t.reparation_id && t.r_statut) {
    const s = t.r_statut;
    if (s === "récupéré") return "clos";
    if (s === "prêt") return "pret";
    if (s === "en commande" || s === "en attente de pièce") return "four";
    if (t.demande_le && !t.solution) return "four";
    if (s === "reçu") return "recu";
    return "atelier";
  }
  if (t.retour_site_id && t.rs_statut) {
    const s = t.rs_statut;
    if (["rembourse", "refuse", "clos"].includes(s)) return "clos";
    if (s === "fournisseur") return "four";
    if (s === "ok") return "pret";
    if (s === "recu" || s === "ko") return "atelier";
    return "recu";
  }
  return ETAPES.includes(t.etape) ? t.etape : "recu";
}
const issueRs = (s: string) => ({ rembourse: "Remboursé", refuse: "Refusé", clos: "Clôturé" } as any)[s] ?? "";

const SELECT_TICKETS = (mag: string | null, id: number | null) => sql`
  SELECT s.*, trim(COALESCE(cl.prenom, '') || ' ' || COALESCE(cl.nom, '')) AS client_nom, cl.telephone AS client_tel, cl.email AS client_email,
    r.statut AS r_statut, r.sous_garantie AS r_garantie, r.supprime_le AS r_supprime, r.garantie_demande_le AS r_gdem, r.garantie_close AS r_gclose, sd.statut AS sd_statut,
    rs.statut AS rs_statut, rs.nom AS rs_nom, rs.email AS rs_email, rs.telephone AS rs_tel, rs.commande AS rs_commande,
    v.numero_facture, v.cree_le AS facture_le, v.total_cents AS facture_total,
    GREATEST(s.etape_le, s.cree_le, s.demande_le,
      (SELECT max(j.cree_le) FROM sav_ticket_journal j WHERE j.ticket_id = s.id),
      CASE WHEN s.reparation_id IS NOT NULL THEN GREATEST(r.maj_le, (SELECT max(j.date) FROM journal j WHERE j.reparation_id = s.reparation_id)) END,
      CASE WHEN s.retour_site_id IS NOT NULL THEN GREATEST(rs.cree_le, rs.mail_le, rs.recu_le, rs.teste_le, rs.clos_le, (SELECT max(n.cree_le) FROM retours_notes n WHERE n.retour_id = s.retour_site_id)) END,
      CASE WHEN s.sav_dossier_id IS NOT NULL THEN (SELECT max(j.cree_le) FROM sav_journal j WHERE j.dossier_id = s.sav_dossier_id) END) AS bouge_le
  FROM sav_tickets s
  LEFT JOIN clients cl ON cl.id = s.client_id
  LEFT JOIN reparations r ON r.id = s.reparation_id
  LEFT JOIN retours_site rs ON rs.id = s.retour_site_id
  LEFT JOIN ventes v ON v.id = s.vente_id
  LEFT JOIN sav_dossiers sd ON sd.id = s.sav_dossier_id
  WHERE (${id}::int IS NULL OR s.id = ${id})
    AND (${mag}::text IS NULL OR s.magasin = ${mag} OR COALESCE(s.magasin, '') = '')`;

function vue(t: any, d: Record<string, number>) {
  const etape = etapeDe(t);
  // Une prise en charge dont la garantie a été retirée (sans refus enregistré sur le ticket) ne compte plus comme SAV.
  const masque = !!t.reparation_id && (!!t.r_supprime || t.r_garantie === false) && !t.issue;
  const j = t.bouge_le ? Math.floor((Date.now() - new Date(t.bouge_le).getTime()) / 86400000) : 0;
  let garantie: any = null;
  const debut = t.facture_le || t.facture_ext_le;
  if (debut && t.type && d[t.type]) {
    const fin = new Date(debut); fin.setMonth(fin.getMonth() + d[t.type]);
    const reste = Math.ceil((fin.getTime() - Date.now()) / 86400000);
    garantie = { debut: iso(debut), fin: fin.toISOString(), mois: d[t.type], ok: reste >= 0, resteJours: reste };
  }
  const client = t.client_nom || t.rs_nom || (t.type === "fourn" ? t.fournisseur || "Fournisseur" : "");
  return {
    id: t.id, num: num(t.id), magasin: t.magasin || "", type: t.type || null, client, clientId: t.client_id,
    clientTel: t.client_tel || t.rs_tel || "", clientEmail: t.client_email || t.rs_email || "",
    reparationId: t.reparation_id, pc: t.reparation_id ? pcn(t.reparation_id) : "", pcStatut: t.r_statut || "",
    venteId: t.vente_id, facture: t.vente_id ? (t.numero_facture || "Ticket n° " + t.vente_id) : t.facture_ext ? t.facture_ext + " (Shifter)" : "", factureShifter: !t.vente_id && !!t.facture_ext,
    factureExt: t.facture_ext || "", factureLe: iso(t.facture_le || t.facture_ext_le), factureTotal: t.vente_id ? (t.facture_total ?? null) : (t.facture_ext_total ?? null),
    retourSiteId: t.retour_site_id, commande: t.rs_commande || "", savDossierId: t.sav_dossier_id,
    objet: t.objet, probleme: t.probleme, diagnostic: t.diagnostic, fournisseur: t.fournisseur, rma: t.rma, solution: t.solution, demandeLe: iso(t.demande_le),
    etape, issue: etape === "clos" ? (t.issue || (t.rs_statut ? issueRs(t.rs_statut) : "") || (t.r_statut === "récupéré" ? "Rendu au client" : "Clos")) : "",
    refusMotif: t.refus_motif, creeLe: iso(t.cree_le), creePar: t.cree_par, bougeLe: iso(t.bouge_le), joursSansBouger: j,
    enRetard: etape !== "clos" && j >= RELANCE_JOURS, garantie, masque,
    // L'ancien système relance déjà ces dossiers (demande faite au fournisseur) : pas de double relance.
    relanceAncienne: (!!t.sav_dossier_id && ['a_traiter', 'demande_faite'].includes(t.sd_statut)) || (!!t.reparation_id && !!t.r_gdem && !t.r_gclose && t.r_statut !== 'récupéré'),
  };
}

export async function liste(mag: string | null) {
  await syncTickets();
  const d = await durees();
  return ((await SELECT_TICKETS(mag, null)) as any[]).map((t) => vue(t, d)).filter((x) => !x.masque).sort((a, b) => (b.creeLe || "").localeCompare(a.creeLe || ""));
}
async function unTicket(id: number, mag: string | null) {
  await syncTickets();
  const [t] = (await SELECT_TICKETS(mag, id)) as any[];
  if (!t) throw new AppError(404, "Ticket SAV introuvable.");
  return { t, v: vue(t, await durees()) };
}

app.get("/api/savu", async (c) => {
  const L = await liste(magDe(c));
  return c.json({ dossiers: L, retard: L.filter((x) => x.enRetard).length, durees: await durees() });
});
app.get("/api/savu/retard", async (c) => {
  const L = await liste(magDe(c));
  return c.json({ retard: L.filter((x) => x.enRetard).length });
});

// Fiche d'un ticket : le ticket, l'historique (ticket + prise en charge + ancien dossier), les documents.
app.get("/api/savu/ticket/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const { t, v } = await unTicket(id, magDe(c));
  const hist: any[] = (await sql`SELECT texte, par, cree_le FROM sav_ticket_journal WHERE ticket_id = ${id}`) as any[];
  if (t.reparation_id) for (const j of (await sql`SELECT texte, date FROM journal WHERE reparation_id = ${t.reparation_id}`) as any[]) hist.push({ texte: pcn(t.reparation_id) + " · " + j.texte, par: "", cree_le: j.date });
  if (t.sav_dossier_id) for (const j of (await sql`SELECT texte, par, cree_le FROM sav_journal WHERE dossier_id = ${t.sav_dossier_id}`) as any[]) hist.push(j);
  if (t.retour_site_id) for (const j of (await sql`SELECT texte, par, cree_le FROM retours_notes WHERE retour_id = ${t.retour_site_id}`) as any[]) hist.push(j);
  hist.sort((a, b) => new Date(b.cree_le).getTime() - new Date(a.cree_le).getTime());
  const pdfs = (await sql`SELECT id, nom, taille FROM sav_ticket_pdfs WHERE ticket_id = ${id} ORDER BY id`) as any[];
  return c.json({ ticket: v, historique: hist.slice(0, 200).map((h) => ({ texte: h.texte, par: h.par || "", le: iso(h.cree_le) })), pdfs });
});

// Factures du client (pour rattacher le ticket à sa facture d'origine).
app.get("/api/savu/factures", async (c) => {
  const cid = Number(c.req.query("client"));
  if (!Number.isInteger(cid) || cid <= 0) return c.json({ factures: [] });
  const fs = (await sql`SELECT v.id, v.numero_facture, v.cree_le, v.total_cents, v.magasin, v.reparation_id,
      (SELECT string_agg(l.libelle, ' · ' ORDER BY l.id) FROM vente_lignes l WHERE l.vente_id = v.id) AS lignes
    FROM ventes v WHERE v.client_id = ${cid} AND COALESCE(v.type, 'vente') = 'vente' ORDER BY v.cree_le DESC LIMIT 60`) as any[];
  return c.json({ factures: fs.map((f) => ({ id: f.id, numero: f.numero_facture || "Ticket n° " + f.id, le: iso(f.cree_le), total: f.total_cents, magasin: f.magasin || "", pc: f.reparation_id ? pcn(f.reparation_id) : "", lignes: String(f.lignes || "").slice(0, 200) })) });
});

// Création d'un ticket pour une pièce rapportée seule (sans prise en charge).
app.post("/api/savu/ticket", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const u = c.get("user") as any;
  const type = String(b.type ?? "");
  if (!["pose", "achat", "trott"].includes(type)) throw new AppError(400, "Choisis la catégorie.");
  const clientId = Number(b.clientId);
  if (!Number.isInteger(clientId) || clientId <= 0) throw new AppError(400, "Choisis le client.");
  const venteId = Number(b.venteId) || null;
  if (venteId) { const [v] = (await sql`SELECT client_id FROM ventes WHERE id = ${venteId}`) as any[]; if (!v || v.client_id !== clientId) throw new AppError(400, "Cette facture n'est pas à ce client."); }
  const probleme = clean(b.probleme, 2000);
  if (!probleme) throw new AppError(400, "Décris le problème.");
  const mag = magDe(c) ?? u?.magasin ?? null;
  const fx = venteId ? null : factureExt(b);
  const [t] = (await sql`INSERT INTO sav_tickets (magasin, client_id, type, vente_id, facture_ext, facture_ext_le, facture_ext_total, objet, probleme, cree_par)
    VALUES (${mag}, ${clientId}, ${type}, ${venteId}, ${fx?.numero ?? ""}, ${fx?.date ?? null}, ${fx?.total ?? null}, ${clean(b.objet, 200)}, ${probleme}, ${u?.prenom ?? ""}) RETURNING id`) as any[];
  await jn(t.id, "Ticket créé", c);
  return c.json({ id: t.id });
});

// Modifications d'un ticket.
app.post("/api/savu/ticket/maj", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const { t, v } = await unTicket(id, magDe(c));
  const msgs: string[] = [];
  // Catégorie : se choisit une seule fois, sur le ticket.
  if (b.type !== undefined) {
    if (t.type) throw new AppError(400, "La catégorie est déjà choisie : elle ne se change plus.");
    const allowed = t.reparation_id ? ["pose", "trott"] : TYPES;
    if (!allowed.includes(String(b.type))) throw new AppError(400, "Catégorie invalide.");
    await sql`UPDATE sav_tickets SET type = ${String(b.type)} WHERE id = ${id}`;
    msgs.push("Catégorie choisie : " + NOM_TYPE[String(b.type)]);
  }
  if (b.venteId !== undefined) {
    const vid = Number(b.venteId) || null;
    if (vid) {
      const [vv] = (await sql`SELECT client_id, numero_facture FROM ventes WHERE id = ${vid}`) as any[];
      if (!vv || (t.client_id && vv.client_id !== t.client_id)) throw new AppError(400, "Cette facture n'est pas à ce client.");
      msgs.push("Rattaché à la facture " + (vv.numero_facture || "n° " + vid));
    }
    await sql`UPDATE sav_tickets SET vente_id = ${vid}, facture_ext = CASE WHEN ${vid}::int IS NULL THEN facture_ext ELSE '' END, facture_ext_le = CASE WHEN ${vid}::int IS NULL THEN facture_ext_le ELSE NULL END WHERE id = ${id}`;
  }
  if (b.factureExt !== undefined) {
    const fx = factureExt(b);
    if (fx) {
      await sql`UPDATE sav_tickets SET vente_id = NULL, facture_ext = ${fx.numero}, facture_ext_le = ${fx.date}, facture_ext_total = ${fx.total} WHERE id = ${id}`;
      msgs.push("Rattaché à la facture Shifter " + fx.numero + " du " + fx.date.split("-").reverse().join("/"));
    }
  }
  const txt = (k: string, n: number) => (typeof b[k] === "string" ? clean(b[k], n) : null);
  const objet = txt("objet", 200), probleme = txt("probleme", 2000), diagnostic = txt("diagnostic", 2000), fournisseur = txt("fournisseur", 80), rma = txt("rma", 60), solution = txt("solution", 60);
  if (objet !== null && objet !== t.objet) await sql`UPDATE sav_tickets SET objet = ${objet} WHERE id = ${id}`;
  if (probleme !== null && probleme !== t.probleme) await sql`UPDATE sav_tickets SET probleme = ${probleme} WHERE id = ${id}`;
  if (diagnostic !== null && diagnostic !== t.diagnostic) { await sql`UPDATE sav_tickets SET diagnostic = ${diagnostic} WHERE id = ${id}`; if (diagnostic) msgs.push("Diagnostic : " + diagnostic); }
  if (fournisseur !== null && fournisseur !== t.fournisseur) await sql`UPDATE sav_tickets SET fournisseur = ${fournisseur} WHERE id = ${id}`;
  if (rma !== null && rma !== t.rma) { await sql`UPDATE sav_tickets SET rma = ${rma} WHERE id = ${id}`; if (rma) msgs.push("N° RMA : " + rma); }
  if (solution !== null && solution !== t.solution) { await sql`UPDATE sav_tickets SET solution = ${solution} WHERE id = ${id}`; if (solution) msgs.push("Solution du fournisseur : " + solution); }
  if (b.demande === true) {
    await sql`UPDATE sav_tickets SET demande_le = now(), etape = 'four', etape_le = now() WHERE id = ${id}`;
    const f = fournisseur || t.fournisseur;
    msgs.push("Demande faite au fournisseur" + (f ? " (" + f + ")" : ""));
  }
  // Étape. Sur un ticket lié à une prise en charge, l'écran change aussi le statut de la prise en charge (même appel que dans l'atelier).
  if (b.etape !== undefined) {
    const e = String(b.etape);
    if (!ETAPES.includes(e)) throw new AppError(400, "Étape inconnue.");
    if (t.retour_site_id) throw new AppError(400, "Pour un retour du site, l'avancement se fait sur le retour (bouton « Ouvrir le retour du site »).");
    await sql`UPDATE sav_tickets SET etape = ${e}, etape_le = now(), clos_le = ${e === "clos" ? sql`now()` : null}, issue = ${e === "clos" && !t.reparation_id ? (clean(b.issue, 80) || "Rendu au client") : ""} WHERE id = ${id}`;
    msgs.push("Étape : " + NOM_ETAPE[v.etape] + " → " + NOM_ETAPE[e]);
  }
  // Refus : motif obligatoire ; la prise en charge liée perd le tag Garantie et redevient une réparation normale.
  if (b.refus === true) {
    const motif = clean(b.motif, 300);
    if (!motif) throw new AppError(400, "Indique le motif du refus (ex : casse par choc, motif donné par le fournisseur).");
    await sql`UPDATE sav_tickets SET etape = 'clos', etape_le = now(), clos_le = now(), issue = 'Refusé', refus_motif = ${motif} WHERE id = ${id}`;
    if (t.reparation_id) {
      await sql`UPDATE reparations SET sous_garantie = false, maj_le = now() WHERE id = ${t.reparation_id}`;
      await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${t.reparation_id}, 'statut', ${"Garantie refusée (" + motif + ") : redevient une réparation normale" + signature(c)})`;
    }
    msgs.push("Garantie refusée : " + motif);
  }
  if (b.rouvrir === true) {
    await sql`UPDATE sav_tickets SET etape = 'recu', etape_le = now(), clos_le = NULL, issue = '', refus_motif = '' WHERE id = ${id}`;
    if (t.reparation_id) await sql`UPDATE reparations SET sous_garantie = true, maj_le = now() WHERE id = ${t.reparation_id}`;
    msgs.push("Ticket rouvert");
  }
  // Ancien dossier SAV de vente : on le ferme aussi, pour arrêter ses anciennes relances.
  if (t.sav_dossier_id && (b.refus === true || b.etape === "clos")) {
    await sql`UPDATE sav_dossiers SET statut = 'termine', issue = ${b.refus === true ? "refus" : "piece_recue"}, close_le = now(), relance_le = NULL WHERE id = ${t.sav_dossier_id} AND statut IN ('a_traiter', 'demande_faite')`;
    await sql`UPDATE taches SET fait = true, fait_le = now() WHERE fait = false AND cree_par = 'Garantie' AND texte LIKE ${"Garantie #" + t.sav_dossier_id + " %"}`;
  }
  if (b.refus === true || b.etape === "clos") await sql`UPDATE taches SET fait = true, fait_le = now() WHERE fait = false AND cree_par = 'SAV' AND texte LIKE ${"SAV " + num(id) + " :%"}`;
  for (const m of msgs) await jn(id, m, c);
  return c.json({ message: "OK", statutPec: b.etape !== undefined && t.reparation_id ? STATUT_PEC[String(b.etape)] : null, reparationId: t.reparation_id });
});

app.post("/api/savu/ticket/note", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id), texte = clean(b.texte, 1000);
  await unTicket(id, magDe(c));
  if (!texte) throw new AppError(400, "Écris la note.");
  await jn(id, texte, c);
  return c.json({ message: "OK" });
});

app.post("/api/savu/ticket/pdf", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  await unTicket(id, magDe(c));
  const data = Buffer.from(String(b.data ?? ""), "base64");
  if (!data.length) throw new AppError(400, "Fichier vide.");
  if (data.length > 4 * 1024 * 1024) throw new AppError(400, "Fichier trop lourd (4 Mo maximum).");
  const mime = String(b.mime ?? "") || "application/pdf";
  if (!/^(application\/pdf|image\/(jpeg|png|webp|gif))$/.test(mime)) throw new AppError(400, "PDF ou photo uniquement.");
  const u = c.get("user") as any;
  const nom = clean(b.nom, 120) || "document";
  await sql`INSERT INTO sav_ticket_pdfs (ticket_id, nom, mime, taille, data, par) VALUES (${id}, ${nom}, ${mime}, ${data.length}, ${data}, ${u?.prenom ?? ""})`;
  await jn(id, "Document ajouté : " + nom, c);
  return c.json({ message: "OK" });
});
app.post("/api/savu/ticket/pdf/lire", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT p.nom, p.mime, p.data, s.magasin FROM sav_ticket_pdfs p JOIN sav_tickets s ON s.id = p.ticket_id WHERE p.id = ${Number(b.id)}`) as any[];
  const mag = magDe(c);
  if (!p || (mag && p.magasin && p.magasin !== mag)) throw new AppError(404, "Document introuvable.");
  return c.json({ nom: p.nom, mime: p.mime, data: Buffer.from(p.data).toString("base64") });
});

// Durées de garantie (en mois) par catégorie.
app.post("/api/savu/durees", async (c) => {
  const u = c.get("user") as any;
  if (u?.role !== "admin" && u?.role !== "responsable") throw new AppError(403, "Réservé aux responsables.");
  const b = await c.req.json().catch(() => ({}));
  for (const k of Object.keys(DUREES_DEFAUT)) {
    const n = parseInt(String(b[k] ?? ""), 10);
    if (n > 0 && n <= 120) await sql`INSERT INTO parametres (cle, valeur) VALUES (${"sav_duree_" + k}, ${String(n)}) ON CONFLICT (cle) DO UPDATE SET valeur = ${String(n)}, maj_le = now()`;
  }
  return c.json({ durees: await durees() });
});

// Ticket lié à une prise en charge (lien « Ticket SAV » sur la fiche de la prise en charge).
app.get("/api/savu/de-pec/:id", async (c) => {
  await syncTickets();
  const [t] = (await sql`SELECT id FROM sav_tickets WHERE reparation_id = ${Number(c.req.param("id"))}`) as any[];
  return c.json({ id: t?.id ?? null, num: t ? num(t.id) : "" });
});

// Relance : un ticket en cours qui n'a pas bougé depuis 7 jours crée une tâche dans la to-do de sa boutique, puis tous les 7 jours.
export async function relancerSav() {
  try {
    const L = (await liste(null)).filter((x) => x.enRetard && !x.relanceAncienne);
    const [{ auj }] = (await sql`SELECT (now() AT TIME ZONE 'Europe/Paris')::date::text AS auj`) as any[];
    const rl = new Map<number, string>();
    for (const r of (await sql`SELECT id, to_char(relance_le, 'YYYY-MM-DD') AS r FROM sav_tickets WHERE relance_le IS NOT NULL`) as any[]) rl.set(r.id, r.r);
    for (const x of L) {
      const r = rl.get(x.id);
      if (r && r > auj) continue;
      const texte = `SAV ${x.num} : relancer (${NOM_ETAPE[x.etape].toLowerCase()} depuis ${x.joursSansBouger} jours${x.client ? ", " + x.client : ""}${x.objet ? ", " + x.objet : ""})`;
      const [ex] = (await sql`SELECT id FROM taches WHERE fait = false AND cree_par = 'SAV' AND texte LIKE ${"SAV " + x.num + " :%"} LIMIT 1`) as any[];
      if (!ex) await sql`INSERT INTO taches (texte, echeance, priorite, cree_par, magasin, reparation_id) VALUES (${texte}, ${auj}::date, true, 'SAV', ${x.magasin || null}, ${x.reparationId ?? null})`;
      await sql`UPDATE sav_tickets SET relance_le = (${auj}::date + ${RELANCE_JOURS}::int) WHERE id = ${x.id}`;
    }
  } catch (e: any) { console.log(JSON.stringify({ event: "savu-relance", message: String(e?.message ?? e).slice(0, 200) })); }
}
setInterval(relancerSav, 30 * 60 * 1000);
setTimeout(relancerSav, 2 * 60 * 1000);

// Fournisseurs (nom + email s'il est renseigné) pour « Écrire au fournisseur ».
app.get("/api/savu/fournisseurs", async (c) => {
  const rows = (await sql`SELECT * FROM fournisseurs WHERE actif = true ORDER BY nom`.catch(() => [])) as any[];
  return c.json({ fournisseurs: rows.map((f) => ({ nom: f.nom, email: f.email || f.email_commande || "" })) });
});

// Recherche pour « Nouveau SAV » : clients (nom, téléphone, e-mail) et factures FS (n° de facture).
app.get("/api/savu/cherche", async (c) => {
  const q = clean(c.req.query("q"), 80);
  if (q.length < 2) return c.json({ clients: [], factures: [] });
  const like = "%" + q.replace(/[%_]/g, "") + "%", tel = q.replace(/[^0-9]/g, "");
  const clients = (await sql`SELECT id, prenom, nom, telephone, email FROM clients
    WHERE (prenom || ' ' || nom) ILIKE ${like} OR (nom || ' ' || prenom) ILIKE ${like} OR email ILIKE ${like}
      OR (${tel.length >= 4} AND regexp_replace(COALESCE(telephone, ''), '[^0-9]', '', 'g') LIKE ${"%" + tel + "%"})
    ORDER BY nom, prenom LIMIT 8`) as any[];
  const factures = (await sql`SELECT v.id, v.numero_facture, v.cree_le, v.total_cents, v.client_id, cl.prenom, cl.nom, cl.telephone, cl.email
    FROM ventes v JOIN clients cl ON cl.id = v.client_id WHERE v.numero_facture ILIKE ${like} ORDER BY v.cree_le DESC LIMIT 5`) as any[];
  return c.json({ clients, factures: factures.map((f) => ({ id: f.id, numero: f.numero_facture, le: iso(f.cree_le), total: f.total_cents, client: { id: f.client_id, prenom: f.prenom, nom: f.nom, telephone: f.telephone, email: f.email } })) });
});
