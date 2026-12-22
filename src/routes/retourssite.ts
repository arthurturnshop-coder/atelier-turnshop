import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean, exigeResponsable, magDe } from "../util";
import { envoiEmail, brevoConfigure } from "../brevo";
import { cors } from "hono/cors";
import { syncTickets } from "./savu";

// Retours et SAV garantie des commandes du site (turnshop.fr) : demande -> mail d'instructions -> colis reçu -> test -> remboursement (fait dans Shopify) ou envoi fournisseur.
await sql`ALTER TABLE IF EXISTS retours_site ADD COLUMN IF NOT EXISTS livre_le DATE`.catch(() => {});
await sql`CREATE TABLE IF NOT EXISTS retours_site (
  id SERIAL PRIMARY KEY, magasin TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT 'retour', statut TEXT NOT NULL DEFAULT 'demande',
  nom TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', telephone TEXT NOT NULL DEFAULT '', commande TEXT NOT NULL DEFAULT '',
  produit TEXT NOT NULL DEFAULT '', motif TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', fournisseur TEXT NOT NULL DEFAULT '',
  montant_cents INT NOT NULL DEFAULT 0, client_id INT, par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now(),
  livre_le DATE, mail_le TIMESTAMPTZ, recu_le TIMESTAMPTZ, teste_le TIMESTAMPTZ, clos_le TIMESTAMPTZ)`;

