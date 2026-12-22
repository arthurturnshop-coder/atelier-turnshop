import { tagPrixManuel } from "../shopify";
import { syncTickets } from "./savu";
import { app } from "../app";
import { AVIS_DELAI_HEURES, STATUTS } from "../config";
import { lireTicket } from "./ticket";
import { sql } from "../db";
import { envoyerPret } from "../automatisations";
import { remiseMulti } from "./prestations";
import { acomptesDe } from "./acomptes";
import { trouverMaitre } from "./maitres";
import { GARDE, infosGarde } from "../garde";
import { stockageActif, stockerFichier, lireFichier, supprimerFichier } from "../stockage";
import { AppError, clean, exigeResponsable, magDe, signature } from "../util";
import { vendeurParMdp } from "./caissier";

// Numéro bidon : 060000000, 0666666666, 0612345678... (client sans portable).
export function telBidon(tel: string | null | undefined): boolean {
  let d = String(tel ?? "").replace(/\D/g, "");
  if (d.startsWith("0033")) d = "0" + d.slice(4);
  else if (d.startsWith("33") && d.length === 11) d = "0" + d.slice(2);
  if (!d) return true;
  if (d.length !== 10 || !d.startsWith("0")) return true;
  const fin = d.slice(2);
  if (new Set(fin).size <= 2) return true;
  if ("0123456789".includes(fin.slice(0, 6)) || "9876543210".includes(fin.slice(0, 6))) return true;
  return false;
}

export async function devisDe(repId: number) {
  const lignes = (await sql`SELECT d.id, d.type, d.libelle, d.quantite, d.prix_unitaire_cents, d.shopify_variant_id, d.sku, d.barcode, d.marque, d.remise_client, d.prix_manuel, d.prix_origine_cents, d.retire, d.series, (SELECT statut FROM commande_lignes cl WHERE cl.devis_ligne_id = d.id ORDER BY cl.id DESC LIMIT 1) AS cmd, (SELECT boite FROM commande_lignes cl WHERE cl.devis_ligne_id = d.id AND cl.remise_le IS NULL ORDER BY cl.id DESC LIMIT 1) AS cmd_boite FROM devis_lignes d WHERE d.reparation_id = ${repId} ORDER BY d.type DESC, d.id`) as any[];
  const total = lignes.reduce((s, l) => s + l.quantite * l.prix_unitaire_cents, 0);
  const remiseAuto = await remiseMulti(lignes.map((l) => ({ type: l.type, quantite: l.quantite, libelle: l.libelle })), total);
  const [rp] = (await sql`SELECT remise_devis_txt FROM reparations WHERE id = ${repId}`) as any[];
  const rt = ""; void rp; // remise globale abandonnée : seules les remises par ligne existent
  const rn = Number(rt.replace(/[%€]/g, ""));
  let remiseManuelleCents = 0;
  if (rt && rn > 0) remiseManuelleCents = Math.min(total - remiseAuto, rt.includes("%") ? Math.round(((total - remiseAuto) * Math.min(rn, 100)) / 100) : Math.round(rn * 100));
  const remiseMultiCents = remiseAuto + remiseManuelleCents;
  return { remiseMultiCents, remiseManuelleCents, remiseTxt: rt, netCents: total - remiseMultiCents, lignes: lignes.map((l) => ({ id: l.id, type: l.type, libelle: l.libelle, quantite: l.quantite, prixCents: l.prix_unitaire_cents, variantId: l.shopify_variant_id ?? "", sku: l.sku ?? "", barcode: l.barcode ?? "", series: l.series ?? "", commande: l.cmd ?? "", boite: l.cmd_boite ?? "", remiseClient: !!l.remise_client, prixManuel: !!l.prix_manuel, origineCents: l.prix_origine_cents ?? null, retire: !!l.retire })), totalCents: total };
}

await sql`ALTER TABLE reparations ADD COLUMN IF NOT EXISTS boite TEXT`;
await sql`ALTER TABLE reparations ADD COLUMN IF NOT EXISTS affaires TEXT`;
await sql`ALTER TABLE reparations ADD COLUMN IF NOT EXISTS affaires_autre TEXT`;
const AFFAIRES = ["Casque", "Clés", "Chargeur", "Autre"];
const affairesClean = (v: any) => (Array.isArray(v) ? AFFAIRES.filter((a) => v.includes(a)) : []);
const BOITES = ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"];

export function ligneListe(r: any, journal: any[]) {
  return {
    id: r.id,
    customerId: r.client_id,
    client: `${r.prenom} ${r.nom}`.trim(),
    phone: r.telephone ?? "",
    email: r.email ?? "",
    echeance: r.echeance ? new Date(r.echeance).toISOString().slice(0, 10) : "",
    express: r.express === true,
    aCommander: r.a_commander === true,
    pieceArrivee: r.piece_arrivee === true,
    pieceAValider: r.piece_a_valider === true,
    devisAccepte: r.devis_accepte === true && r.statut === "devis envoyé",
    aClasser: r.a_classer === true,
    trottinette: `${r.marque} ${r.modele} (N° ${r.serie})`,
    statut: r.statut,
    panne: r.panne,
    etat: r.etat,
    remarques: r.remarques,
    commentaireInterne: r.commentaire_interne,
    sousGarantie: r.sous_garantie === true,
    garantieRma: r.garantie_rma ?? "",
    garantieDemandeLe: r.garantie_demande_le ?? null,
    garantieCollecte: r.garantie_collecte === true,
    dateDepot: r.date_depot,
    avisStatut: r.avis_statut,
    avisEnvoiLe: r.avis_envoi_le,
    enMagasin: r.en_magasin !== false,
    majLe: r.maj_le ?? null,
    debut: r.debut ?? null,
    creeLe: r.cree_le ?? null,
    source: r.source ?? "",
    rdvSouhaite: r.rdv_souhaite ?? "",
    rdvStatut: r.rdv_statut ?? "",
    magasin: r.magasin ?? "",
    boite: r.boite ?? "",
    repday: r.repday === true,
    volee: r.volee === true,
    voleNote: r.vole_note ?? "",
    affaires: r.affaires ? String(r.affaires).split(",").filter(Boolean) : [],
    affairesAutre: r.affaires_autre ?? "",
    garde: infosGarde(r.pret_le, r.statut, r.abandonnee_le, r.garde_offert_par),
    abandonnee: !!r.abandonnee_le,
    journal: journal.filter((j) => j.reparation_id === r.id).map((j) => ({ date: j.date, type: j.type, texte: j.texte })),
  };
}

