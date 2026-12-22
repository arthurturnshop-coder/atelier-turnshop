import { app } from "./app";
import { sql } from "./db";
import "./routes/auth";
import { AppError, clean } from "./util";
import { GARDE } from "./garde";
import { lireAuto, QUAND } from "./brevo";

// ===== Règles automatiques =====
// Le catalogue de tout ce que FS fait tout seul, et les délais et textes qui se changent dans Réglages → Règles automatiques.
// Chaque valeur démarre à ce qui était écrit dans le code : tant que personne n'y touche, rien ne change.
// Les réglages qui existaient déjà ailleurs (envois Brevo, durées de garantie, to-do récurrente…) restent où ils sont : ici on les affiche seulement.

await sql`CREATE TABLE IF NOT EXISTS regles_journal (id SERIAL PRIMARY KEY, cle TEXT NOT NULL, avant TEXT, apres TEXT, par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;

type Delai = { l: string; u: string; def: number; min: number; max: number; dec?: boolean };
type Texte = { l: string; def: string; vars: string[] };

export const DELAIS: Record<string, Delai> = {
  sav_jours: { l: "Même étape depuis", u: "jours", def: 7, min: 1, max: 60 },
  cmdf_jours: { l: "Pas arrivée après", u: "jours", def: 7, min: 1, max: 60 },
  cmdc_sans_nouvelle: { l: "Sans nouvelle après", u: "jours", def: 7, min: 1, max: 60 },
  cmdc_rappel1: { l: "1er rappel au client après", u: "jours", def: 3, min: 1, max: 30 },
  cmdc_rappel2: { l: "Dernier rappel après", u: "jours", def: 6, min: 1, max: 30 },
  cmdc_garde: { l: "Commande gardée", u: "jours", def: 7, min: 1, max: 60 },
  devis_relance_h: { l: "Relance après", u: "heures", def: 48, min: 6, max: 720 },
  avis_h: { l: "Envoyée après (case cochée à l'encaissement)", u: "heures", def: 12, min: 1, max: 720 },
  rdvweb_h: { l: "Annulée après", u: "heures", def: 48, min: 6, max: 720 },
  retour_demande: { l: "Demande reçue", u: "jours", def: 2, min: 1, max: 60 },
  retour_attente: { l: "Colis attendu", u: "jours", def: 10, min: 1, max: 60 },
  retour_recu: { l: "Colis reçu", u: "jours", def: 3, min: 1, max: 60 },
  retour_ok: { l: "Testé OK", u: "jours", def: 2, min: 1, max: 60 },
  retour_ko: { l: "Testé : défaut", u: "jours", def: 3, min: 1, max: 60 },
  retour_fourn: { l: "Chez le fournisseur", u: "jours", def: 7, min: 1, max: 60 },
  garde_gratuit: { l: "Gratuit pendant", u: "jours d'ouverture", def: 5, min: 1, max: 30 },
  garde_prix: { l: "Puis", u: "€ par jour", def: 5, min: 0, max: 50, dec: true },
  garde_abandon: { l: "Abandon après", u: "jours", def: 30, min: 7, max: 365 },
  // Enregistré au même endroit qu'avant (ancienne section « Garanties fournisseur »).
  garantie_jours: { l: "Relance tous les", u: "jours", def: 7, min: 1, max: 60 },
};

const SIGN = " L'équipe TURN Shop";
export const TEXTES: Record<string, Texte> = {
  msg_rdv: { l: "Rappel de rendez-vous", vars: ["prénom", "trottinette", "heure"], def: "Bonjour [prénom], petit rappel : votre rendez-vous chez TURN Shop est demain à [heure] pour votre [trottinette]. À demain !" },
  msg_piece: { l: "Pièce arrivée", vars: ["prénom", "trottinette"], def: "Bonjour [prénom], la pièce pour votre [trottinette] est arrivée. Nous poursuivons la réparation et nous vous prévenons dès qu'elle est prête." + SIGN },
  msg_cmd: { l: "Commande arrivée", vars: ["prénom", "articles", "jours"], def: "Bonjour [prénom], votre commande ([articles]) est arrivée en boutique et vous est gardée [jours] jours. Vous pouvez venir la récupérer dès maintenant." + SIGN },
  msg_cmd_rappel1: { l: "1er rappel", vars: ["prénom", "articles", "depuis", "jours"], def: "Bonjour [prénom], votre commande ([articles]) vous attend en boutique depuis [depuis] jours. Dépêchez-vous de passer la récupérer : elle vous est gardée jusqu'à [jours] jours après son arrivée." + SIGN },
  msg_cmd_rappel2: { l: "Dernier rappel", vars: ["prénom", "articles"], def: "Bonjour [prénom], il ne vous reste plus que 24 heures pour récupérer votre commande ([articles]) en boutique, sinon elle sera remise en vente." + SIGN },
  msg_pret: { l: "Trottinette prête", vars: ["prénom", "trottinette"], def: "Bonjour [prénom], votre [trottinette] est prête ! Vous pouvez venir la récupérer à la boutique." + SIGN },
  msg_garde_dernier: { l: "Dernier jour gratuit", vars: ["prénom", "trottinette", "jours", "prix"], def: "Bonjour [prénom], votre [trottinette] est prête depuis [jours] jours. Il vous reste 1 jour pour venir la récupérer : ensuite, des frais de gardiennage de [prix] € par jour s'appliqueront." + SIGN },
  msg_garde_hebdo: { l: "Rappel chaque semaine", vars: ["prénom", "trottinette", "jours", "frais", "prix", "abandon"], def: "Bonjour [prénom], votre [trottinette] est prête depuis [jours] jours et se trouve en gardiennage (frais actuels : [frais] €, à raison de [prix] € par jour). Merci de venir la récupérer avant [abandon] jours : passé ce délai, elle sera considérée comme abandonnée et il n'y aura plus aucun recours." + SIGN },
  msg_abandon: { l: "Abandon", vars: ["prénom", "trottinette", "abandon"], def: "Bonjour [prénom], votre [trottinette] est en gardiennage depuis plus de [abandon] jours. Elle est désormais considérée comme abandonnée et aucun recours ne sera possible." + SIGN },
  msg_avis: { l: "Demande d'avis", vars: ["prénom", "lien"], def: "Bonjour [prénom], merci pour votre visite chez TURN Shop ! Votre avis nous aide beaucoup, et une récompense vous attend : [lien]" },
  msg_anniv: { l: "Anniversaire", vars: ["prénom", "prix"], def: "Bonjour [prénom], cela fait un an que vous êtes client TURN Shop, merci pour votre confiance ! Pour fêter ça, nous vous offrons la révision de votre trottinette à [prix] € (au lieu du tarif habituel).\n\nPrésentez-vous en boutique ou prenez rendez-vous, et dites simplement que c'est l'anniversaire de votre carte." + SIGN },
  msg_bon: { l: "Bon d'achat qui expire", vars: ["prénom", "montant", "date", "reste"], def: "Bonjour [prénom], vous avez un bon d'achat de [montant] € chez TURN Shop. Il est valable jusqu'au [date], soit dans [reste]. Passez en boutique pour l'utiliser avant cette date, il sera déduit directement à l'encaissement.\n\nL'équipe TURN Shop" },
};

// Valeurs enregistrées (cache, relu au démarrage et à chaque enregistrement).
const VAL = new Map<string, string>();
async function charger() {
  VAL.clear();
  for (const r of (await sql`SELECT cle, valeur FROM reglages WHERE cle LIKE 'regle:%'`) as any[]) VAL.set(String(r.cle).slice(6), r.valeur);
  const [g0] = (await sql`SELECT valeur FROM parametres WHERE cle = 'garantie_relance_jours'`.catch(() => [])) as any[];
  if (g0 && String(g0.valeur) !== "7") VAL.set("garantie_jours", String(g0.valeur));
  const g = D("garde_gratuit");
  GARDE.franchiseJours = g; GARDE.rappelJour = Math.max(1, g - 1); GARDE.prixCents = Math.round(D("garde_prix") * 100); GARDE.abandonJour = D("garde_abandon");
}

export function D(cle: string): number {
  const d = DELAIS[cle];
  const n = Number(String(VAL.get(cle) ?? "").replace(",", "."));
  return d && VAL.has(cle) && Number.isFinite(n) && n >= d.min && n <= d.max ? n : d?.def ?? 0;
}
// Interrupteur d'une règle (tâches, relance du devis) : allumée tant qu'on ne l'a pas coupée.
export const actif = (id: string) => VAL.get("on_" + id) !== "0";
const INTER = ["devis", "sav", "cmdf", "cmdc", "devisrep", "web", "retours", "garantie", "rec"];
export const euros = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ","));

// Texte d'un message, variables remplacées. Sans prénom : « Bonjour, … » ; sans heure : « demain pour … ».
export function T(cle: string, v: Record<string, string | number | null | undefined>): string {
  let s = VAL.get(cle) ?? TEXTES[cle]?.def ?? "";
  const pr = String(v["prénom"] ?? "").trim();
  if (!pr) s = s.replace(/ ?\[prénom\]/g, "");
  if (!String(v["heure"] ?? "").trim()) s = s.replace(/ à \[heure\]/g, "").replace(/ ?\[heure\]/g, "");
  return s.replace(/\[([^\]]+)\]/g, (m, k) => (k in v ? String(v[k] ?? "") : m));
}

// 22/12/2026 : demande d'avis 12 h après l'encaissement (choix d'Antoine) au lieu de 24 h. Une seule fois.
{
  const [dej] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_avis_12h'`) as any[];
  if (!dej) {
    const [old] = (await sql`SELECT valeur FROM reglages WHERE cle = 'regle:avis_h'`) as any[];
    if (old) await sql`UPDATE reglages SET valeur = '12' WHERE cle = 'regle:avis_h'`;
    await sql`INSERT INTO regles_journal (cle, avant, apres, par) VALUES ('avis_h', ${old ? String(old.valeur) : "24"}, '12', 'Mise à jour FS')`.catch(() => {});
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_avis_12h', '1') ON CONFLICT (cle) DO NOTHING`;
  }
}
await charger();