await sql`ALTER TABLE retours_site ADD COLUMN IF NOT EXISTS livre_le DATE`;
await sql`ALTER TABLE retours_site ADD COLUMN IF NOT EXISTS colis TEXT NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS reparation_id INT`;
await sql`CREATE TABLE IF NOT EXISTS retours_pj (id SERIAL PRIMARY KEY, retour_id INT NOT NULL, nom TEXT NOT NULL, mime TEXT NOT NULL, data BYTEA NOT NULL, cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`ALTER TABLE retours_site ADD COLUMN IF NOT EXISTS relance_le TIMESTAMPTZ`;
await sql`CREATE TABLE IF NOT EXISTS retours_notes (id SERIAL PRIMARY KEY, retour_id INT NOT NULL, texte TEXT NOT NULL, par TEXT NOT NULL DEFAULT '', statut TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`CREATE TABLE IF NOT EXISTS retours_echanges (id SERIAL PRIMARY KEY, retour_id INT NOT NULL, sujet TEXT NOT NULL DEFAULT '', texte TEXT NOT NULL, par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
const PJ_OK = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
async function ajoutePj(retourId: number, pj: any) {
  if (!pj || !pj.data) return;
  const mime = String(pj.mime ?? "").toLowerCase();
  if (!PJ_OK.includes(mime)) return;
  const data = Buffer.from(String(pj.data), "base64");
  if (!data.length || data.length > 4 * 1024 * 1024) return;
  const [n] = (await sql`SELECT count(*)::int AS n FROM retours_pj WHERE retour_id = ${retourId}`) as any[];
  if (n.n >= 5) return;
  await sql`INSERT INTO retours_pj (retour_id, nom, mime, data) VALUES (${retourId}, ${clean(pj.nom, 120) || "facture"}, ${mime}, ${data})`;
}
const REPONSES_DEFAUT = [
  { id: "changement", titre: "Pièce : le client change d'avis", sujet: "Votre retour TURN Shop ({numero})", texte: "Bonjour {prenom},\n\nNous avons bien reçu votre demande de retour (commande {commande}, {produit}).\n\nMerci d'emballer le produit d'origine, non utilisé, et de l'envoyer à l'adresse suivante en indiquant votre numéro de retour {numero} :\nTURN SOCIETY - 6 rue de la 2e DB - 80000 Amiens\n\nVous serez remboursé après réception et contrôle du produit.\n\nCordialement,\nL'équipe TURN Shop" },
  { id: "defaut", titre: "Produit défectueux", sujet: "Votre retour TURN Shop ({numero})", texte: "Bonjour {prenom},\n\nNous sommes désolés pour ce désagrément concernant {produit} (commande {commande}).\n\nMerci de nous renvoyer le produit, bien protégé, à l'adresse suivante en indiquant votre numéro de retour {numero} :\nTURN SOCIETY - 6 rue de la 2e DB - 80000 Amiens\n\nNous testons l'article dès réception puis nous vous proposons un remplacement ou un remboursement.\n\nCordialement,\nL'équipe TURN Shop" },
  { id: "infos", titre: "Il manque des informations", sujet: "Votre demande de retour ({numero})", texte: "Bonjour {prenom},\n\nPour traiter votre demande de retour ({produit}), pouvez-vous nous répondre avec votre facture ou numéro de commande ainsi que des photos du produit ?\n\nMerci d'avance,\nL'équipe TURN Shop" },
  { id: "refus", titre: "Retour refusé", sujet: "Votre demande de retour ({numero})", texte: "Bonjour {prenom},\n\nAprès étude de votre demande (commande {commande}, {produit}), nous ne pouvons malheureusement pas l'accepter : le délai de rétractation de 14 jours est dépassé ou le produit ne remplit pas les conditions de retour.\n\nNous restons disponibles pour toute question.\n\nCordialement,\nL'équipe TURN Shop" },
  { id: "rembourse", titre: "Remboursement effectué", sujet: "Votre remboursement TURN Shop ({numero})", texte: "Bonjour {prenom},\n\nNous avons bien reçu et contrôlé votre colis. Votre remboursement vient d'être effectué (commande {commande}) ; il apparaîtra sur votre moyen de paiement sous quelques jours.\n\nMerci de votre confiance,\nL'équipe TURN Shop" },
];
async function reponses(): Promise<any[]> {
  const [r] = (await sql`SELECT valeur FROM reglages WHERE cle = 'retours_site_reponses'`) as any[];
  try { const l = JSON.parse(r?.valeur ?? ""); if (Array.isArray(l) && l.length) return l; } catch {}
  return REPONSES_DEFAUT;
}
const STATUTS = ["demande", "attente", "recu", "ok", "ko", "rembourse", "fournisseur", "refuse", "clos"];
const FERMES = ["rembourse", "refuse", "clos"];

const MODELE_DEFAUT = `Bonjour {prenom},

Nous avons bien reçu votre demande de retour (commande {commande}, {produit}).

Merci de nous renvoyer le colis, bien protégé, à l'adresse suivante en indiquant votre numéro de retour {numero} :
TURN SOCIETY - 6 rue de la 2e DB - Amiens

Dès réception, nous testons l'article puis nous procédons au remboursement.

Cordialement,
L'équipe TURN Shop`;

async function modele(): Promise<string> {
  const [r] = (await sql`SELECT valeur FROM reglages WHERE cle = 'retours_site_mail'`) as any[];
  return r?.valeur || MODELE_DEFAUT;
}

const vue = (r: any) => ({ id: r.id, type: r.type, statut: r.statut, nom: r.nom, email: r.email, telephone: r.telephone, commande: r.commande, produit: r.produit, motif: r.motif, note: r.note, fournisseur: r.fournisseur, montantCents: r.montant_cents, par: r.par, magasin: r.magasin, cree: r.cree_le, mail: r.mail_le, livre: r.livre ?? null, joursRestants: r.jours_restants ?? null, colis: r.colis ?? "", pc: r.reparation_id ?? null, rattache: r.rattache ?? "", recu: r.recu_le, teste: r.teste_le, clos: r.clos_le, relanceLe: r.relance_le ?? null });

app.get("/api/retours-site", async (c) => {
  const mag = magDe(c);
  const rows = (await sql`SELECT retours_site.*, (SELECT 'PC-' || lpad(rp.id::text, 4, '0') || ' · ' || trim(COALESCE(cl.prenom, '') || ' ' || COALESCE(cl.nom, '')) FROM reparations rp LEFT JOIN clients cl ON cl.id = rp.client_id WHERE rp.id = retours_site.reparation_id) AS rattache, to_char(livre_le, 'YYYY-MM-DD') AS livre, (livre_le + 14 - (now() AT TIME ZONE 'Europe/Paris')::date)::int AS jours_restants FROM retours_site WHERE (${mag}::text IS NULL OR magasin = ${mag}::text OR magasin = '') ORDER BY (statut IN ('rembourse','refuse','clos')), id DESC LIMIT 300`) as any[];
  const ids = rows.map((r) => r.id);
  const pjs = ids.length ? ((await sql`SELECT id, retour_id, nom FROM retours_pj WHERE retour_id = ANY(${ids}) ORDER BY id`) as any[]) : [];
  const nts = ids.length ? ((await sql`SELECT retour_id, texte, par, statut, cree_le FROM retours_notes WHERE retour_id = ANY(${ids}) ORDER BY id DESC`) as any[]) : [];
  const ech = ids.length ? ((await sql`SELECT retour_id, sujet, texte, par, cree_le FROM retours_echanges WHERE retour_id = ANY(${ids}) ORDER BY id`) as any[]) : [];
  return c.json({ retours: rows.map((r) => ({ ...vue(r), pjs: pjs.filter((p) => p.retour_id === r.id).map((p) => ({ id: p.id, nom: p.nom })), notes: nts.filter((n) => n.retour_id === r.id).map((n) => ({ texte: n.texte, par: n.par, statut: n.statut, le: n.cree_le })), echanges: ech.filter((e) => e.retour_id === r.id).map((e) => ({ sujet: e.sujet, texte: e.texte, par: e.par, le: e.cree_le })) })), modele: await modele(), reponses: await reponses(), emailOk: brevoConfigure() });
});

app.post("/api/retours-site", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const u = c.get("user") as any;
  const nom = clean(b.nom, 120), email = clean(b.email, 120);
  const livre = /^\d{4}-\d{2}-\d{2}$/.test(String(b.livreLe ?? "")) ? String(b.livreLe) : null;
  const type = b.type === "garantie" ? "garantie" : b.type === "fournisseur" ? "fournisseur" : "retour";
  if (type !== "fournisseur" && !nom && !email) throw new AppError(400, "Indique au moins le nom ou l'email du client.");
  if (type === "fournisseur" && !clean(b.fournisseur, 120)) throw new AppError(400, "Indique le fournisseur.");
  if (!clean(b.produit, 200)) throw new AppError(400, "Indique le produit ou la pièce concernée.");
  if (type !== "fournisseur" && !b.forcer && (clean(b.commande, 40) || email)) {
    const [d] = (await sql`SELECT id FROM retours_site WHERE type <> 'fournisseur' AND statut NOT IN ('rembourse','refuse','clos') AND ((${clean(b.commande, 40)} <> '' AND lower(commande) = lower(${clean(b.commande, 40)}) AND lower(produit) = lower(${clean(b.produit, 200)})) OR (${email} <> '' AND lower(email) = lower(${email}) AND lower(produit) = lower(${clean(b.produit, 200)}))) LIMIT 1`) as any[];
    if (d) throw new AppError(409, "Un retour en cours existe déjà pour ce client et ce produit (R" + d.id + "). Ouvre-le plutôt que d'en créer un second.");
  }
  const [r] = await sql`INSERT INTO retours_site (magasin, type, nom, email, telephone, commande, produit, motif, fournisseur, montant_cents, livre_le, par) VALUES (${u?.magasin ?? ""}, ${type}, ${nom}, ${email}, ${clean(b.telephone, 40)}, ${clean(b.commande, 40)}, ${clean(b.produit, 200)}, ${clean(b.motif, 1000)}, ${clean(b.fournisseur, 120)}, ${Math.max(0, Math.round(Number(b.montantCents) || 0))}, ${livre}, ${u?.prenom ?? ""}) RETURNING id`;
  await syncTickets();
  const [t] = (await sql`SELECT id FROM sav_tickets WHERE retour_site_id = ${r.id}`) as any[];
  return c.json({ id: r.id, ticketId: t?.id ?? null, message: "Retour enregistré." });
});