// Liste des réparations : vue = rdv | afaire | commande | pretes | garantie | tout. Compteurs renvoyés avec.
const garantieCol = (r: any) => r.sous_garantie === true && r.en_magasin !== false && r.statut !== "en attente de pièce" && r.statut !== "en commande" && r.statut !== "prêt";
app.get("/api/reparations", async (c) => {
  const vue = clean(c.req.query("vue"), 20) || "tout";
  const rows = (await sql`SELECT r.*, EXISTS (SELECT 1 FROM devis_envois dacc WHERE dacc.reparation_id = r.id AND dacc.statut = 'accepte') AS devis_accepte, c.prenom, c.nom, c.telephone, c.email, t.marque, t.modele, t.serie, EXISTS (SELECT 1 FROM trottinettes tv WHERE tv.vole_le IS NOT NULL AND (tv.id = t.id OR (length(t.serie) >= 5 AND lower(tv.serie) = lower(t.serie)))) AS volee, (SELECT tv.vole_note FROM trottinettes tv WHERE tv.vole_le IS NOT NULL AND (tv.id = t.id OR (length(t.serie) >= 5 AND lower(tv.serie) = lower(t.serie))) LIMIT 1) AS vole_note FROM reparations r JOIN clients c ON c.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id WHERE r.supprime_le IS NULL AND r.commande_client = false AND r.statut <> 'récupéré' AND (${magDe(c)}::text IS NULL OR r.magasin IS NULL OR r.magasin = ${magDe(c)}) ORDER BY r.maj_le DESC, r.id DESC LIMIT 300`) as any[];
  const cmdIds = new Set(((await sql`SELECT DISTINCT reparation_id FROM commande_lignes WHERE reparation_id IS NOT NULL AND statut IN ('commandee','recue')`) as any[]).map((x) => x.reparation_id));
  const expIds = new Set(((await sql`SELECT DISTINCT reparation_id FROM devis_lignes WHERE libelle ILIKE 'express%'`) as any[]).map((x) => x.reparation_id));
  for (const r of rows) r.express = expIds.has(r.id);
  const valIds = new Set(((await sql`SELECT reparation_id FROM journal WHERE texte LIKE 'Statut : devis envoyé → à faire%' AND date > now() - interval '14 days' UNION SELECT reparation_id FROM devis_envois WHERE statut = 'accepte' AND repondu_le > now() - interval '14 days'`) as any[]).map((x) => x.reparation_id));
  const estValide = (r: any) => r.en_magasin !== false && !r.devis_classe_le && ((valIds.has(r.id) && ["reçu", "diagnostic", "à faire", "en réparation"].includes(r.statut)) || (r.statut === "devis envoyé" && r.devis_accepte === true));
  for (const r of rows) r.a_classer = estValide(r);
  for (const r of rows) r.a_commander = r.statut === "en attente de pièce" && !cmdIds.has(r.id);
  const compteurs = {
    rdv: rows.filter((r) => r.en_magasin === false).length,
    afaire: rows.filter((r) => r.en_magasin !== false && r.repday !== true && ["reçu", "à faire", "en réparation"].includes(r.statut)).length,
    repday: rows.filter((r) => r.en_magasin !== false && r.repday === true && ["reçu", "diagnostic", "à faire", "en réparation"].includes(r.statut)).length,
    diag: rows.filter((r) => r.en_magasin !== false && r.repday !== true && r.statut === "diagnostic").length,
    attente: rows.filter((r) => r.en_magasin !== false && r.statut === "devis envoyé" && r.devis_accepte !== true).length,
    valide: rows.filter(estValide).length,
    commande: rows.filter((r) => (r.statut === "en commande" || r.statut === "en attente de pièce") && !r.a_commander).length,
    acommander: rows.filter((r) => r.a_commander).length,
    pretes: rows.filter((r) => r.statut === "prêt").length,
    garantie: rows.filter(garantieCol).length,
    tout: rows.length,
  };
  const filtre = (r: any) => {
    if (vue === "rdv") return r.en_magasin === false;
    if (vue === "repday") return r.en_magasin !== false && r.repday === true && ["reçu", "diagnostic", "à faire", "en réparation"].includes(r.statut);
    if (vue === "diag") return r.en_magasin !== false && r.repday !== true && r.statut === "diagnostic";
    if (vue === "afaire") return r.en_magasin !== false && r.repday !== true && ["reçu", "à faire", "en réparation"].includes(r.statut);
    if (vue === "attente") return r.en_magasin !== false && r.statut === "devis envoyé" && r.devis_accepte !== true;
    if (vue === "valide") return estValide(r);
    if (vue === "commande") return (r.statut === "en commande" || r.statut === "en attente de pièce") && !r.a_commander;
    if (vue === "acommander") return r.a_commander === true;
    if (vue === "pretes") return r.statut === "prêt";
    if (vue === "garantie") return garantieCol(r);
    return true;
  };
  const sel = rows.filter(filtre).slice(0, 300);
  const ids = sel.map((r) => r.id);
  const journal = ids.length ? ((await sql`SELECT reparation_id, date, type, texte FROM journal WHERE reparation_id = ANY(${ids}) ORDER BY id`) as any[]) : [];
  return c.json({ compteurs, reparations: sel.map((r) => ligneListe(r, journal)) });
});

// Déclarer / retirer « véhicule volé » : marque la trottinette et toute autre fiche portant le même numéro de série.
app.post("/api/reparations/vole", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [r] = (await sql`SELECT r.id, t.id AS tid, t.serie FROM reparations r JOIN trottinettes t ON t.id = r.trottinette_id WHERE r.id = ${Number(b.id)}`) as any[];
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const note = clean(b.note, 300);
  if (b.v === true) await sql`UPDATE trottinettes SET vole_le = now(), vole_note = ${note} WHERE id = ${r.tid} OR (length(${r.serie}) >= 5 AND lower(serie) = lower(${r.serie}))`;
  else await sql`UPDATE trottinettes SET vole_le = NULL, vole_note = '' WHERE id = ${r.tid} OR (length(${r.serie}) >= 5 AND lower(serie) = lower(${r.serie}))`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'note', ${(b.v === true ? "🚨 Véhicule déclaré VOLÉ" + (note ? " : " + note : "") : "Déclaration de vol retirée") + signature(c)})`;
  return c.json({ ok: true });
});

// Même chose depuis la fiche du véhicule (page client).
app.post("/api/trottinettes/vole", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [t] = (await sql`SELECT id, serie FROM trottinettes WHERE id = ${Number(b.trottinetteId)}`) as any[];
  if (!t) throw new AppError(404, "Trottinette introuvable.");
  const note = clean(b.note, 300);
  if (b.v === true) await sql`UPDATE trottinettes SET vole_le = now(), vole_note = ${note} WHERE id = ${t.id} OR (length(${t.serie}) >= 5 AND lower(serie) = lower(${t.serie}))`;
  else await sql`UPDATE trottinettes SET vole_le = NULL, vole_note = '' WHERE id = ${t.id} OR (length(${t.serie}) >= 5 AND lower(serie) = lower(${t.serie}))`;
  return c.json({ ok: true });
});

// Offrir le gardiennage : demande le code de la personne qui l'offre, le trace dans le journal.
app.post("/api/reparations/garde-offrir", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [r] = await sql`SELECT id, statut, pret_le, garde_offert_par FROM reparations WHERE id = ${id} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const par = await vendeurParMdp(c, b.mdpCaissier);
  if (b.annuler === true) {
    await sql`UPDATE reparations SET garde_offert_par = NULL, garde_offert_le = NULL, maj_le = now() WHERE id = ${id}`;
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${"Gardiennage de nouveau facturé (offre retirée par " + par + ")"})`;
    return c.json({ message: "Gardiennage de nouveau facturé." });
  }
  const g = infosGarde(r.pret_le, r.statut, null);
  await sql`UPDATE reparations SET garde_offert_par = ${par}, garde_offert_le = now(), maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${"🎁 Gardiennage offert par " + par + (g && g.fraisCents > 0 ? " (" + (g.fraisCents / 100).toFixed(2).replace(".", ",") + " € à ce jour)" : "")})`;
  return c.json({ message: "Gardiennage offert à la cliente." });
});

// Repday (réparation dans la journée) : on/off. Express : ajoute une ligne « Express » +10 € au devis.
app.post("/api/reparations/repday", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [r] = await sql`SELECT id FROM reparations WHERE id = ${id} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  await sql`UPDATE reparations SET repday = ${b.v === true}, maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${(b.v === true ? "Repday activé" : "Repday retiré") + signature(c)})`;
  return c.json({ ok: true });
});
app.post("/api/reparations/echeance", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [r] = await sql`SELECT id FROM reparations WHERE id = ${id} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const d = /^\d{4}-\d{2}-\d{2}$/.test(b.date ?? "") ? b.date : null;
  await sql`UPDATE reparations SET echeance = ${d}, maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${(d ? "Prévue pour le " + d.split("-").reverse().join("/") : "Échéance retirée") + signature(c)})`;
  return c.json({ ok: true });
});

app.post("/api/reparations/express", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [r] = await sql`SELECT id FROM reparations WHERE id = ${id} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const [ex] = await sql`SELECT id FROM devis_lignes WHERE reparation_id = ${id} AND libelle = 'Express' LIMIT 1`;
  if (ex) throw new AppError(400, "Express déjà ajouté au devis.");
  await sql`INSERT INTO devis_lignes (reparation_id, type, libelle, quantite, prix_unitaire_cents) VALUES (${id}, 'main_oeuvre', 'Express', 1, 1000)`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${"Express +10 € ajouté" + signature(c)})`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${id}`;
  return c.json({ ok: true });
});