type Regle = { id: string; fam: string; nom: string; quand: string; fait: string; brevo?: string; section?: [string, string]; delais?: string[]; textes?: string[]; info?: string };
const REGLES: Regle[] = [
  // Messages aux clients
  { id: "rdv", fam: "msg", nom: "Rappel de rendez-vous", quand: "la veille du RDV, entre 9 h et 19 h", fait: "message « petit rappel : votre rendez-vous est demain ». Si l'envoi est coupé ou si le client n'a pas de contact : tâche « Rappeler le client ».", brevo: "rdv", textes: ["msg_rdv"] },
  { id: "piece", fam: "msg", nom: "Pièce arrivée", quand: "la pièce d'une prise en charge est reçue", fait: "message « la pièce est arrivée, nous poursuivons la réparation ».", brevo: "piece", textes: ["msg_piece"] },
  { id: "cmd", fam: "msg", nom: "Commande client arrivée + rappels", quand: "une commande client est reçue en boutique", fait: "message « votre commande vous attend », 1er rappel puis dernier rappel ; une fois le délai passé, tâche pour l'équipe. Rien n'est envoyé dès que la commande est remise.", brevo: "piece", delais: ["cmdc_rappel1", "cmdc_rappel2", "cmdc_garde"], textes: ["msg_cmd", "msg_cmd_rappel1", "msg_cmd_rappel2"], info: "Ces messages suivent le réglage « Pièce arrivée »." },
  { id: "pret", fam: "msg", nom: "Trottinette prête", quand: "la prise en charge passe « prêt » (atelier, ou « Réparée » sur un ticket SAV)", fait: "message « votre trottinette est prête ».", brevo: "pret", textes: ["msg_pret"] },
  { id: "garde", fam: "msg", nom: "Gardiennage", quand: "une trottinette prête n'est pas récupérée (dimanche et lundi ne comptent pas)", fait: "message le dernier jour gratuit, puis chaque semaine avec les frais ; une fois le délai d'abandon passé : considérée abandonnée, message + tâche.", brevo: "garde", delais: ["garde_gratuit", "garde_prix", "garde_abandon"], textes: ["msg_garde_dernier", "msg_garde_hebdo", "msg_abandon"], info: "Le prix par jour est aussi celui facturé en caisse." },
  { id: "avis", fam: "msg", nom: "Demande d'avis", quand: "la case « Demander un avis Google » est cochée à l'encaissement", fait: "message avec le lien d'avis Google et la récompense.", brevo: "avis", delais: ["avis_h"], textes: ["msg_avis"] },
  { id: "devis", fam: "msg", nom: "Relance du devis", quand: "un devis envoyé par email reste sans réponse", fait: "un email de relance au client, une seule fois.", delais: ["devis_relance_h"], info: "Toujours active. Le texte est celui de l'email du devis, avec « Rappel »." },
  { id: "anniv", fam: "msg", nom: "Anniversaire client", quand: "1 an après la création de la fiche client", fait: "email avec l'offre révision.", brevo: "anniv", textes: ["msg_anniv"], info: "Prix de la révision offerte : 39,90 € (fixe, utilisé aussi en caisse)." },
  { id: "bon", fam: "msg", nom: "Bon d'achat qui expire", quand: "un bon d'achat a encore un solde", fait: "email 6 mois, 3 mois puis 1 mois avant la fin.", brevo: "bonexp", textes: ["msg_bon"], info: "Validité des bons : 12 mois (fixe, utilisée aussi en caisse)." },
  // Tâches
  { id: "sav", fam: "tache", nom: "Ticket SAV à réactualiser", quand: "un ticket SAV reste dans la même étape", fait: "tâche « SAV-n : réactualiser » dans la To do Mag de la boutique. Cocher la tâche, cliquer « Réactualisé » ou changer d'étape relance le délai.", delais: ["sav_jours"] },
  { id: "cmdf", fam: "tache", nom: "Commande fournisseur en retard", quand: "une pièce commandée n'est pas arrivée", fait: "tâche « Toujours pas arrivé : vérifier la commande », renouvelée à chaque nouveau délai.", delais: ["cmdf_jours"] },
  { id: "cmdc", fam: "tache", nom: "Commande client sans nouvelle", quand: "une commande client passée chez le fournisseur n'a pas bougé", fait: "tâche dans la To do Mag.", delais: ["cmdc_sans_nouvelle"] },
  { id: "devisrep", fam: "tache", nom: "Réponse au devis", quand: "le client accepte ou refuse le devis en ligne", fait: "tâche « Devis accepté : à faire ou à commander ? » ou « Devis refusé »." },
  { id: "web", fam: "tache", nom: "Espace client et RDV en ligne", quand: "demande de RDV payée, paiement reçu, créneau accepté ou demande annulée", fait: "une tâche pour chaque cas (ex : « rembourser l'acompte »)." },
  { id: "retours", fam: "tache", nom: "Retours du site qui traînent", quand: "un retour reste bloqué dans son statut", fait: "tâche « relancer » (mail d'instructions, colis pas reçu, à tester, à rembourser…), une seule ouverte à la fois.", delais: ["retour_demande", "retour_attente", "retour_recu", "retour_ok", "retour_ko", "retour_fourn"] },
  { id: "garantie", fam: "tache", nom: "Relance garantie (ancien suivi)", quand: "« Demande faite au fournisseur » ou « Le grossiste doit la récupérer » sur une prise en charge", fait: "tâche « Relancer le fournisseur » à intervalle régulier. Les nouveaux dossiers passent par les tickets SAV.", delais: ["garantie_jours"] },
  { id: "rec", fam: "tache", nom: "Tâches récurrentes", quand: "à chaque échéance réglée", fait: "la tâche réapparaît (une seule ouverte à la fois).", section: ["todo", "To-do récurrente"] },
  // Statuts
  { id: "crea", fam: "statut", nom: "Nouvelle prise en charge", quand: "création", fait: "statut « à faire » (ou celui choisi). Avec « Demande de garantie » : ticket SAV créé." },
  { id: "devisenv", fam: "statut", nom: "Devis envoyé", quand: "le devis part au client", fait: "statut « devis envoyé »." },
  { id: "pieces", fam: "statut", nom: "Pièces", quand: "pièce à commander, commandée, reçue", fait: "« en attente de pièce » → « en commande » → « à faire », et message « pièce arrivée »." },
  { id: "savpec", fam: "statut", nom: "Ticket SAV ↔ prise en charge", quand: "le ticket SAV avance", fait: "vérification → « diagnostic », grossiste → « en attente de pièce », pièce reçue → « à faire », réparée → « prêt ». Garantie non applicable : la prise en charge redevient une réparation normale.", section: ["", "Durées de garantie : page SAV"] },
  { id: "recup", fam: "statut", nom: "Récupérée", quand: "la prise en charge passe « récupéré »", fait: "les casiers se libèrent et la demande d'avis est programmée." },
  { id: "rdvweb", fam: "statut", nom: "RDV en ligne non payé", quand: "une demande de RDV en ligne n'est pas payée", fait: "annulée automatiquement.", delais: ["rdvweb_h"] },
  // En fond
  { id: "sauv", fam: "nuit", nom: "Sauvegarde", quand: "chaque nuit vers 3 h", fait: "sauvegarde complète envoyée par email (si une adresse est réglée).", section: ["sauv", "Sauvegarde"] },
  { id: "codes", fam: "nuit", nom: "Codes produits eWheel", quand: "chaque nuit entre 2 h et 5 h", fait: "récupère les codes des produits du grossiste." },
  { id: "paiements", fam: "nuit", nom: "Paiements en ligne", quand: "toutes les 10 minutes", fait: "vérifie les paiements reçus et les rattache aux prises en charge." },
];