// « Demande faite » : le dossier est mis de côté 7 jours, puis revient dans « À traiter » pour relancer. annuler = le remettre tout de suite.
app.post("/api/retours-site/demande-faite", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [r] = (await sql`SELECT id, statut FROM retours_site WHERE id = ${id}`) as any[];
  if (!r) throw new AppError(404, "Retour introuvable.");
  const par = (c.get("user") as any)?.prenom ?? "";
  if (b.annuler === true) {
    await sql`UPDATE retours_site SET relance_le = NULL WHERE id = ${id}`;
    await sql`INSERT INTO retours_notes (retour_id, texte, par, statut) VALUES (${id}, 'Remis dans « À traiter »', ${par}, ${r.statut})`;
    return c.json({ message: "Remis dans « À traiter »." });
  }
  await sql`UPDATE retours_site SET relance_le = now() + interval '7 days' WHERE id = ${id}`;
  await sql`INSERT INTO retours_notes (retour_id, texte, par, statut) VALUES (${id}, 'Demande faite : mis de côté 7 jours', ${par}, ${r.statut})`;
  return c.json({ message: "Demande faite : le dossier revient dans 7 jours." });
});

app.post("/api/retours-site/maj", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [r] = (await sql`SELECT * FROM retours_site WHERE id = ${id}`) as any[];
  if (!r) throw new AppError(404, "Retour introuvable.");
  const statut = b.statut === undefined ? r.statut : String(b.statut);
  if (!STATUTS.includes(statut)) throw new AppError(400, "Statut inconnu.");
  // Les notes ne s'écrasent plus : chaque note enregistrée s'ajoute à l'historique (date, auteur, étape). L'ancien champ « note » est conservé tel quel.
  const note = r.note;
  const texteNote = b.note === undefined ? "" : clean(b.note, 2000).trim();
  if (texteNote) await sql`INSERT INTO retours_notes (retour_id, texte, par, statut) VALUES (${id}, ${texteNote}, ${(c.get("user") as any)?.prenom ?? ""}, ${statut})`;
  const fournisseur = b.fournisseur === undefined ? r.fournisseur : clean(b.fournisseur, 120);
  const montant = b.montantCents === undefined ? r.montant_cents : Math.max(0, Math.round(Number(b.montantCents) || 0));
  if (statut === "fournisseur" && !fournisseur) throw new AppError(400, "Indique le fournisseur.");
  if (b.livreLe !== undefined) await sql`UPDATE retours_site SET livre_le = ${/^\d{4}-\d{2}-\d{2}$/.test(String(b.livreLe)) ? String(b.livreLe) : null} WHERE id = ${id}`;
  await sql`UPDATE retours_site SET statut = ${statut}, note = ${note}, fournisseur = ${fournisseur}, montant_cents = ${montant},
    recu_le = CASE WHEN ${statut} = 'recu' AND recu_le IS NULL THEN now() ELSE recu_le END,
    teste_le = CASE WHEN ${statut} IN ('ok','ko') THEN now() ELSE teste_le END,
    clos_le = CASE WHEN ${statut} IN ('rembourse','refuse','clos') THEN COALESCE(clos_le, now()) ELSE NULL END WHERE id = ${id}`;
  return c.json({ message: "Mis à jour." });
});