// « Devis validé : à classer » : le dossier a été classé (À faire / À commander choisi), il sort de la vue Devis validé.
app.post("/api/reparations/classer-devis", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  await sql`UPDATE reparations SET devis_classe_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${`Devis validé classé${signature(c)}`})`;
  return c.json({ ok: true });
});

// Fiche détaillée d'une réparation (ouverte au clic sur le ticket).
app.get("/api/reparation", async (c) => {
  const id = Number(c.req.query("id"));
  const [r] = (await sql`SELECT r.*, EXISTS (SELECT 1 FROM devis_envois dacc WHERE dacc.reparation_id = r.id AND dacc.statut = 'accepte') AS devis_accepte, c.prenom, c.nom, c.telephone, c.email, t.marque, t.modele, t.serie, EXISTS (SELECT 1 FROM trottinettes tv WHERE tv.vole_le IS NOT NULL AND (tv.id = t.id OR (length(t.serie) >= 5 AND lower(tv.serie) = lower(t.serie)))) AS volee, (SELECT tv.vole_note FROM trottinettes tv WHERE tv.vole_le IS NOT NULL AND (tv.id = t.id OR (length(t.serie) >= 5 AND lower(tv.serie) = lower(t.serie))) LIMIT 1) AS vole_note FROM reparations r JOIN clients c ON c.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id WHERE r.id = ${id} AND r.supprime_le IS NULL`) as any[];
  if (!r) throw new AppError(404, "Réparation introuvable.");
  {
    const [v] = (await sql`SELECT 1 AS x FROM journal WHERE reparation_id = ${id} AND texte LIKE 'Statut : devis envoyé → à faire%' AND date > now() - interval '14 days' UNION SELECT 1 FROM devis_envois WHERE reparation_id = ${id} AND statut = 'accepte' AND repondu_le > now() - interval '14 days'`) as any[];
    r.a_classer = !!v && r.en_magasin !== false && !r.devis_classe_le && ["reçu", "diagnostic", "à faire", "en réparation"].includes(r.statut);
  }
  const journal = (await sql`SELECT reparation_id, date, type, texte FROM journal WHERE reparation_id = ${id} ORDER BY id`) as any[];
  const cmds = (await sql`SELECT l.id, l.libelle, l.statut, COALESCE(l.suivi, co.suivi) AS suivi, f.nom AS fournisseur, l.commandee_le, l.recue_le FROM commande_lignes l JOIN fournisseurs f ON f.id = l.fournisseur_id LEFT JOIN commandes co ON co.id = l.commande_id WHERE l.reparation_id = ${id} AND l.statut <> 'panier' ORDER BY l.id`) as any[];
  const [tc] = (await sql`SELECT code_acces FROM trottinettes WHERE id = ${r.trottinette_id}`) as any[];
  r.express = ((await sql`SELECT 1 AS x FROM devis_lignes WHERE reparation_id = ${id} AND libelle ILIKE 'express%' LIMIT 1`) as any[]).length > 0;
  const photos = (await sql`SELECT id, nom FROM reparation_photos WHERE reparation_id = ${id} ORDER BY id`) as any[];
  const [av] = (await sql`SELECT (avis_recompense_le IS NOT NULL AND avis_remise_utilisee_le IS NULL) AS dispo FROM clients WHERE id = ${r.client_id}`) as any[];
  return c.json({ ...ligneListe(r, journal), avisRemiseDispo: av?.dispo === true, photos: photos.map((p) => ({ id: p.id, nom: p.nom })), commandes: cmds.map((l) => ({ id: l.id, libelle: l.libelle, statut: l.statut, suivi: l.suivi ?? "", fournisseur: l.fournisseur, jours: l.commandee_le ? Math.floor((Date.now() - new Date(l.commandee_le).getTime()) / 86400000) : 0 })), trottinetteId: r.trottinette_id, codeAcces: tc?.code_acces ?? "", devis: await devisDe(id), acompte: await acomptesDe(id), statuts: STATUTS, ticketEntete: (await lireTicket()).entete, gardeInfo: { franchiseJours: GARDE.franchiseJours, prixCents: GARDE.prixCents, abandonJour: GARDE.abandonJour } });
});

