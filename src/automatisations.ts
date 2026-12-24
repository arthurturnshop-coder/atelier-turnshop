import { enVacances } from "./vacances";
import { sql } from "./db";
import { GARDE, infosGarde } from "./garde";
import { verifierPaiementsWeb } from "./routes/pub";
import { lireAuto, notifier } from "./brevo";
import { relancesDevis } from "./routes/devisenvoi";
import { infosTicket } from "./routes/ticket";
import { ANNIV_PRIX_CENTS } from "./config";
import { D, T, euros, actif } from "./regles";

// Textes des messages envoyés aux clients.

// Demandes d'avis Google : ne partent que si le vendeur a coché « Demander un avis Google » à l'encaissement.
// Envoi X h après (Règles automatiques, « Demande d'avis »), jamais la nuit : entre 9 h et 20 h (heure de Paris), sinon à 9 h.
await sql`CREATE TABLE IF NOT EXISTS avis_demandes (id SERIAL PRIMARY KEY, client_id INTEGER NOT NULL, magasin TEXT, vente_id INTEGER, reparation_id INTEGER,
  envoi_le TIMESTAMPTZ NOT NULL, statut TEXT NOT NULL DEFAULT 'programme', cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), cree_par TEXT)`;
function heureParis(d: Date) { const p = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", hour12: false }).format(d); return Number(p.replace(/\D/g, "")) % 24; }
export function heureEnvoiAvis(depuis = new Date()): Date {
  const t = new Date(depuis.getTime() + D("avis_h") * 3600_000);
  if (t.getUTCMinutes() || t.getUTCSeconds() || t.getUTCMilliseconds()) { t.setUTCMinutes(0, 0, 0); t.setTime(t.getTime() + 3600_000); } // arrondi à l'heure suivante
  for (let i = 0; i < 30 && (heureParis(t) < 9 || heureParis(t) >= 20); i++) t.setTime(t.getTime() + 3600_000);
  return t;
}
export async function programmerAvis(venteId: number, par: string) {
  const [v] = (await sql`SELECT id, client_id, magasin, reparation_id FROM ventes WHERE id = ${venteId}`) as any[];
  if (!v?.client_id) return null;
  const quand = heureEnvoiAvis();
  await sql`INSERT INTO avis_demandes (client_id, magasin, vente_id, reparation_id, envoi_le, cree_par) VALUES (${v.client_id}, ${v.magasin ?? null}, ${v.id}, ${v.reparation_id ?? null}, ${quand.toISOString()}, ${par})`;
  if (v.reparation_id) {
    await sql`UPDATE reparations SET avis_statut = 'programme', avis_envoi_le = NULL WHERE id = ${v.reparation_id} AND avis_statut <> 'envoye'`;
    await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${v.reparation_id}, 'avis', ${"Demande d'avis Google cochée à l'encaissement : part le " + quand.toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + (par ? " (" + par + ")" : "")})`;
  }
  return quand;
}

export async function envoyerAvis(venteId: number) {
  const [v] = (await sql`SELECT v.id, v.client_id, v.magasin, v.reparation_id, c.prenom FROM ventes v JOIN clients c ON c.id = v.client_id WHERE v.id = ${venteId}`) as any[];
  if (!v) return;
  const { avisUrl } = await infosTicket(v.magasin ?? null);
  if (!avisUrl) return;
  const texte = T("msg_avis", { "prénom": v.prenom, lien: avisUrl });
  const r = await notifier("avis", { clientId: v.client_id, venteId, reparationId: null, sujet: "Votre avis sur TURN Shop", texte });
  if (r && v.reparation_id) await sql`UPDATE reparations SET avis_statut = 'envoye', avis_envoi_le = NULL WHERE id = ${v.reparation_id}`;
}

async function repInfo(id: number) {
  const [r] = (await sql`SELECT r.id, r.client_id, r.magasin, r.debut, r.date_depot, c.prenom, t.marque, t.modele FROM reparations r JOIN clients c ON c.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id WHERE r.id = ${id}`) as any[];
  return r;
}

export async function envoyerPieceArrivee(repId: number) {
  const r = await repInfo(repId);
  if (!r) return;
  const trott = `${r.marque} ${r.modele}`.trim();
  await notifier("piece", { clientId: r.client_id, reparationId: repId, sujet: "Votre pièce est arrivée - TURN Shop", texte: T("msg_piece", { "prénom": r.prenom, trottinette: trott }) });
}

export async function envoyerCommandeArrivee(repId: number, libelles: string[]) {
  const r = await repInfo(repId);
  if (!r) return;
  const liste = libelles.slice(0, 5).join(", ");
  await notifier("cmdclient", { clientId: r.client_id, reparationId: repId, sujet: "Votre commande est arrivée - TURN Shop", texte: T("msg_cmd", { "prénom": r.prenom, articles: liste, jours: D("cmdc_garde") }) });
}

export async function envoyerPret(repId: number) {
  const r = await repInfo(repId);
  if (!r) return;
  const trott = `${r.marque} ${r.modele}`.trim();
  await notifier("pret", { clientId: r.client_id, reparationId: repId, sujet: "Votre trottinette est prête - TURN Shop", texte: T("msg_pret", { "prénom": r.prenom, trottinette: trott }) });
}

// Tourne toutes les 10 minutes : rappels de rendez-vous (veille, entre 9 h et 19 h) et demandes d'avis programmées.
async function cycle() {
  try {
    const auto = await lireAuto();
    const [h] = (await sql`SELECT extract(hour FROM now() AT TIME ZONE 'Europe/Paris')::int AS h, to_char(((now() AT TIME ZONE 'Europe/Paris')::date + 1), 'YYYY-MM-DD') AS demain`) as any[];
    if (auto.rdv !== "off" && h.h >= 9 && h.h < 19) {
      const rows = (await sql`SELECT r.id, r.client_id, to_char(r.debut AT TIME ZONE 'Europe/Paris', 'HH24:MI') AS heure, c.prenom, t.marque, t.modele
        FROM reparations r JOIN clients c ON c.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id
        WHERE r.supprime_le IS NULL AND r.en_magasin = false AND r.statut = 'reçu'
          AND COALESCE((r.debut AT TIME ZONE 'Europe/Paris')::date, r.date_depot) = ${h.demain}::date
          AND NOT EXISTS (SELECT 1 FROM messages_envoyes m WHERE m.type = 'rdv' AND m.reparation_id = r.id AND m.statut = 'envoye')`) as any[];
      for (const r of rows) {
        const trott = `${r.marque} ${r.modele}`.trim();
        await notifier("rdv", { clientId: r.client_id, reparationId: r.id, sujet: "Rappel de votre rendez-vous - TURN Shop", texte: T("msg_rdv", { "prénom": r.prenom, trottinette: trott, heure: r.heure || "" }) });
      }
    }
    try { await verifierPaiementsWeb(); } catch { /* réessai au prochain cycle */ }
    try { if (!enVacances()) await relancesDevis(); } catch (e) { console.error("relancesDevis", e); }
    // Demandes de RDV jamais payées : abandonnées après 48 h (elles n'ont jamais été visibles de l'atelier).
    try { await sql`UPDATE reparations SET rdv_statut = 'annule' WHERE rdv_statut = 'a_payer' AND cree_le < now() - make_interval(hours => ${D("rdvweb_h")}::int)`; } catch { /* sans gravité */ }
    // Vacances : plus aucune relance ni rappel aux clients jusqu'au retour.
    if (enVacances()) return;
    // Gardiennage : trottinette prête mais pas récupérée.
    if (auto.garde !== "off" && h.h >= 9 && h.h < 19) {
      const prets = (await sql`SELECT r.id, r.client_id, r.pret_le, r.abandonnee_le, r.statut, c.prenom, t.marque, t.modele FROM reparations r JOIN clients c ON c.id = r.client_id JOIN trottinettes t ON t.id = r.trottinette_id WHERE r.statut = 'prêt' AND r.pret_le IS NOT NULL AND r.abandonnee_le IS NULL AND r.supprime_le IS NULL`) as any[];
      for (const r of prets) {
        const g = infosGarde(r.pret_le, r.statut, r.abandonnee_le);
        if (!g) continue;
        const trott = `${r.marque} ${r.modele}`.trim();
        const frais = (g.fraisCents / 100).toFixed(2).replace(".", ",");
        if (g.joursCal >= GARDE.abandonJour) {
          await sql`UPDATE reparations SET abandonnee_le = now(), maj_le = now() WHERE id = ${r.id}`;
          await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'statut', ${"Trottinette considérée comme abandonnée (plus de " + GARDE.abandonJour + " jours en gardiennage)"})`;
          await sql`INSERT INTO taches (texte, echeance, priorite, cree_par, reparation_id) VALUES (${"Trottinette abandonnée : " + r.prenom + " (" + trott + ") PC-" + String(r.id).padStart(4, "0")}, (now() AT TIME ZONE 'Europe/Paris')::date, true, 'Gardiennage', ${r.id})`;
          await notifier("abandon", { clientId: r.client_id, reparationId: r.id, sujet: "Votre trottinette est considérée comme abandonnée - TURN Shop", texte: T("msg_abandon", { "prénom": r.prenom, trottinette: trott, abandon: GARDE.abandonJour }) });
        } else if (g.jours >= GARDE.rappelJour + 7) {
          await notifier("garde_hebdo", { clientId: r.client_id, reparationId: r.id, sujet: "Votre trottinette est en gardiennage - TURN Shop", texte: T("msg_garde_hebdo", { "prénom": r.prenom, trottinette: trott, jours: g.jours, frais, prix: euros(GARDE.prixCents / 100), abandon: GARDE.abandonJour }) });
        } else if (g.jours >= GARDE.rappelJour) {
          await notifier("garde4", { clientId: r.client_id, reparationId: r.id, sujet: "Dernier jour pour récupérer votre trottinette - TURN Shop", texte: T("msg_garde_dernier", { "prénom": r.prenom, trottinette: trott, jours: g.jours, prix: euros(GARDE.prixCents / 100) }) });
        }
      }
    }
    // Anniversaire du compte : email avec l'offre révision, le jour J (une fois par an et par client).
    if (auto.anniv !== "off" && h.h >= 9 && h.h < 19) {
      const prix = (ANNIV_PRIX_CENTS / 100).toFixed(2).replace(".", ",");
      const rows = (await sql`SELECT id, prenom FROM clients WHERE email <> '' AND cree_le <= now() - interval '360 days'
        AND to_char(cree_le AT TIME ZONE 'Europe/Paris', 'MM-DD') = to_char(now() AT TIME ZONE 'Europe/Paris', 'MM-DD')
        AND NOT EXISTS (SELECT 1 FROM messages_envoyes m WHERE m.type = 'anniv' AND m.client_id = clients.id AND m.cree_le > now() - interval '300 days') LIMIT 40`) as any[];
      for (const r of rows) await notifier("anniv", { clientId: r.id, sujet: "C'est l'anniversaire de votre carte TURN Shop : une offre pour vous", texte: T("msg_anniv", { "prénom": r.prenom, prix }) });
    }
    // Bons d'achat : valables 12 mois. Emails de prévenance 6 mois, 3 mois puis 1 mois avant l'expiration (un seul envoi par étape).
    if (auto.bonexp !== "off" && h.h >= 9 && h.h < 19) {
      const bons = (await sql`SELECT b.id, b.client_id, b.montant_cents, b.rappels, c.prenom,
          to_char((b.cree_le + interval '12 months') AT TIME ZONE 'Europe/Paris', 'DD/MM/YYYY') AS expire,
          CASE WHEN b.cree_le <= now() - interval '11 months' THEN 3 WHEN b.cree_le <= now() - interval '9 months' THEN 2 WHEN b.cree_le <= now() - interval '6 months' THEN 1 ELSE 0 END AS etape
        FROM bons_achat b JOIN clients c ON c.id = b.client_id
        WHERE b.montant_cents > 0 AND b.cree_le > now() - interval '12 months' AND c.email <> '' AND b.rappels < 3 AND b.cree_le <= now() - interval '6 months' LIMIT 40`) as any[];
      for (const b of bons) {
        if (b.etape <= b.rappels) continue;
        const { restants } = await (await import("./routes/caisse")).bonsRestants(b.client_id);
        const rest = restants.find((x) => x.id === b.id)?.restantCents ?? 0;
        if (rest <= 0) { await sql`UPDATE bons_achat SET rappels = 3 WHERE id = ${b.id}`; continue; }
        b.montant_cents = rest;
        const reste = b.etape === 1 ? "6 mois" : b.etape === 2 ? "3 mois" : "1 mois";
        const r = await notifier("bonexp", { clientId: b.client_id, sujet: `Votre bon d'achat TURN Shop expire dans ${reste}`, texte: T("msg_bon", { "prénom": b.prenom, montant: (b.montant_cents / 100).toFixed(2).replace(".", ","), date: b.expire, reste }) });
        if (r === "envoye") await sql`UPDATE bons_achat SET rappels = ${b.etape} WHERE id = ${b.id}`;
      }
    }
    // Commandes clients arrivées et non récupérées : rappel à 3 jours, dernier rappel 24 h avant l'abandon (7 jours), puis une tâche pour l'équipe.
    // Rien n'est envoyé dès que la commande est remise au client (remise_le renseigné).
    const attente = (await sql`SELECT l.id, l.libelle, l.reparation_id, l.boite, extract(epoch FROM (now() - fs_gel(l.recue_le))) / 86400 AS jours, r.client_id, cl.prenom, cl.nom
      FROM commande_lignes l JOIN devis_lignes dl ON dl.id = l.devis_ligne_id AND dl.remise_client JOIN reparations r ON r.id = l.reparation_id JOIN clients cl ON cl.id = r.client_id
      WHERE l.statut = 'recue' AND l.remise_le IS NULL AND r.supprime_le IS NULL AND l.recue_le IS NOT NULL LIMIT 100`) as any[];
    for (const a of attente) {
      const j = Number(a.jours);
      if (j >= D("cmdc_garde")) {
        const texte = `Commande client non récupérée après ${D("cmdc_garde")} jours : ${a.libelle} pour ${`${a.prenom} ${a.nom}`.trim()} (PC-${String(a.reparation_id).padStart(4, "0")}${a.boite ? ", case " + a.boite : ""}) [AB${a.id}]`;
        const [dej] = await sql`SELECT id FROM taches WHERE texte LIKE ${"%[AB" + a.id + "]"}`;
        if (!dej) await sql`INSERT INTO taches (texte, priorite, cree_par) VALUES (${texte}, true, 'Automatique')`;
      } else if (h.h >= 9 && h.h < 19) {
        if (j >= D("cmdc_rappel2")) await notifier("cmdrappel6", { clientId: a.client_id, reparationId: a.reparation_id, sujet: "Dernier jour pour récupérer votre commande - TURN Shop", texte: T("msg_cmd_rappel2", { "prénom": a.prenom, articles: a.libelle }) });
        else if (j >= D("cmdc_rappel1")) await notifier("cmdrappel3", { clientId: a.client_id, reparationId: a.reparation_id, sujet: "Pensez à récupérer votre commande - TURN Shop", texte: T("msg_cmd_rappel1", { "prénom": a.prenom, articles: a.libelle, depuis: D("cmdc_rappel1"), jours: D("cmdc_garde") }) });
      }
    }
    // Commandes clients passées chez le fournisseur sans nouvelle depuis 7 jours : une tâche dans la to-do.
    const vieilles = (await sql`SELECT l.id, l.libelle, l.reparation_id, f.nom AS fournisseur, cl.prenom, cl.nom FROM commande_lignes l JOIN devis_lignes dl ON dl.id = l.devis_ligne_id AND dl.remise_client JOIN reparations r ON r.id = l.reparation_id JOIN clients cl ON cl.id = r.client_id LEFT JOIN fournisseurs f ON f.id = l.fournisseur_id WHERE l.statut = 'commandee' AND fs_gel(l.commandee_le) < now() - make_interval(days => ${D("cmdc_sans_nouvelle")}::int)`) as any[];
    for (const v of actif("cmdc") ? vieilles : []) {
      const texte = `Commande client sans nouvelle depuis ${D("cmdc_sans_nouvelle")} jours : ${v.libelle} pour ${`${v.prenom} ${v.nom}`.trim()} (PC-${String(v.reparation_id).padStart(4, "0")}${v.fournisseur ? ", " + v.fournisseur : ""}) [CC${v.id}]`;
      const [dej] = await sql`SELECT id FROM taches WHERE texte LIKE ${"%[CC" + v.id + "]"}`;
      if (!dej) await sql`INSERT INTO taches (texte, priorite, cree_par) VALUES (${texte}, true, 'Automatique')`;
    }
    if (auto.avis !== "off") {
      const dues = (await sql`SELECT a.id, a.client_id, a.magasin, a.reparation_id, c.prenom FROM avis_demandes a JOIN clients c ON c.id = a.client_id WHERE a.statut = 'programme' AND a.envoi_le <= now() ORDER BY a.envoi_le LIMIT 20`) as any[];
      for (const a of dues) {
        const { avisUrl } = await infosTicket(a.magasin ?? null);
        if (!avisUrl) continue;
        const ok = await notifier("avis", { clientId: a.client_id, reparationId: null, sujet: "Votre avis sur TURN Shop", texte: T("msg_avis", { "prénom": a.prenom, lien: avisUrl }) });
        await sql`UPDATE avis_demandes SET statut = ${ok ? "envoye" : "non_envoye"} WHERE id = ${a.id}`;
        if (ok && a.reparation_id) await sql`UPDATE reparations SET avis_statut = 'envoye', avis_envoi_le = NULL WHERE id = ${a.reparation_id}`;
      }
      const rows = (await sql`SELECT r.id, r.client_id, r.magasin, c.prenom FROM reparations r JOIN clients c ON c.id = r.client_id WHERE r.avis_statut = 'programme' AND r.avis_envoi_le <= now() AND r.supprime_le IS NULL LIMIT 20`) as any[];
      for (const r of rows) {
        const { avisUrl } = await infosTicket(r.magasin ?? null);
        if (!avisUrl) continue;
        const ok = await notifier("avis", { clientId: r.client_id, reparationId: null, sujet: "Votre avis sur TURN Shop", texte: T("msg_avis", { "prénom": r.prenom, lien: avisUrl }) });
        if (ok) await sql`UPDATE reparations SET avis_statut = 'envoye', avis_envoi_le = NULL WHERE id = ${r.id}`;
      }
    }
  } catch (e: any) {
    console.log(JSON.stringify({ event: "automatisations", message: String(e?.message ?? e).slice(0, 300) }));
  }
}
setInterval(cycle, 10 * 60 * 1000);
setTimeout(cycle, 30 * 1000);
