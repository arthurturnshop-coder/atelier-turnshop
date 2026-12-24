import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean, exigeAdmin } from "../util";
import { brevoConfigure, envoiEmail, envoiSms, numeroSms } from "../brevo";
import { chargerVacances, enVacances, periodeActive, periodes } from "../vacances";

const DEFAUT = "Bonjour [prénom], TURN Shop est fermé pour les vacances. Nous revenons le [reprise]. Les dossiers en cours reprennent à notre retour. Bonnes fêtes ! L'équipe TURN Shop";
const dateLongue = (ms: number) => new Date(ms).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" });
const jourIso = (ms: number) => new Date(ms).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

// « encours » : une prise en charge pas encore récupérée, ou une commande pas encore remise. « tous » : toute la base.
async function destinataires(cible: string) {
  if (cible === "tous") return (await sql`SELECT id, prenom, email, telephone FROM clients ORDER BY id`) as any[];
  return (await sql`SELECT c.id, c.prenom, c.email, c.telephone FROM clients c WHERE
    EXISTS (SELECT 1 FROM reparations r WHERE r.client_id = c.id AND r.supprime_le IS NULL AND r.statut <> 'récupéré' AND r.abandonnee_le IS NULL)
    OR EXISTS (SELECT 1 FROM commande_lignes l JOIN reparations r ON r.id = l.reparation_id WHERE r.client_id = c.id AND r.supprime_le IS NULL AND l.remise_le IS NULL AND r.statut <> 'récupéré')
    ORDER BY c.id`) as any[];
}

// Un envoi par adresse ou numéro (les fiches en double ne reçoivent pas deux fois).
function adresses(liste: any[], canal: "email" | "sms") {
  const vus = new Map<string, any>();
  for (const c of liste) {
    const a = canal === "email" ? String(c.email ?? "").trim().toLowerCase() : numeroSms(c.telephone);
    if (canal === "email" ? !/^\S+@\S+\.\S+$/.test(a) : !a) continue;
    if (!vus.has(a)) vus.set(a, c);
  }
  return [...vus.entries()].map(([a, c]) => ({ a, c }));
}

let ENVOI = { encours: false, fait: 0, total: 0, erreurs: 0 };

app.get("/api/vacances", async (c) => {
  const p = periodeActive();
  const out: any = {
    periodes: periodes().map((x) => ({ d: x.d, f: x.f })),
    actif: enVacances(),
    periode: p ? { debut: jourIso(p.d), reprise: jourIso(p.f), repriseTxt: dateLongue(p.f), message: p.message } : null,
    defaut: DEFAUT,
    envoi: ENVOI,
  };
  if (c.req.query("detail") === "1") {
    exigeAdmin(c);
    out.compte = {};
    for (const cible of ["encours", "tous"]) {
      const l = await destinataires(cible);
      out.compte[cible] = { email: adresses(l, "email").length, sms: adresses(l, "sms").length };
    }
    out.dejaEnvoyes = p ? Number(((await sql`SELECT count(*) AS n FROM messages_envoyes WHERE type = ${"vacances-" + p.id} AND statut = 'envoye'`) as any[])[0].n) : 0;
  }
  return c.json(out);
});

app.post("/api/vacances/activer", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const re = /^\d{4}-\d{2}-\d{2}$/;
  const debut = String(b.debut ?? ""), reprise = String(b.reprise ?? "");
  if (!re.test(debut) || !re.test(reprise) || reprise <= debut) throw new AppError(400, "Dates invalides : le retour doit être après le début.");
  if (reprise <= jourIso(Date.now())) throw new AppError(400, "La date de retour est déjà passée.");
  const message = clean(b.message, 600) || DEFAUT;
  const par = String((c.get("user") as any)?.prenom ?? "");
  const p = periodeActive();
  if (p) await sql`UPDATE vacances SET debut = (${debut}::date::timestamp AT TIME ZONE 'Europe/Paris'), fin = (${reprise}::date::timestamp AT TIME ZONE 'Europe/Paris'), message = ${message}, par = ${par} WHERE id = ${p.id}`;
  else await sql`INSERT INTO vacances (debut, fin, message, par) VALUES ((${debut}::date::timestamp AT TIME ZONE 'Europe/Paris'), (${reprise}::date::timestamp AT TIME ZONE 'Europe/Paris'), ${message}, ${par})`;
  await chargerVacances();
  return c.json({ message: "Mode vacances enregistré : délais gelés. Aucun message n'a encore été envoyé." });
});

app.post("/api/vacances/terminer", async (c) => {
  exigeAdmin(c);
  const p = periodeActive();
  if (!p) throw new AppError(400, "Aucun mode vacances en cours.");
  if (p.d > Date.now()) await sql`DELETE FROM vacances WHERE id = ${p.id}`;
  else await sql`UPDATE vacances SET fin = now() WHERE id = ${p.id}`;
  await chargerVacances();
  return c.json({ message: "Mode vacances terminé : les délais repartent." });
});

app.post("/api/vacances/envoyer", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const p = periodeActive();
  if (!p) throw new AppError(400, "Active d'abord le mode vacances.");
  if (!brevoConfigure()) throw new AppError(400, "Brevo n'est pas configuré : aucun envoi possible.");
  if (ENVOI.encours) throw new AppError(400, "Un envoi est déjà en cours.");
  const cible = b.cible === "tous" ? "tous" : "encours";
  const canaux: ("email" | "sms")[] = b.canal === "both" ? ["email", "sms"] : b.canal === "sms" ? ["sms"] : ["email"];
  ENVOI = { encours: true, fait: 0, total: 0, erreurs: 0 };
  try {
    const type = "vacances-" + p.id;
    const deja = new Set(((await sql`SELECT canal, destinataire FROM messages_envoyes WHERE type = ${type} AND statut = 'envoye'`) as any[]).map((x) => x.canal + ":" + x.destinataire));
    const liste = await destinataires(cible);
    const file = canaux.flatMap((canal) => adresses(liste, canal).filter((x) => !deja.has(canal + ":" + x.a)).map((x) => ({ ...x, canal })));
    ENVOI.total = file.length;
    void (async () => {
      for (const x of file) {
        const texte = p.message.replaceAll("[prénom]", String(x.c.prenom ?? "").trim()).replaceAll("[reprise]", dateLongue(p.f)).replace(/ ,/g, ",");
        let statut = "envoye", erreur = "";
        try {
          if (x.canal === "email") await envoiEmail(x.a, "TURN Shop : fermeture pour les vacances", texte);
          else await envoiSms(x.a, texte);
        } catch (e: any) { statut = "erreur"; erreur = String(e?.message ?? e).slice(0, 200); ENVOI.erreurs++; }
        try { await sql`INSERT INTO messages_envoyes (type, canal, client_id, destinataire, statut, erreur) VALUES (${type}, ${x.canal}, ${x.c.id}, ${x.a}, ${statut}, ${erreur})`; } catch (e) { console.error("vacances journal", e); }
        ENVOI.fait++;
        await Bun.sleep(150);
      }
      ENVOI.encours = false;
    })();
  } catch (e) { ENVOI.encours = false; throw e; }
  return c.json({ message: ENVOI.total ? `Envoi lancé : ${ENVOI.total} message(s).` : "Tout le monde l'a déjà reçu." });
});