// Nouvelle prise en charge. enMagasin:false = rendez-vous, sousGarantie:true = garantie.
app.post("/api/reparations", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const panne = clean(b.panne, 1000);
  if (!panne) throw new AppError(400, "La panne décrite par le client est obligatoire.");
  const clientId = Number(b.customerId), trottId = Number(b.trottinetteId);
  const [cl] = await sql`SELECT telephone FROM clients WHERE id = ${clientId}`;
  if (!cl) throw new AppError(400, "Client inconnu.");
  if (telBidon(cl.telephone)) throw new AppError(400, "Numéro de téléphone du client invalide (« " + (cl.telephone || "vide") + " »). Corrige la fiche client avant de créer la prise en charge.");
  const [t] = await sql`SELECT id FROM trottinettes WHERE id = ${trottId} AND client_id = ${clientId}`;
  if (!t) throw new AppError(400, "Trottinette inconnue pour ce client.");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(b.dateDepot ?? "") ? b.dateDepot : new Date().toISOString().slice(0, 10);
  const enMagasin = b.enMagasin !== false;
  const garantie = b.sousGarantie === true;
  const [r] = await sql`INSERT INTO reparations (client_id, trottinette_id, panne, etat, remarques, date_depot, en_magasin, sous_garantie, magasin) VALUES (${clientId}, ${trottId}, ${panne}, ${clean(b.etat, 500)}, ${clean(b.remarques, 1000)}, ${date}, ${enMagasin}, ${garantie}, ${c.get("user")?.magasin ?? null}) RETURNING id`;
  if (clean(b.notePrivee, 1000)) await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'note', ${"🔒 Commentaire privé : " + clean(b.notePrivee, 1000) + signature(c)})`;
  const statutDepart = ["à faire", "diagnostic", "en attente de pièce"].includes(b.statut) ? b.statut : "à faire";
  await sql`UPDATE reparations SET statut = ${statutDepart} WHERE id = ${r.id}`;
  if (b.sousGarantie === true) await syncTickets().catch(() => {}); // prise en charge créée sous garantie : ticket SAV tout de suite
  if (b.repday === true) await sql`UPDATE reparations SET repday = true WHERE id = ${r.id}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(b.echeance ?? "")) await sql`UPDATE reparations SET echeance = ${b.echeance} WHERE id = ${r.id}`;
  if (clean(b.codeAcces, 60)) await sql`UPDATE trottinettes SET code_acces = ${clean(b.codeAcces, 60)} WHERE id = ${trottId}`;
  const affNouv = affairesClean(b.affaires);
  if (affNouv.length) {
    await sql`UPDATE reparations SET affaires = ${affNouv.join(",")} WHERE id = ${r.id}`;
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'note', ${"Affaires laissées par le client : " + affNouv.join(", ") + signature(c)})`;
  }
  const boiteNouv = clean(b.boite, 10).toUpperCase();
  if (boiteNouv) {
    const [pris] = (await sql`SELECT id FROM reparations WHERE boite = ${boiteNouv} AND supprime_le IS NULL AND statut <> 'récupéré' AND id <> ${r.id} AND client_id IS DISTINCT FROM (SELECT client_id FROM reparations WHERE id = ${r.id}) AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`) as any[];
    const [prisL] = (await sql`SELECT l.reparation_id FROM commande_lignes l JOIN reparations rr ON rr.id = l.reparation_id WHERE l.boite = ${boiteNouv} AND l.remise_le IS NULL AND l.reparation_id <> ${r.id} AND rr.client_id IS DISTINCT FROM (SELECT client_id FROM reparations WHERE id = ${r.id}) AND (${magDe(c)}::text IS NULL OR rr.magasin IS NULL OR rr.magasin = ${magDe(c)}) LIMIT 1`) as any[];
    if (!pris && !prisL) { await sql`UPDATE reparations SET boite = ${boiteNouv} WHERE id = ${r.id}`; await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'note', ${"Matériel rangé dans la boîte " + boiteNouv + signature(c)})`; }
  }
  const texte = enMagasin ? "Reçu à l'atelier" : "Prise en charge créée, trottinette pas encore en magasin";
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'statut', ${texte + (garantie ? " (sous garantie)" : "") + signature(c)})`;
  return c.json({ id: r.id, message: "Fiche de réparation créée." });
});

app.post("/api/reparations/arrivee", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const [r] = await sql`SELECT id, en_magasin FROM reparations WHERE id = ${id}`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  if (r.en_magasin !== false) throw new AppError(400, "Cette trottinette est déjà en magasin.");
  await sql`UPDATE reparations SET en_magasin = true, date_depot = CURRENT_DATE, statut = 'reçu', maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'statut', ${"Trottinette arrivée en magasin" + signature(c)})`;
  return c.json({ message: "Trottinette arrivée en magasin." });
});

// Le client n'a finalement pas laissé la trottinette : retour en « pas encore en magasin » (colonne Rendez-vous).
app.post("/api/reparations/pas-arrivee", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const [r] = await sql`SELECT id, en_magasin, statut FROM reparations WHERE id = ${id} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  if (r.en_magasin === false) throw new AppError(400, "Cette trottinette est déjà notée « pas en magasin ».");
  if (!["reçu", "diagnostic", "à faire"].includes(r.statut)) throw new AppError(400, "Statut incompatible : repasse d'abord le dossier en « reçu » ou « diagnostic ».");
  await sql`UPDATE reparations SET en_magasin = false, statut = 'reçu', repday = false, maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'statut', ${"Trottinette finalement pas laissée : en attente d'arrivée (rendez-vous)" + signature(c)})`;
  return c.json({ message: "Dossier sorti du diagnostic : en attente de la trottinette (colonne Rendez-vous)." });
});

