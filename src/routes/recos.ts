import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean } from "../util";
import { envoiEmail, brevoConfigure } from "../brevo";

// Recommandations du technicien : des « pré-badges » (modèles de message) à poser sur une réparation, avec envoi possible au client.
await sql`CREATE TABLE IF NOT EXISTS reco_modeles (id SERIAL PRIMARY KEY, badge TEXT NOT NULL, message TEXT NOT NULL, offre TEXT NOT NULL DEFAULT '', actif BOOLEAN NOT NULL DEFAULT true, ordre INT NOT NULL DEFAULT 0)`;
await sql`CREATE TABLE IF NOT EXISTS reparation_recos (id SERIAL PRIMARY KEY, reparation_id INT NOT NULL, badge TEXT NOT NULL, message TEXT NOT NULL, par TEXT, cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), envoye_le TIMESTAMPTZ)`;
await sql`CREATE INDEX IF NOT EXISTS reparation_recos_rep ON reparation_recos (reparation_id)`;
const [nb] = (await sql`SELECT count(*)::int AS n FROM reco_modeles`) as any[];
if (nb.n === 0) {
  const base: [string, string, string][] = [
    ["🛑 Plaquettes à prévoir", "nous avons constaté que vos plaquettes de frein arrivent bientôt en fin de vie.", "5 % de remise sur la main-d'œuvre si vous revenez les faire changer."],
    ["🛞 Pneu / chambre à prévoir", "nous avons constaté que votre pneu est usé et devra bientôt être remplacé.", "5 % de remise sur la main-d'œuvre si vous revenez le faire changer."],
    ["🔧 Câble ou frein à régler", "nous avons constaté que le réglage ou le câble de vos freins sera à reprendre prochainement.", "5 % de remise sur la main-d'œuvre si vous revenez."],
    ["🔋 Batterie à surveiller", "nous avons constaté que votre batterie montre des signes de faiblesse.", ""],
    ["💡 Éclairage à changer", "nous avons constaté que votre éclairage est à remplacer pour rouler en sécurité.", "5 % de remise sur la main-d'œuvre si vous revenez."],
    ["🧰 Révision à prévoir", "nous vous conseillons une révision complète de votre trottinette prochainement.", "5 % de remise sur la main-d'œuvre pour la révision."],
  ];
  let o = 0;
  for (const [b, m, f] of base) await sql`INSERT INTO reco_modeles (badge, message, offre, ordre) VALUES (${b}, ${m}, ${f}, ${o++})`;
}

app.get("/api/recos", async (c) => {
  const id = Number(c.req.query("id"));
  const modeles = (await sql`SELECT id, badge, message, offre FROM reco_modeles WHERE actif ORDER BY ordre, id`) as any[];
  const recos = (await sql`SELECT id, badge, message, par, cree_le, envoye_le FROM reparation_recos WHERE reparation_id = ${id} ORDER BY id DESC`) as any[];
  return c.json({ modeles, recos: recos.map((r) => ({ id: r.id, badge: r.badge, message: r.message, par: r.par, creeLe: r.cree_le, envoyeLe: r.envoye_le })) });
});

app.post("/api/recos/modele", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const badge = clean(b.badge, 60), message = clean(b.message, 400), offre = clean(b.offre, 200);
  if (b.supprimer && Number(b.id)) { await sql`UPDATE reco_modeles SET actif = false WHERE id = ${Number(b.id)}`; return c.json({ ok: true, message: "Badge retiré." }); }
  if (!badge || !message) throw new AppError(400, "Badge et message obligatoires.");
  await sql`INSERT INTO reco_modeles (badge, message, offre, ordre) VALUES (${badge}, ${message}, ${offre}, 100)`;
  return c.json({ ok: true, message: "Badge ajouté." });
});

app.post("/api/recos/ajouter", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [r] = (await sql`SELECT r.id, c.prenom FROM reparations r JOIN clients c ON c.id = r.client_id WHERE r.id = ${Number(b.repairId)} AND r.supprime_le IS NULL`) as any[];
  if (!r) throw new AppError(404, "Réparation introuvable.");
  const [m] = (await sql`SELECT badge, message, offre FROM reco_modeles WHERE id = ${Number(b.modeleId)}`) as any[];
  if (!m) throw new AppError(404, "Badge introuvable.");
  const prec = clean(b.precision, 300);
  const texte = `Bonjour${r.prenom ? " " + r.prenom : ""}, lors de l'intervention sur votre véhicule, ${m.message}${prec ? " Précision du technicien : " + prec + (/[.!?]$/.test(prec) ? "" : ".") : ""}${m.offre ? " " + m.offre : ""}\n\nL'équipe TURN Shop`;
  const u = c.get("user") as any;
  await sql`INSERT INTO reparation_recos (reparation_id, badge, message, par) VALUES (${r.id}, ${m.badge}, ${texte}, ${u?.prenom ?? ""})`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'note', ${"Recommandation : " + m.badge})`;
  return c.json({ ok: true, message: "Recommandation ajoutée." });
});

app.post("/api/recos/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM reparation_recos WHERE id = ${Number(b.id)}`;
  return c.json({ ok: true, message: "Recommandation retirée." });
});

app.post("/api/recos/envoyer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [x] = (await sql`SELECT rr.id, rr.badge, rr.message, rr.envoye_le, cl.email FROM reparation_recos rr JOIN reparations r ON r.id = rr.reparation_id JOIN clients cl ON cl.id = r.client_id WHERE rr.id = ${Number(b.id)}`) as any[];
  if (!x) throw new AppError(404, "Recommandation introuvable.");
  const mail = String(x.email ?? "").trim();
  if (!mail) throw new AppError(400, "Ce client n'a pas d'e-mail : copie le message et envoie-le par SMS.");
  if (!brevoConfigure()) throw new AppError(503, "L'envoi d'e-mails n'est pas branché.");
  await envoiEmail(mail, "Conseil de votre technicien TURN Shop", x.message);
  await sql`UPDATE reparation_recos SET envoye_le = now() WHERE id = ${x.id}`;
  return c.json({ ok: true, message: "Message envoyé au client par e-mail." });
});

// Historique des recommandations faites à un client (toutes réparations) : preuve que le client a été prévenu.
app.get("/api/clients/recos", async (c) => {
  const id = Number(c.req.query("id"));
  const rows = (await sql`SELECT rr.id, rr.badge, rr.message, rr.par, rr.cree_le, rr.envoye_le, r.id AS rep FROM reparation_recos rr JOIN reparations r ON r.id = rr.reparation_id WHERE r.client_id = ${id} ORDER BY rr.cree_le DESC`) as any[];
  return c.json(rows.map((x) => ({ id: x.id, badge: x.badge, message: x.message, par: x.par, creeLe: x.cree_le, envoyeLe: x.envoye_le, rep: x.rep, numero: "PC-" + String(x.rep).padStart(4, "0") })));
});