app.post("/api/retours-site/mail", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [r] = (await sql`SELECT * FROM retours_site WHERE id = ${Number(b.id)}`) as any[];
  if (!r) throw new AppError(404, "Retour introuvable.");
  if (!r.email) throw new AppError(400, "Pas d'email sur ce retour.");
  if (!brevoConfigure()) throw new AppError(503, "Brevo n'est pas branché : rien n'a été envoyé.");
  const prenom = (r.nom || "").split(" ")[0] || "";
  const texte = (await modele()).replace(/\{prenom\}/g, prenom).replace(/\{commande\}/g, r.commande || "—").replace(/\{produit\}/g, r.produit).replace(/\{numero\}/g, "R" + r.id);
  try { await envoiEmail(r.email, "Votre retour TURN Shop (R" + r.id + ")", texte); } catch (e: any) { throw new AppError(502, String(e?.message ?? e)); }
  await sql`UPDATE retours_site SET mail_le = now(), statut = CASE WHEN statut = 'demande' THEN 'attente' ELSE statut END WHERE id = ${r.id}`;
  return c.json({ message: "Mail envoyé à " + r.email + "." });
});

app.post("/api/retours-site/modele", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  const t = clean(b.texte, 4000);
  if (t.length < 20) throw new AppError(400, "Le mail est trop court.");
  await sql`INSERT INTO reglages (cle, valeur) VALUES ('retours_site_mail', ${t}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
  return c.json({ message: "Modèle de mail enregistré." });
});

// Réception automatique des demandes du formulaire de retour du site (Make ou autre) : POST /pub/retour-formulaire avec l'en-tête x-secret = RETOURS_WEBHOOK_SECRET.
// Champs acceptés : nom, email, telephone, commande, produit, motif, texte (message brut si les champs ne sont pas séparés), ref (identifiant unique pour éviter les doublons).
app.post("/pub/retour-formulaire", async (c) => {
  const secret = Bun.env.RETOURS_WEBHOOK_SECRET ?? "";
  if (!secret || (c.req.header("x-secret") ?? "") !== secret) return c.json({ error: "non autorisé" }, 401);
  const b = await c.req.json().catch(() => ({}));
  const texte = clean(b.texte, 3000);
  const email = clean(b.email, 120) || (texte.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? "");
  const commande = clean(b.commande, 40) || (texte.match(/#\s?\d{3,7}/)?.[0] ?? "");
  const nom = clean(b.nom, 120), motif = clean(b.motif, 1000) || texte.slice(0, 1000);
  if (!email && !nom && !texte) throw new AppError(400, "Formulaire vide.");
  const ref = clean(b.ref, 120);
  if (ref) {
    const [d] = (await sql`SELECT id FROM retours_site WHERE note LIKE ${"%[ref:" + ref + "]%"} LIMIT 1`) as any[];
    if (d) return c.json({ id: d.id, message: "Déjà reçu." });
  }
  if (email) {
    const [d] = (await sql`SELECT id FROM retours_site WHERE type <> 'fournisseur' AND statut NOT IN ('rembourse','refuse','clos') AND lower(email) = lower(${email}) AND (${commande} = '' OR commande = '' OR lower(commande) = lower(${commande})) AND cree_le > now() - interval '14 days' LIMIT 1`) as any[];
    if (d) return c.json({ id: d.id, message: "Un retour est déjà en cours pour ce client." });
  }
  const [cl] = email ? ((await sql`SELECT id FROM clients WHERE lower(email) = lower(${email}) LIMIT 1`) as any[]) : [];
  const [r] = await sql`INSERT INTO retours_site (type, nom, email, telephone, commande, produit, motif, client_id, par, note) VALUES ('retour', ${nom}, ${email}, ${clean(b.telephone, 40)}, ${commande}, ${clean(b.produit, 200) || "À préciser (formulaire du site)"}, ${motif}, ${cl?.id ?? null}, 'Formulaire du site', ${ref ? "[ref:" + ref + "]" : ""}) RETURNING id`;
  await ajoutePj(r.id, b.pj);
  return c.json({ id: r.id, message: "Retour créé." });
});

// Formulaire RMA du site (turnshop.fr) : envoi direct, sans Make. Limité à 5 demandes par heure et par adresse IP, champ piège anti-robot.
const RMA_IP = new Map<string, number[]>();
app.use("/pub/rma", cors({ origin: ["https://turnshop.fr", "https://www.turnshop.fr"], allowMethods: ["POST", "OPTIONS"], allowHeaders: ["content-type"], maxAge: 600 }));
app.post("/pub/rma", async (c) => {
  const ip = (c.req.header("x-forwarded-for") ?? "").split(",")[0].trim() || "?";
  const maintenant = Date.now(), recents = (RMA_IP.get(ip) ?? []).filter((t) => maintenant - t < 3600_000);
  if (recents.length >= 5) throw new AppError(429, "Trop de demandes, réessaie plus tard.");
  const b = await c.req.json().catch(() => ({}));
  if (clean(b.website, 50)) return c.json({ message: "Demande reçue." });
  const email = clean(b.email, 120), nom = clean(b.nom, 120), commande = clean(b.commande, 40), motif = clean(b.motif, 1000);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new AppError(400, "Indique une adresse email valide.");
  if (!nom) throw new AppError(400, "Indique ton nom.");
  if (!commande) throw new AppError(400, "Indique ton numéro de commande.");
  if (!motif) throw new AppError(400, "Indique le motif du retour.");
  recents.push(maintenant); RMA_IP.set(ip, recents);
  const [cl] = (await sql`SELECT id FROM clients WHERE lower(email) = lower(${email}) LIMIT 1`) as any[];
  const [r] = await sql`INSERT INTO retours_site (type, nom, email, telephone, commande, produit, motif, client_id, par) VALUES ('retour', ${nom}, ${email}, ${clean(b.telephone, 40)}, ${commande}, ${clean(b.produit, 200) || "À préciser (formulaire du site)"}, ${motif}, ${cl?.id ?? null}, 'Formulaire du site') RETURNING id`;
  await ajoutePj(r.id, b.facture);
  return c.json({ message: "Demande reçue. Tu recevras une réponse par email.", numero: "R" + r.id });
});

app.post("/api/retours-site/pj/lire", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT nom, mime, data FROM retours_pj WHERE id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Pièce jointe introuvable.");
  return c.json({ nom: p.nom, mime: p.mime, data: Buffer.from(p.data).toString("base64") });
});

app.post("/api/retours-site/repondre", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const u = c.get("user") as any;
  const [r] = (await sql`SELECT * FROM retours_site WHERE id = ${Number(b.id)}`) as any[];
  if (!r) throw new AppError(404, "Retour introuvable.");
  if (!r.email) throw new AppError(400, "Pas d'email sur ce retour.");
  if (!brevoConfigure()) throw new AppError(503, "Brevo n'est pas branché : rien n'a été envoyé.");
  const texte = clean(b.texte, 4000), sujet = clean(b.sujet, 150) || "Votre retour TURN Shop (R" + r.id + ")";
  if (texte.length < 5) throw new AppError(400, "Écris le message.");
  try { await envoiEmail(r.email, sujet, texte); } catch (e: any) { throw new AppError(502, String(e?.message ?? e)); }
  await sql`INSERT INTO retours_echanges (retour_id, sujet, texte, par) VALUES (${r.id}, ${sujet}, ${texte}, ${u?.prenom ?? ""})`;
  await sql`UPDATE retours_site SET mail_le = now(), statut = CASE WHEN statut = 'demande' THEN 'attente' ELSE statut END WHERE id = ${r.id}`;
  return c.json({ message: "Réponse envoyée à " + r.email + "." });
});

app.post("/api/retours-site/reponses", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  const l = (Array.isArray(b.reponses) ? b.reponses : []).map((x: any, i: number) => ({ id: clean(x.id, 30) || "r" + i, titre: clean(x.titre, 80), sujet: clean(x.sujet, 150), texte: clean(x.texte, 4000) })).filter((x: any) => x.titre && x.texte);
  if (!l.length) throw new AppError(400, "Garde au moins une réponse type.");
  await sql`INSERT INTO reglages (cle, valeur) VALUES ('retours_site_reponses', ${JSON.stringify(l)}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
  return c.json({ message: "Réponses types enregistrées." });
});