// Mise à jour : statut, note, commentaire interne, garantie, panne. Tout est optionnel.
app.post("/api/reparations/maj", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const [r] = await sql`SELECT * FROM reparations WHERE id = ${id} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const statut = b.statut ? String(b.statut) : "";
  if (statut && !STATUTS.includes(statut)) throw new AppError(400, "Statut inconnu.");
  if (statut === "devis envoyé" && statut !== r.statut) throw new AppError(400, "Le statut « devis envoyé » se met tout seul quand tu envoies le devis au client (bouton d'envoi dans la fiche).");
  const note = clean(b.note, 500);
  const changed = !!statut && statut !== r.statut;
  let touche = false;
  if (changed) {
    await sql`UPDATE reparations SET statut = ${statut}, maj_le = now(), pret_le = ${statut === "prêt" ? sql`now()` : (statut === "récupéré" ? sql`pret_le` : null)} WHERE id = ${id}`;
    if (statut === "récupéré") await sql`UPDATE commande_lignes SET remise_le = now() WHERE reparation_id = ${id} AND remise_le IS NULL AND boite IS NOT NULL AND boite <> '' AND NOT EXISTS (SELECT 1 FROM devis_lignes dl WHERE dl.id = commande_lignes.devis_ligne_id AND dl.remise_client)`; // le client a tout récupéré : les casiers se libèrent
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'statut', ${`Statut : ${r.statut} → ${statut}${signature(c)}`})`;
    touche = true;
    if (statut === "prêt") void envoyerPret(id);
    if (statut === "récupéré" && r.avis_statut === "aucun") {
      await sql`UPDATE reparations SET avis_statut = 'programme', avis_envoi_le = now() + ${AVIS_DELAI_HEURES} * interval '1 hour' WHERE id = ${id}`;
      await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'avis', ${`Demande d'avis Google programmée automatiquement dans ${AVIS_DELAI_HEURES} h`})`;
    }
  }
  if (typeof b.commentaireInterne === "string" && b.commentaireInterne.trim() !== r.commentaire_interne) {
    await sql`UPDATE reparations SET commentaire_interne = ${clean(b.commentaireInterne, 2000)}, maj_le = now() WHERE id = ${id}`;
    touche = true;
  }
  if (typeof b.panne === "string" && clean(b.panne, 1000) && clean(b.panne, 1000) !== r.panne) {
    await sql`UPDATE reparations SET panne = ${clean(b.panne, 1000)}, maj_le = now() WHERE id = ${id}`;
    touche = true;
  }
  if (typeof b.sousGarantie === "boolean" && b.sousGarantie !== (r.sous_garantie === true)) {
    await sql`UPDATE reparations SET sous_garantie = ${b.sousGarantie}, maj_le = now() WHERE id = ${id}`;
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'statut', ${(b.sousGarantie ? "Marquée sous garantie" : "Garantie retirée") + signature(c)})`;
    if (b.sousGarantie) await syncTickets().catch(() => {}); // crée le ticket SAV rattaché à cette prise en charge
    touche = true;
  }
  if (typeof b.affairesAutre === "string") {
    const t = clean(b.affairesAutre, 120);
    await sql`UPDATE reparations SET affaires_autre = ${t || null}, maj_le = now() WHERE id = ${id}`;
    if (t) await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${"Autre affaire laissée : " + t + signature(c)})`;
  }
  if (Array.isArray(b.affaires)) {
    const nv = affairesClean(b.affaires).join(",");
    if (nv !== (r.affaires ?? "")) {
      await sql`UPDATE reparations SET affaires = ${nv || null}, maj_le = now() WHERE id = ${id}`;
      await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${(nv ? "Affaires laissées par le client : " + nv.replace(/,/g, ", ") : "Plus d'affaires laissées par le client") + signature(c)})`;
      touche = true;
    }
  }
  if (typeof b.boite === "string" && clean(b.boite, 10).toUpperCase() !== (r.boite ?? "")) {
    const nv = clean(b.boite, 10).toUpperCase();
    if (nv) {
      const [pris] = (await sql`SELECT id FROM reparations WHERE boite = ${nv} AND supprime_le IS NULL AND statut <> 'récupéré' AND id <> ${id} AND client_id IS DISTINCT FROM (SELECT client_id FROM reparations WHERE id = ${id}) AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`) as any[];
      const [prisL] = (await sql`SELECT l.reparation_id FROM commande_lignes l JOIN reparations rr ON rr.id = l.reparation_id WHERE l.boite = ${nv} AND l.remise_le IS NULL AND l.reparation_id <> ${id} AND rr.client_id IS DISTINCT FROM (SELECT client_id FROM reparations WHERE id = ${id}) AND (${magDe(c)}::text IS NULL OR rr.magasin IS NULL OR rr.magasin = ${magDe(c)}) LIMIT 1`) as any[];
      if (pris || prisL) throw new AppError(400, `La boîte ${nv} est déjà utilisée par PC-${String((pris?.id ?? prisL.reparation_id)).padStart(4, "0")}.`);
    }
    await sql`UPDATE reparations SET boite = ${nv || null}, maj_le = now() WHERE id = ${id}`;
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${(nv ? "Matériel rangé dans la boîte " + nv : "Boîte de rangement retirée") + signature(c)})`;
    touche = true;
  }
  if (note) {
    await sql`UPDATE reparations SET maj_le = now() WHERE id = ${id}`;
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${note + signature(c)})`;
    touche = true;
  }
  if (b.libererCases === true) {
    const lib = (await sql`UPDATE commande_lignes SET remise_le = now() WHERE reparation_id = ${id} AND remise_le IS NULL AND boite IS NOT NULL AND boite <> '' AND NOT EXISTS (SELECT 1 FROM devis_lignes dl WHERE dl.id = commande_lignes.devis_ligne_id AND dl.remise_client) RETURNING boite`) as any[];
    const noms = [...new Set(lib.map((x) => x.boite))].join(", ");
    if (noms) await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${`Casier libéré (${noms}) : pièces utilisées dans la réparation${signature(c)}`})`;
    touche = true;
  }
  if (!touche) throw new AppError(400, "Rien à enregistrer.");
  let cases: string[] = [];
  if (changed && statut === "prêt") cases = ((await sql`SELECT DISTINCT boite FROM commande_lignes WHERE reparation_id = ${id} AND remise_le IS NULL AND boite IS NOT NULL AND boite <> '' AND NOT EXISTS (SELECT 1 FROM devis_lignes dl WHERE dl.id = commande_lignes.devis_ligne_id AND dl.remise_client)`) as any[]).map((x) => x.boite);
  return c.json({ message: "Réparation mise à jour.", cases });
});

// Lignes de devis : ajouter / modifier / supprimer.
app.post("/api/devis/ligne", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const repId = Number(b.repairId);
  const [r] = await sql`SELECT id FROM reparations WHERE id = ${repId} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const type = b.type === "piece" ? "piece" : "main_oeuvre";
  const libelle = clean(b.libelle, 200);
  if (!libelle) throw new AppError(400, "Le libellé est obligatoire.");
  const quantite = Math.max(1, Math.min(999, Math.round(Number(b.quantite) || 1)));
  const prixCents = Math.max(0, Math.round((Number(String(b.prix ?? "0").replace(",", ".")) || 0) * 100));
  // Un produit associé à un produit maître (Paramètres > Produit maître) : le maître prend sa place sur le devis.
  // On garde la variante / le SKU / le code-barres du produit réellement choisi (pour commander la bonne pièce)
  // et son libellé d'origine. Le prix du maître s'applique s'il en a un, sinon celui du produit choisi.
  const maitre = type === "piece" ? await trouverMaitre({ variantId: b.variantId, barcode: b.barcode, sku: b.sku }) : undefined;
  const libelleFinal = maitre ? maitre.nom : libelle;
  const prixFinal = maitre && maitre.prix_cents != null ? maitre.prix_cents : prixCents;
  await sql`INSERT INTO devis_lignes (reparation_id, type, libelle, quantite, prix_unitaire_cents, shopify_variant_id, sku, barcode, marque, maitre_id, libelle_origine) VALUES (${repId}, ${type}, ${libelleFinal}, ${quantite}, ${prixFinal}, ${clean(b.variantId, 80) || null}, ${clean(b.sku, 80) || null}, ${clean(b.barcode, 80) || null}, ${clean(b.marque, 80) || null}, ${maitre ? maitre.id : null}, ${maitre ? libelle : null})`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${repId}`;
  return c.json({ devis: await devisDe(repId), maitre: maitre ? { nom: maitre.nom, origine: libelle } : null });
});

app.post("/api/devis/ligne/quantite", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [l] = await sql`SELECT reparation_id FROM devis_lignes WHERE id = ${id}`;
  if (!l) throw new AppError(404, "Ligne introuvable.");
  const q = Math.round(Number(String(b.quantite ?? "").replace(",", ".")));
  if (!(q >= 1 && q <= 999)) throw new AppError(400, "Quantité invalide (1 à 999).");
  await sql`UPDATE devis_lignes SET quantite = ${q} WHERE id = ${id}`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${l.reparation_id}`;
  return c.json({ devis: await devisDe(l.reparation_id) });
});

app.post("/api/devis/ligne/prix", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [l] = await sql`SELECT reparation_id, prix_unitaire_cents, shopify_variant_id, type FROM devis_lignes WHERE id = ${id}`;
  if (!l) throw new AppError(404, "Ligne introuvable.");
  const p = Math.round(Number(String(b.prix ?? "").replace(/[^0-9,.-]/g, "").replace(",", ".")) * 100);
  if (!(p >= 0 && p <= 10000000)) throw new AppError(400, "Prix invalide.");
  if (p !== l.prix_unitaire_cents) {
    await sql`UPDATE devis_lignes SET prix_unitaire_cents = ${p}, prix_manuel = true, prix_origine_cents = NULL WHERE id = ${id}`;
    if (l.type === "piece") void tagPrixManuel(l.shopify_variant_id);
  }
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${l.reparation_id}`;
  return c.json({ devis: await devisDe(l.reparation_id) });
});

app.post("/api/devis/ligne/remise", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [l] = await sql`SELECT reparation_id, prix_unitaire_cents, prix_origine_cents FROM devis_lignes WHERE id = ${id}`;
  if (!l) throw new AppError(404, "Ligne introuvable.");
  const base = l.prix_origine_cents ?? l.prix_unitaire_cents;
  const txt = String(b.valeur ?? "").replace(/\s/g, "").replace(",", ".").replace(/^-/, "");
  let nouveau = base;
  if (txt !== "" && Number(txt.replace(/[%€]/g, "")) > 0) {
    const n = Number(txt.replace(/[%€]/g, ""));
    if (!Number.isFinite(n)) throw new AppError(400, "Remise invalide.");
    nouveau = txt.includes("%") ? Math.round(base * (1 - n / 100)) : base - Math.round(n * 100);
    if (nouveau < 0 || (txt.includes("%") && n > 100)) throw new AppError(400, "Remise trop élevée.");
  }
  await sql`UPDATE devis_lignes SET prix_unitaire_cents = ${nouveau}, prix_origine_cents = ${nouveau === base ? null : base} WHERE id = ${id}`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${l.reparation_id}`;
  return c.json({ devis: await devisDe(l.reparation_id) });
});

app.post("/api/devis/remise", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const txt = String(b.valeur ?? "").replace(/\s/g, "").replace(",", ".").replace(/^-/, "");
  if (txt && !(Number(txt.replace(/[%€]/g, "")) > 0)) throw new AppError(400, "Remise invalide : écris 20% ou 15 (en €).");
  const [r] = (await sql`SELECT id FROM reparations WHERE id = ${id} AND supprime_le IS NULL`) as any[];
  if (!r) throw new AppError(404, "Réparation introuvable.");
  await sql`UPDATE reparations SET remise_devis_txt = ${txt || null}, maj_le = now() WHERE id = ${id}`;
  return c.json({ devis: await devisDe(id) });
});