app.get("/api/regles", async (c) => {
  const auto = await lireAuto().catch(() => ({} as any));
  const hist = (await sql`SELECT cle, avant, apres, par, cree_le FROM regles_journal ORDER BY id DESC LIMIT 200`) as any[];
  const dernier = new Map<string, any>();
  for (const h of hist) if (!dernier.has(h.cle)) dernier.set(h.cle, { par: h.par, le: h.cree_le });
  return c.json({
    regles: REGLES.map((r) => ({
      ...r, canal: r.brevo ? (auto as any)[r.brevo] || "off" : null, inter: INTER.includes(r.id), on: actif(r.id),
      delais: (r.delais || []).map((k) => ({ cle: k, ...DELAIS[k], v: D(k), modifie: VAL.has(k), dernier: dernier.get(k) ?? null })),
      textes: (r.textes || []).map((k) => ({ cle: k, l: TEXTES[k].l, vars: TEXTES[k].vars, def: TEXTES[k].def, v: VAL.get(k) ?? TEXTES[k].def, modifie: VAL.has(k), dernier: dernier.get(k) ?? null })),
    })),
    historique: hist.slice(0, 50).map((h) => ({ cle: h.cle, nom: DELAIS[h.cle]?.l || TEXTES[h.cle]?.l || (h.cle.startsWith("on_") ? REGLES.find((x) => x.id === h.cle.slice(3))?.nom : h.cle.startsWith("canal_") ? "Envoi « " + h.cle.slice(6) + " »" : "") || h.cle, avant: h.avant, apres: h.apres, par: h.par, le: h.cree_le })),
  });
});