app.post("/api/retours-site/modifier", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [r] = (await sql`SELECT * FROM retours_site WHERE id = ${id}`) as any[];
  if (!r) throw new AppError(404, "Retour introuvable.");
  const produit = clean(b.produit, 200);
  if (!produit) throw new AppError(400, "Indique le produit ou la pièce.");
  let rid: number | null = null, cid = r.client_id;
  const pc = Number(String(b.pc ?? "").replace(/\D/g, ""));
  if (pc > 0) {
    const [rp] = (await sql`SELECT id, client_id FROM reparations WHERE id = ${pc} AND supprime_le IS NULL`) as any[];
    if (!rp) throw new AppError(404, "Prise en charge PC-" + String(pc).padStart(4, "0") + " introuvable.");
    rid = rp.id; cid = rp.client_id;
  }
  const montant = Math.max(0, Math.round(Number(String(b.montant ?? "").replace(",", ".")) * 100) || 0);
  await sql`UPDATE retours_site SET produit = ${produit}, motif = ${clean(b.motif, 1000)}, commande = ${clean(b.commande, 60)}, colis = ${clean(b.colis, 80)}, fournisseur = ${clean(b.fournisseur, 120)}, nom = ${clean(b.nom, 120)}, email = ${clean(b.email, 120)}, telephone = ${clean(b.telephone, 40)}, montant_cents = ${montant}, reparation_id = ${rid}, client_id = ${cid} WHERE id = ${id}`;
  return c.json({ message: "Retour modifié." });
});