app.post("/api/devis/ligne/retire", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [l] = await sql`SELECT reparation_id FROM devis_lignes WHERE id = ${id}`;
  if (!l) throw new AppError(404, "Ligne introuvable.");
  await sql`UPDATE devis_lignes SET retire = ${b.v === true || b.v === 1 || b.v === "1"} WHERE id = ${id}`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${l.reparation_id}`;
  return c.json({ devis: await devisDe(l.reparation_id) });
});

app.post("/api/devis/ligne/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [l] = await sql`SELECT reparation_id FROM devis_lignes WHERE id = ${id}`;
  if (!l) throw new AppError(404, "Ligne introuvable.");
  await sql`DELETE FROM devis_lignes WHERE id = ${id}`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${l.reparation_id}`;
  return c.json({ devis: await devisDe(l.reparation_id) });
});

// Suppression douce : la fiche disparaît des listes mais reste en base (récupérable).
app.post("/api/reparations/supprimer", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const [r] = await sql`SELECT id FROM reparations WHERE id = ${id} AND supprime_le IS NULL`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  await sql`UPDATE reparations SET supprime_le = now(), debut = NULL, technicien = NULL, duree_min = NULL WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'statut', ${"Fiche supprimée" + signature(c)})`;
  return c.json({ message: "Fiche supprimée." });
});

// Corbeille : fiches supprimées (suppression douce) et restauration. Réservé aux responsables.
app.get("/api/reparations/supprimees", async (c) => {
  exigeResponsable(c);
  const rows = (await sql`SELECT r.id, r.supprime_le, r.panne, r.statut, trim(cl.prenom || ' ' || cl.nom) AS client, t.marque, t.modele FROM reparations r JOIN clients cl ON cl.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id WHERE r.supprime_le IS NOT NULL AND r.supprime_le > now() - interval '60 days' AND COALESCE(r.rdv_statut, '') NOT IN ('a_payer') ORDER BY r.supprime_le DESC LIMIT 100`) as any[];
  return c.json(rows.map((r) => ({ id: r.id, numero: "PC-" + String(r.id).padStart(4, "0"), supprimeLe: r.supprime_le, client: r.client, trottinette: `${r.marque} ${r.modele}`, panne: r.panne, statut: r.statut })));
});
app.post("/api/reparations/restaurer", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const [r] = await sql`SELECT id FROM reparations WHERE id = ${id} AND supprime_le IS NOT NULL`;
  if (!r) throw new AppError(404, "Fiche introuvable dans la corbeille.");
  await sql`UPDATE reparations SET supprime_le = NULL, maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'statut', ${"Fiche restaurée" + signature(c)})`;
  return c.json({ message: "Fiche restaurée." });
});

app.post("/api/reparations/avis", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const choix = String(b.choix ?? "");
  if (!["programme", "refuse"].includes(choix)) throw new AppError(400, "Choix inconnu.");
  const [r] = await sql`SELECT * FROM reparations WHERE id = ${id}`;
  if (!r) throw new AppError(404, "Réparation introuvable.");
  if (r.statut !== "récupéré") throw new AppError(400, "La demande d'avis se choisit une fois la réparation récupérée.");
  if (choix === "programme") {
    await sql`UPDATE reparations SET avis_statut = 'programme', avis_envoi_le = now() + ${AVIS_DELAI_HEURES} * interval '1 hour', maj_le = now() WHERE id = ${id}`;
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'avis', ${`Demande d'avis Google programmée dans ${AVIS_DELAI_HEURES} h (envoi pas encore branché)`})`;
    return c.json({ message: `Demande d'avis programmée dans ${AVIS_DELAI_HEURES} h.` });
  }
  await sql`UPDATE reparations SET avis_statut = 'refuse', avis_envoi_le = NULL, maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'avis', 'Pas de demande d''avis Google')`;
  return c.json({ message: "Pas de demande d'avis pour cette réparation." });
});

// Vue « Mes casiers » : chaque boîte avec sa prise en charge (matériel) et les pièces rangées dedans.
// Rattrapage : pièces restées dans un casier alors que la prise en charge est déjà récupérée.
await sql`UPDATE commande_lignes l SET remise_le = now() FROM reparations r WHERE r.id = l.reparation_id AND r.statut = 'récupéré' AND l.remise_le IS NULL AND l.boite IS NOT NULL AND l.boite <> '' AND NOT EXISTS (SELECT 1 FROM devis_lignes dl WHERE dl.id = l.devis_ligne_id AND dl.remise_client)`;
app.get("/api/casiers", async (c) => {
  const pcs = (await sql`SELECT r.id, r.boite, r.statut, r.panne, r.magasin, cl.prenom, cl.nom, cl.telephone FROM reparations r JOIN clients cl ON cl.id = r.client_id WHERE r.boite IS NOT NULL AND r.boite <> '' AND r.supprime_le IS NULL AND r.statut <> 'récupéré' AND (${magDe(c)}::text IS NULL OR r.magasin IS NULL OR r.magasin = ${magDe(c)})`) as any[];
  const pieces = (await sql`SELECT l.id, l.libelle, l.quantite, l.boite, l.recue_le, l.reparation_id, cl.prenom, cl.nom FROM commande_lignes l JOIN reparations r ON r.id = l.reparation_id JOIN clients cl ON cl.id = r.client_id WHERE l.boite IS NOT NULL AND l.boite <> '' AND l.remise_le IS NULL AND (${magDe(c)}::text IS NULL OR r.magasin IS NULL OR r.magasin = ${magDe(c)})`) as any[];
  const pn = (id: number) => "PC-" + String(id).padStart(4, "0");
  const noms = [...new Set([...BOITES, ...pcs.map((r) => r.boite), ...pieces.map((l) => l.boite)])];
  return c.json({ casiers: noms.map((nom) => {
    const r = pcs.find((x) => x.boite === nom);
    const ps = pieces.filter((l) => l.boite === nom);
    const autre = ps.find((l) => !r || l.reparation_id !== r.id);
    const pcId = r?.id ?? autre?.reparation_id ?? null;
    const cli = r ? `${r.prenom} ${r.nom}`.trim() : autre ? `${autre.prenom} ${autre.nom}`.trim() : "";
    return { nom, libre: !r && !ps.length, repairId: pcId, numero: pcId ? pn(pcId) : "", client: cli, telephone: r?.telephone ?? "", statut: r?.statut ?? "", panne: r?.panne ?? "", materiel: !!r, magasin: r?.magasin ?? "", pieces: ps.map((l) => ({ id: l.id, libelle: l.libelle, quantite: l.quantite, recueLe: l.recue_le, numero: pn(l.reparation_id) })) };
  }) });
});