// Enregistrer un délai ou un texte (valeur vide ou defaut:true = revenir à la valeur d'origine).
app.post("/api/regles", async (c) => {
  const u = c.get("user") as any;
  if (!(u?.secours || u?.role === "admin" || u?.role === "responsable")) throw new AppError(403, "Réservé aux responsables.");
  const b = await c.req.json().catch(() => ({}));
  const cle = String(b.cle ?? "");
  // Interrupteur d'une règle
  if (cle.startsWith("on_") && INTER.includes(cle.slice(3))) {
    const on = b.valeur === true || b.valeur === "1";
    if (on) await sql`DELETE FROM reglages WHERE cle = ${"regle:" + cle}`;
    else await sql`INSERT INTO reglages (cle, valeur) VALUES (${"regle:" + cle}, '0') ON CONFLICT (cle) DO UPDATE SET valeur = '0'`;
    const nom = REGLES.find((x) => x.id === cle.slice(3))?.nom ?? cle;
    if (on !== actif(cle.slice(3))) await sql`INSERT INTO regles_journal (cle, avant, apres, par) VALUES (${cle}, ${on ? "coupée" : "active"}, ${on ? "active" : "coupée"}, ${u?.prenom ?? ""})`;
    await charger();
    return c.json({ message: nom + (on ? " : activée." : " : coupée.") });
  }
  // Envoi d'un message (même réglage qu'avant dans la section Brevo : SMS, email, les deux ou coupé)
  if (cle.startsWith("canal_") && (QUAND as string[]).includes(cle.slice(6))) {
    const v = ["off", "email", "sms", "both"].includes(String(b.valeur)) ? String(b.valeur) : "off";
    const q = cle.slice(6), avant0 = ((await lireAuto()) as any)[q] || "off";
    await sql`INSERT INTO reglages (cle, valeur) VALUES (${"brevo_" + q}, ${v}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
    if (v !== avant0) await sql`INSERT INTO regles_journal (cle, avant, apres, par) VALUES (${cle}, ${avant0}, ${v}, ${u?.prenom ?? ""})`;
    return c.json({ message: "Envoi enregistré." });
  }
  const d = DELAIS[cle], t = TEXTES[cle];
  if (!d && !t) throw new AppError(400, "Règle inconnue.");
  const avant = d ? String(D(cle)) : VAL.get(cle) ?? t.def;
  let apres: string | null = null;
  if (b.defaut !== true) {
    if (d) {
      const n = Number(String(b.valeur ?? "").replace(",", "."));
      if (!Number.isFinite(n) || n < d.min || n > d.max || (!d.dec && !Number.isInteger(n))) throw new AppError(400, `${d.l} : un nombre ${d.dec ? "" : "entier "}entre ${d.min} et ${d.max} ${d.u}.`);
      apres = String(d.dec ? Math.round(n * 100) / 100 : n);
    } else {
      apres = clean(b.valeur, 1500);
      if (!apres) throw new AppError(400, "Le texte est vide.");
      const inconnues = (apres.match(/\[([^\]]+)\]/g) || []).map((x) => x.slice(1, -1)).filter((x) => !t.vars.includes(x));
      if (inconnues.length) throw new AppError(400, "Variable inconnue : [" + inconnues.join("], [") + "]. Variables possibles : [" + t.vars.join("] [") + "].");
    }
    if ((d && Number(apres) === d.def) || (t && apres === t.def)) apres = null; // valeur d'origine : on efface le réglage
  }
  if (cle === "garantie_jours") await sql`INSERT INTO parametres (cle, valeur, maj_le) VALUES ('garantie_relance_jours', ${apres ?? "7"}, now()) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, maj_le = now()`;
  else if (apres === null) await sql`DELETE FROM reglages WHERE cle = ${"regle:" + cle}`;
  else await sql`INSERT INTO reglages (cle, valeur) VALUES (${"regle:" + cle}, ${apres}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
  const nouv = apres ?? (d ? String(d.def) : t.def);
  if (nouv !== avant) await sql`INSERT INTO regles_journal (cle, avant, apres, par) VALUES (${cle}, ${avant}, ${nouv}, ${u?.prenom ?? ""})`;
  await charger();
  return c.json({ message: apres === null ? "Valeur d'origine remise." : "Enregistré." });
});

// Accueil des Réglages : l'état de chaque section en un coup d'œil.
app.get("/api/reglages/apercu", async (c) => {
  const n = async (q: Promise<any>) => { try { const [r] = (await q) as any[]; return Number(r?.n ?? 0); } catch { return null; } };
  const ok = "ok", warn = "warn", neu = "";
  const out: Record<string, [string, string]> = {};
  const pl = (x: number | null, un: string, plur: string) => (x === null ? "" : x + " " + (x > 1 ? plur : un));
  try {
    const [m] = (await sql`SELECT valeur FROM reglages WHERE cle = 'sauvegarde_email'`) as any[];
    const [d] = (await sql`SELECT valeur FROM reglages WHERE cle = 'sauvegarde_derniere'`) as any[];
    const [iso, etat] = String(d?.valeur ?? "").split("|");
    if (!m?.valeur) out.sauv = ["Pas d'email réglé", warn];
    else if (!iso) out.sauv = ["Jamais envoyée", warn];
    else { const h = (Date.now() - new Date(iso).getTime()) / 3600000; out.sauv = [h < 30 && etat === "ok" ? "Envoyée cette nuit" : "Dernière : " + new Date(iso).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" }), h < 30 && etat === "ok" ? ok : warn]; }
  } catch { /* rien */ }
  const nc = await n(sql`SELECT count(*) AS n FROM reparations WHERE supprime_le > now() - interval '60 days'`);
  out.corb = [nc ? pl(nc, "récupérable", "récupérables") : "Vide", neu];
  out.presta = [pl(await n(sql`SELECT count(*) AS n FROM prestations`), "prestation", "prestations"), neu];
  out.ups = [pl(await n(sql`SELECT count(*) AS n FROM upsells`), "upsell", "upsells"), neu];
  out.modeles = [pl(await n(sql`SELECT count(*) AS n FROM modeles WHERE actif = true`), "modèle", "modèles"), neu];
  out.fid = [pl(await n(sql`SELECT count(*) AS n FROM avantages WHERE actif = true`), "offre active", "offres actives"), neu];
  out.fourn = [pl(await n(sql`SELECT count(*) AS n FROM fournisseurs WHERE actif = true`), "fournisseur", "fournisseurs"), neu];
  out.maitres = [pl(await n(sql`SELECT count(*) AS n FROM maitre_produits`), "produit maître", "produits maîtres"), neu];
  out.todo = [pl(await n(sql`SELECT count(*) AS n FROM taches_rec WHERE actif = true`), "tâche", "tâches"), neu];
  out.brevo = [Bun.env.BREVO_API_KEY ? "Connecté" : "Non connecté", Bun.env.BREVO_API_KEY ? ok : warn];
  const modif = new Set([...VAL.keys()].filter((k) => !k.startsWith("on_")).map((k) => REGLES.find((r) => (r.delais || []).includes(k) || (r.textes || []).includes(k))?.id).filter(Boolean));
  const coupees = INTER.filter((k) => !actif(k)).length;
  out.regles = [REGLES.length + " règles" + (modif.size ? " · " + modif.size + " modifiée" + (modif.size > 1 ? "s" : "") : "") + (coupees ? " · " + coupees + " coupée" + (coupees > 1 ? "s" : "") : ""), coupees ? warn : neu];
  return c.json({ etats: out });
});