app.post("/api/retours-site/pj", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [r] = (await sql`SELECT id FROM retours_site WHERE id = ${Number(b.id)}`) as any[];
  if (!r) throw new AppError(404, "Retour introuvable.");
  const mime = String(b.mime ?? "").toLowerCase();
  if (!PJ_OK.includes(mime)) throw new AppError(400, "Format accepté : PDF ou photo (JPG, PNG, WEBP).");
  const data = Buffer.from(String(b.data ?? ""), "base64");
  if (!data.length) throw new AppError(400, "Fichier vide.");
  if (data.length > 4 * 1024 * 1024) throw new AppError(400, "Fichier trop lourd (4 Mo maximum).");
  const [n] = (await sql`SELECT count(*)::int AS n FROM retours_pj WHERE retour_id = ${r.id}`) as any[];
  if (n.n >= 10) throw new AppError(400, "10 pièces jointes maximum par retour.");
  await sql`INSERT INTO retours_pj (retour_id, nom, mime, data) VALUES (${r.id}, ${clean(b.nom, 120) || "pièce jointe"}, ${mime}, ${data})`;
  return c.json({ ok: true });
});
app.post("/api/retours-site/pj/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM retours_pj WHERE id = ${Number(b.id)}`;
  return c.json({ ok: true });
});