// Boîtes de rangement du matériel (C1 à C8) : libre ou occupée par quelle prise en charge.
app.get("/api/boites", async (c) => {
  const rows = (await sql`SELECT r.id, r.client_id AS cid, r.boite, c.prenom, c.nom FROM reparations r JOIN clients c ON c.id = r.client_id WHERE r.boite IS NOT NULL AND r.boite <> '' AND r.supprime_le IS NULL AND r.statut <> 'récupéré' AND (${magDe(c)}::text IS NULL OR r.magasin IS NULL OR r.magasin = ${magDe(c)})`) as any[];
  const lp = (await sql`SELECT l.boite, l.reparation_id AS id, r.client_id AS cid, cl.prenom, cl.nom FROM commande_lignes l JOIN reparations r ON r.id = l.reparation_id JOIN clients cl ON cl.id = r.client_id WHERE l.boite IS NOT NULL AND l.boite <> '' AND l.remise_le IS NULL AND (${magDe(c)}::text IS NULL OR r.magasin IS NULL OR r.magasin = ${magDe(c)})`) as any[];
  for (const x of lp) if (!rows.find((r) => r.boite === x.boite)) rows.push(x);
  const noms = [...BOITES, ...rows.map((r) => r.boite).filter((b) => !BOITES.includes(b))];
  return c.json({ boites: noms.map((nom) => { const r = rows.find((x) => x.boite === nom); return { nom, repairId: r?.id ?? null, clientId: r?.cid ?? null, client: r ? `${r.prenom} ${r.nom}`.trim() : "" }; }) });
});

// Libérer un casier : les pièces qui y sont rangées sont considérées comme sorties, et la trottinette n'y est plus notée.
app.post("/api/boites/liberer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const nom = clean(b.nom, 10).toUpperCase();
  if (!nom) throw new AppError(400, "Casier manquant.");
  const l1 = (await sql`UPDATE commande_lignes SET remise_le = now() WHERE boite = ${nom} AND remise_le IS NULL RETURNING reparation_id`) as any[];
  const l2 = (await sql`UPDATE reparations SET boite = NULL WHERE boite = ${nom} AND statut <> 'récupéré' RETURNING id`) as any[];
  const ids = [...new Set([...l1.map((x) => x.reparation_id), ...l2.map((x) => x.id)].filter((x) => x))];
  for (const rid of ids) await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${rid}, 'note', ${`Casier ${nom} libéré à la main${signature(c)}`})`;
  return c.json({ message: `Casier ${nom} libéré.` });
});

// Pièce rangée à la main dans un casier (sans commande fournisseur) : toujours rattachée à une prise en charge, donc à un client.
app.post("/api/casiers/piece", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const repId = Number(b.repairId);
  const boite = clean(b.boite, 10);
  const libelle = clean(b.libelle, 160);
  const qte = Math.max(1, Math.min(99, Math.round(Number(b.quantite) || 1)));
  if (!libelle) throw new AppError(400, "Indique le nom de la pièce.");
  if (!boite) throw new AppError(400, "Casier manquant.");
  const [r] = (await sql`SELECT id FROM reparations WHERE id = ${repId} AND supprime_le IS NULL AND statut <> 'récupéré'`) as any[];
  if (!r) throw new AppError(404, "Prise en charge introuvable (ou déjà récupérée) : une pièce doit être rattachée à un client.");
  let [f] = (await sql`SELECT id FROM fournisseurs WHERE nom = 'Ajout manuel (sans commande)' LIMIT 1`) as any[];
  if (!f) [f] = (await sql`INSERT INTO fournisseurs (nom, actif) VALUES ('Ajout manuel (sans commande)', false) RETURNING id`) as any[];
  await sql`INSERT INTO commande_lignes (fournisseur_id, libelle, quantite, reparation_id, statut, commandee_le, recue_le, boite) VALUES (${f.id}, ${libelle}, ${qte}, ${repId}, 'recue', now(), now(), ${boite})`;
  return c.json({ message: `Pièce rangée dans ${boite} pour PC-${String(repId).padStart(4, "0")}.` });
});

// Déplacer ou libérer un casier entier (matériel + pièces rangées dedans).
app.post("/api/casiers/deplacer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const de = clean(b.de, 10).toUpperCase(), vers = clean(b.vers, 10).toUpperCase();
  if (!de) throw new AppError(400, "Casier de départ manquant.");
  const mag = magDe(c);
  if (vers) {
    const [p1] = (await sql`SELECT id FROM reparations WHERE boite = ${vers} AND supprime_le IS NULL AND statut <> 'récupéré' AND (${mag}::text IS NULL OR magasin IS NULL OR magasin = ${mag}) LIMIT 1`) as any[];
    const [p2] = (await sql`SELECT l.reparation_id FROM commande_lignes l JOIN reparations rr ON rr.id = l.reparation_id WHERE l.boite = ${vers} AND l.remise_le IS NULL AND (${mag}::text IS NULL OR rr.magasin IS NULL OR rr.magasin = ${mag}) LIMIT 1`) as any[];
    if (p1 || p2) throw new AppError(400, `Le casier ${vers} est déjà occupé par PC-${String(p1?.id ?? p2.reparation_id).padStart(4, "0")}.`);
  }
  const nv = vers || null;
  const pcs = (await sql`UPDATE reparations SET boite = ${nv}, maj_le = now() WHERE boite = ${de} AND supprime_le IS NULL AND statut <> 'récupéré' AND (${mag}::text IS NULL OR magasin IS NULL OR magasin = ${mag}) RETURNING id`) as any[];
  const pcsL = (await sql`UPDATE commande_lignes l SET boite = ${nv} FROM reparations rr WHERE rr.id = l.reparation_id AND l.boite = ${de} AND l.remise_le IS NULL AND (${mag}::text IS NULL OR rr.magasin IS NULL OR rr.magasin = ${mag}) RETURNING l.reparation_id`) as any[];
  const ids = [...new Set([...pcs.map((x) => x.id), ...pcsL.map((x) => x.reparation_id)])];
  for (const id of ids) await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${(vers ? `Casier ${de} déplacé vers ${vers}` : `Casier ${de} libéré`) + signature(c)})`;
  return c.json({ message: vers ? `${de} déplacé vers ${vers}.` : `${de} libéré.` });
});

// Renommer une ligne du devis (faute de frappe) ; la commande fournisseur liée garde le même libellé.
app.post("/api/devis/ligne/libelle", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id), lib = clean(b.libelle, 200);
  if (!lib) throw new AppError(400, "Le titre ne peut pas être vide.");
  const [l] = (await sql`SELECT reparation_id FROM devis_lignes WHERE id = ${id}`) as any[];
  if (!l) throw new AppError(404, "Ligne introuvable.");
  await sql`UPDATE devis_lignes SET libelle = ${lib} WHERE id = ${id}`;
  await sql`UPDATE commande_lignes SET libelle = ${lib} WHERE devis_ligne_id = ${id} AND remise_le IS NULL`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${l.reparation_id}`;
  return c.json({ devis: await devisDe(l.reparation_id) });
});

// Ranger la pièce reçue d'une ligne du devis dans un casier (vide = sortir du casier).
app.post("/api/devis/ligne/case", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id), nv = clean(b.boite, 10).toUpperCase();
  const [l] = (await sql`SELECT cl.id, cl.reparation_id, cl.libelle FROM commande_lignes cl WHERE cl.devis_ligne_id = ${id} AND cl.statut = 'recue' AND cl.remise_le IS NULL ORDER BY cl.id DESC LIMIT 1`) as any[];
  if (!l) throw new AppError(400, "Cette pièce n'est pas encore marquée « Reçue » : marque-la reçue dans Commandes d'abord.");
  const mag = magDe(c);
  if (nv) {
    const [p1] = (await sql`SELECT id FROM reparations WHERE boite = ${nv} AND supprime_le IS NULL AND statut <> 'récupéré' AND id <> ${l.reparation_id} AND client_id IS DISTINCT FROM (SELECT client_id FROM reparations WHERE id = ${l.reparation_id}) AND (${mag}::text IS NULL OR magasin IS NULL OR magasin = ${mag}) LIMIT 1`) as any[];
    const [p2] = (await sql`SELECT l2.reparation_id FROM commande_lignes l2 JOIN reparations rr ON rr.id = l2.reparation_id WHERE l2.boite = ${nv} AND l2.remise_le IS NULL AND l2.reparation_id <> ${l.reparation_id} AND rr.client_id IS DISTINCT FROM (SELECT client_id FROM reparations WHERE id = ${l.reparation_id}) AND (${mag}::text IS NULL OR rr.magasin IS NULL OR rr.magasin = ${mag}) LIMIT 1`) as any[];
    if (p1 || p2) throw new AppError(400, `Le casier ${nv} est déjà occupé par PC-${String(p1?.id ?? p2.reparation_id).padStart(4, "0")}.`);
  }
  await sql`UPDATE commande_lignes SET boite = ${nv || null} WHERE id = ${l.id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${l.reparation_id}, 'note', ${`Pièce « ${l.libelle} » ${nv ? "rangée dans le casier " + nv : "sortie de son casier"}${signature(c)}`})`;
  return c.json({ devis: await devisDe(l.reparation_id), message: nv ? "Rangée dans " + nv + "." : "Sortie du casier." });
});

// Changer le type d'une ligne du devis (pièce <-> main-d'oeuvre) quand elle a été rangée au mauvais endroit.
app.post("/api/devis/ligne/type", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id), type = b.type === "piece" ? "piece" : "main_oeuvre";
  const [l] = (await sql`SELECT reparation_id FROM devis_lignes WHERE id = ${id}`) as any[];
  if (!l) throw new AppError(404, "Ligne introuvable.");
  await sql`UPDATE devis_lignes SET type = ${type} WHERE id = ${id}`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${l.reparation_id}`;
  return c.json({ devis: await devisDe(l.reparation_id) });
});

// ---- Photos de l'état du véhicule (à l'arrivée) ----
await sql`CREATE TABLE IF NOT EXISTS reparation_photos (id SERIAL PRIMARY KEY, reparation_id INT NOT NULL, nom TEXT NOT NULL DEFAULT '', mime TEXT NOT NULL, data BYTEA NOT NULL, par TEXT, cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`CREATE INDEX IF NOT EXISTS reparation_photos_rep ON reparation_photos (reparation_id)`;
await sql`ALTER TABLE reparation_photos ADD COLUMN IF NOT EXISTS cle TEXT`;
await sql`ALTER TABLE reparation_photos ALTER COLUMN data DROP NOT NULL`;
// Les photos déjà en base sont déplacées dans la zone de stockage (en arrière-plan, sans bloquer le démarrage).
if (stockageActif()) {
  (async () => {
    try {
      const vieilles = (await sql`SELECT id, reparation_id, mime FROM reparation_photos WHERE cle IS NULL AND data IS NOT NULL`) as any[];
      for (const p of vieilles) {
        const [d] = (await sql`SELECT data FROM reparation_photos WHERE id = ${p.id}`) as any[];
        const cle = `photos/${p.reparation_id}/${p.id}.jpg`;
        await stockerFichier(cle, Buffer.from(d.data), p.mime);
        await sql`UPDATE reparation_photos SET cle = ${cle}, data = NULL WHERE id = ${p.id}`;
      }
    } catch (e) { console.error("Migration photos vers le stockage :", e); }
  })();
}
app.post("/api/reparations/photo", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [r] = (await sql`SELECT id FROM reparations WHERE id = ${Number(b.id)} AND supprime_le IS NULL`) as any[];
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const mime = String(b.mime ?? "").toLowerCase();
  if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) throw new AppError(400, "Format accepté : photo JPG, PNG ou WEBP.");
  const data = Buffer.from(String(b.data ?? ""), "base64");
  if (!data.length) throw new AppError(400, "Photo vide.");
  if (data.length > 6 * 1024 * 1024) throw new AppError(400, "Photo trop lourde (6 Mo maximum).");
  const [n] = (await sql`SELECT count(*)::int AS n FROM reparation_photos WHERE reparation_id = ${r.id}`) as any[];
  if (n.n >= 12) throw new AppError(400, "12 photos maximum par réparation.");
  const par = (c.get("user") as any)?.prenom ?? "";
  if (stockageActif()) {
    const [ins] = (await sql`INSERT INTO reparation_photos (reparation_id, nom, mime, par) VALUES (${r.id}, ${clean(b.nom, 120) || "photo"}, ${mime}, ${par}) RETURNING id`) as any[];
    const cle = `photos/${r.id}/${ins.id}.jpg`;
    try { await stockerFichier(cle, data, mime); } catch (e) { await sql`DELETE FROM reparation_photos WHERE id = ${ins.id}`; throw new AppError(500, "Stockage indisponible, réessaie."); }
    await sql`UPDATE reparation_photos SET cle = ${cle} WHERE id = ${ins.id}`;
  } else {
    await sql`INSERT INTO reparation_photos (reparation_id, nom, mime, data, par) VALUES (${r.id}, ${clean(b.nom, 120) || "photo"}, ${mime}, ${data}, ${par})`;
  }
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'note', 'Photo de l''état du véhicule ajoutée')`;
  return c.json({ ok: true, message: "Photo ajoutée." });
});
app.post("/api/reparations/photo/lire", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT mime, data, cle FROM reparation_photos WHERE id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Photo introuvable.");
  const buf = p.cle ? await lireFichier(p.cle) : Buffer.from(p.data);
  return c.json({ mime: p.mime, data: buf.toString("base64") });
});
app.post("/api/reparations/photo/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT cle FROM reparation_photos WHERE id = ${Number(b.id)}`) as any[];
  if (p?.cle) await supprimerFichier(p.cle);
  await sql`DELETE FROM reparation_photos WHERE id = ${Number(b.id)}`;
  return c.json({ ok: true, message: "Photo retirée." });
});

// ---- Récompense avis Google : −5 € sur une réparation (une seule fois par client) ----
app.post("/api/reparations/avis-remise", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.repairId);
  const [r] = (await sql`SELECT id, client_id FROM reparations WHERE id = ${id} AND supprime_le IS NULL`) as any[];
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const [cl] = (await sql`SELECT avis_recompense_le, avis_remise_utilisee_le FROM clients WHERE id = ${r.client_id}`) as any[];
  if (!cl?.avis_recompense_le) throw new AppError(409, "Pas d'avis Google validé pour ce client.");
  if (cl.avis_remise_utilisee_le) throw new AppError(409, "Les −5 € de l'avis ont déjà été utilisés.");
  // On retire 5 € sur une ligne à l'unité (prestation de préférence) : la remise apparaît sur le devis, la facture et la caisse.
  const [l] = (await sql`SELECT id, prix_unitaire_cents, prix_origine_cents FROM devis_lignes WHERE reparation_id = ${id} AND quantite = 1 AND prix_origine_cents IS NULL AND prix_unitaire_cents >= 500 AND type <> 'remise' ORDER BY (type = 'main_oeuvre') DESC, prix_unitaire_cents DESC LIMIT 1`) as any[];
  if (!l) throw new AppError(400, "Ajoute d'abord une prestation d'au moins 5 € au devis, puis réessaie.");
  await sql`UPDATE devis_lignes SET prix_origine_cents = prix_unitaire_cents, prix_unitaire_cents = prix_unitaire_cents - 500 WHERE id = ${l.id}`;
  await sql`UPDATE clients SET avis_remise_utilisee_le = now() WHERE id = ${r.client_id}`;
  await sql`UPDATE reparations SET maj_le = now() WHERE id = ${id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${id}, 'note', ${"🎁 Avis Google : −5 € appliqués sur le devis" + signature(c)})`;
  return c.json({ message: "−5 € (avis Google) appliqués sur le devis.", devis: await devisDe(id) });
});
