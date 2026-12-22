import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean } from "../util";
import { brevoConfigure, envoiEmail } from "../brevo";

// Devis simples : un devis seul (numéro DV-xxxx), sans prise en charge. Rattaché à une prise en charge seulement s'il se concrétise.
await sql`CREATE TABLE IF NOT EXISTS devis_simples (id SERIAL PRIMARY KEY, client_id INT, nom TEXT NOT NULL DEFAULT '', telephone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', trottinette TEXT NOT NULL DEFAULT '', objet TEXT NOT NULL DEFAULT '', magasin TEXT NOT NULL DEFAULT 'Amiens', cree_par TEXT NOT NULL DEFAULT '', reparation_id INT, supprime_le TIMESTAMPTZ, cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), maj_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`CREATE TABLE IF NOT EXISTS devis_simples_lignes (id SERIAL PRIMARY KEY, devis_id INT NOT NULL REFERENCES devis_simples(id), type TEXT NOT NULL DEFAULT 'piece', libelle TEXT NOT NULL, quantite INT NOT NULL DEFAULT 1, prix_unitaire_cents INT NOT NULL DEFAULT 0)`;

await sql`ALTER TABLE devis_simples_lignes ADD COLUMN IF NOT EXISTS series TEXT NOT NULL DEFAULT ''`;
await sql`ALTER TABLE devis_simples_lignes ADD COLUMN IF NOT EXISTS variant_id TEXT`;
await sql`ALTER TABLE devis_simples_lignes ADD COLUMN IF NOT EXISTS sku TEXT`;
await sql`ALTER TABLE devis_simples_lignes ADD COLUMN IF NOT EXISTS barcode TEXT`;
await sql`ALTER TABLE devis_lignes ADD COLUMN IF NOT EXISTS series TEXT NOT NULL DEFAULT ''`;
// Commande client : le dossier existe en coulisses (acompte, commande fournisseur) mais n'apparaît pas comme prise en charge tant qu'on ne le demande pas.
await sql`ALTER TABLE reparations ADD COLUMN IF NOT EXISTS commande_client BOOLEAN NOT NULL DEFAULT false`;

const vue = (d: any, lignes: any[], cc = false) => ({
  id: d.id, clientId: d.client_id, nom: d.nom, telephone: d.telephone, email: d.email, trottinette: d.trottinette, objet: d.objet, magasin: d.magasin, creePar: d.cree_par,
  reparationId: d.reparation_id, commandeClient: cc, date: d.cree_le,
  lignes: lignes.map((l) => ({ type: l.type, libelle: l.libelle, quantite: l.quantite, prixCents: l.prix_unitaire_cents, series: l.series ?? "", variantId: l.variant_id ?? "", sku: l.sku ?? "", barcode: l.barcode ?? "" })),
  totalCents: lignes.reduce((t, l) => t + l.quantite * l.prix_unitaire_cents, 0),
});

app.get("/api/devis-simples", async (c) => {
  const rows = (await sql`SELECT * FROM devis_simples WHERE supprime_le IS NULL ORDER BY id DESC LIMIT 100`) as any[];
  const ids = rows.map((r) => r.id);
  const ls = ids.length ? ((await sql`SELECT * FROM devis_simples_lignes WHERE devis_id = ANY(${ids}) ORDER BY id`) as any[]) : [];
  const rids = rows.map((r) => r.reparation_id).filter(Boolean);
  const cc = new Set(rids.length ? ((await sql`SELECT id FROM reparations WHERE id = ANY(${rids}) AND commande_client = true`) as any[]).map((r) => r.id) : []);
  return c.json({ devis: rows.map((r) => vue(r, ls.filter((l) => l.devis_id === r.id), cc.has(r.reparation_id))) });
});

app.post("/api/devis-simples", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const u = c.get("user") as any;
  const lignes = (Array.isArray(b.lignes) ? b.lignes : []).slice(0, 60).map((l: any) => ({
    type: l.type === "main_oeuvre" ? "main_oeuvre" : "piece", libelle: clean(l.libelle, 200),
    quantite: Math.max(1, Math.min(999, Math.round(Number(l.quantite) || 1))),
    prix: Math.max(0, Math.round((Number(String(l.prix ?? "0").replace(",", ".")) || 0) * 100)),
    series: clean(String(l.series ?? ""), 300), variantId: clean(l.variantId, 80) || null, sku: clean(l.sku, 80) || null, barcode: clean(l.barcode, 40) || null,
  })).filter((l: any) => l.libelle);
  if (!lignes.length) throw new AppError(400, "Ajoute au moins une ligne au devis.");
  const nom = clean(b.nom, 120);
  // Soit un devis anonyme (rien de renseigne), soit rattache a une fiche client complete (existante ou creee ici).
  let cid = Number(b.clientId) || 0;
  if (!cid) {
    const tel = clean(b.telephone, 40), mail = clean(b.email, 120);
    const chiffres = tel.replace(/\D/g, "");
    if (nom || chiffres || mail) {
      if (!nom || (!chiffres && !mail)) throw new AppError(400, "Soit tu laisses le client vide (devis sans nom), soit tu choisis un client existant, soit tu renseignes son nom ET son téléphone ou son email pour créer sa fiche.");
      const [ex] = (await sql`SELECT id FROM clients WHERE (${chiffres} <> '' AND regexp_replace(telephone, '\\D', '', 'g') = ${chiffres}) OR (${mail} <> '' AND lower(email) = lower(${mail})) ORDER BY id LIMIT 1`) as any[];
      if (ex) cid = ex.id;
      else {
        const mots = nom.split(" ").filter(Boolean);
        const prenom = mots.length > 1 ? mots[0] : "";
        const nomF = mots.length > 1 ? mots.slice(1).join(" ") : nom;
        [{ id: cid }] = (await sql`INSERT INTO clients (prenom, nom, telephone, email) VALUES (${prenom}, ${nomF}, ${tel}, ${mail}) RETURNING id`) as any[];
      }
    }
  }
  let id = Number(b.id) || 0;
  if (id) {
    const [d] = (await sql`SELECT * FROM devis_simples WHERE id = ${id} AND supprime_le IS NULL`) as any[];
    if (!d) throw new AppError(404, "Devis introuvable.");
    if (d.reparation_id) throw new AppError(400, "Ce devis est déjà rattaché à une prise en charge : modifie-le depuis la fiche.");
    await sql`UPDATE devis_simples SET client_id = ${cid || null}, nom = ${nom}, telephone = ${clean(b.telephone, 40)}, email = ${clean(b.email, 120)}, trottinette = ${clean(b.trottinette, 120)}, objet = ${clean(b.objet, 300)}, maj_le = now() WHERE id = ${id}`;
    await sql`DELETE FROM devis_simples_lignes WHERE devis_id = ${id}`;
  } else {
    [{ id }] = (await sql`INSERT INTO devis_simples (client_id, nom, telephone, email, trottinette, objet, magasin, cree_par) VALUES (${cid || null}, ${nom}, ${clean(b.telephone, 40)}, ${clean(b.email, 120)}, ${clean(b.trottinette, 120)}, ${clean(b.objet, 300)}, ${u?.magasin === "Rouen" ? "Rouen" : "Amiens"}, ${u?.prenom ?? ""}) RETURNING id`) as any[];
  }
  for (const l of lignes) await sql`INSERT INTO devis_simples_lignes (devis_id, type, libelle, quantite, prix_unitaire_cents, series, variant_id, sku, barcode) VALUES (${id}, ${l.type}, ${l.libelle}, ${l.quantite}, ${l.prix}, ${l.series}, ${l.variantId}, ${l.sku}, ${l.barcode})`;
  return c.json({ id, message: "Devis enregistré." });
});

app.post("/api/devis-simples/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await sql`UPDATE devis_simples SET supprime_le = now() WHERE id = ${Number(b.id)} AND reparation_id IS NULL`;
  return c.json({ message: "Devis supprimé." });
});

// Le devis se concrétise : création de la prise en charge (client et trottinette si besoin) et copie des lignes.
// N° de série saisis ligne par ligne (dans l'ordre des lignes du devis), y compris quand le devis est rattaché.
app.post("/api/devis-simples/series", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [d] = (await sql`SELECT reparation_id FROM devis_simples WHERE id = ${id} AND supprime_le IS NULL`) as any[];
  if (!d) throw new AppError(404, "Devis introuvable.");
  const series: string[] = (Array.isArray(b.series) ? b.series : []).map((x: any) => clean(String(x ?? ""), 300));
  const ls = (await sql`SELECT id FROM devis_simples_lignes WHERE devis_id = ${id} ORDER BY id`) as any[];
  const lr = d.reparation_id ? ((await sql`SELECT id FROM devis_lignes WHERE reparation_id = ${d.reparation_id} ORDER BY id`) as any[]) : [];
  for (let i = 0; i < ls.length; i++) {
    const sr = series[i] ?? "";
    await sql`UPDATE devis_simples_lignes SET series = ${sr} WHERE id = ${ls[i].id}`;
    if (lr[i]) await sql`UPDATE devis_lignes SET series = ${sr} WHERE id = ${lr[i].id}`;
  }
  return c.json({ message: "Numéros de série enregistrés." });
});

// Compte client : tous les devis créés pour lui (devis simples + devis envoyés pour ses prises en charge).
app.get("/api/clients/devis", async (c) => {
  const id = Number(c.req.query("id"));
  if (!(id > 0)) return c.json({ devis: [] });
  const simples = (await sql`SELECT d.id, d.objet, d.trottinette, d.reparation_id, d.cree_le, (SELECT commande_client FROM reparations WHERE id = d.reparation_id) AS cc, COALESCE((SELECT sum(quantite * prix_unitaire_cents) FROM devis_simples_lignes WHERE devis_id = d.id), 0)::int AS total
    FROM devis_simples d WHERE d.client_id = ${id} AND d.supprime_le IS NULL ORDER BY d.id DESC LIMIT 100`) as any[];
  const envois = (await sql`SELECT e.id, e.reparation_id, e.total_cents, e.statut, e.envoye_le AS cree_le, r.panne FROM devis_envois e JOIN reparations r ON r.id = e.reparation_id WHERE r.client_id = ${id} AND r.supprime_le IS NULL ORDER BY e.id DESC LIMIT 100`) as any[];
  const pc = (n: number) => "PC-" + String(n).padStart(4, "0");
  return c.json({ devis: [
    ...simples.map((d) => ({ type: "simple", id: d.id, numero: "DV-" + String(d.id).padStart(4, "0"), objet: d.objet || d.trottinette || "", totalCents: d.total, date: d.cree_le, reparationId: d.reparation_id ?? null, etat: d.cc ? "commande client (" + pc(d.reparation_id) + ")" : d.reparation_id ? "rattaché à " + pc(d.reparation_id) : "à transformer" })),
    ...envois.map((e) => ({ type: "pec", id: e.id, numero: "Devis " + pc(e.reparation_id), objet: e.panne ?? "", totalCents: e.total_cents, date: e.cree_le, reparationId: e.reparation_id, etat: e.statut === "accepte" ? "✅ accepté par le client" : e.statut === "refuse" ? "refusé par le client" : "envoyé, en attente" })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) });
});

app.post("/api/devis-simples/commande-client", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await sql`UPDATE reparations SET commande_client = ${b.valeur !== false} WHERE id = ${Number(b.repairId)}`;
  return c.json({ ok: true });
});

// Le client revient avec son devis : la prise en charge est créée par le formulaire habituel, puis le devis y est relié.
app.post("/api/devis-simples/lier", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [d] = (await sql`SELECT id, reparation_id FROM devis_simples WHERE id = ${Number(b.id)} AND supprime_le IS NULL`) as any[];
  if (!d) throw new AppError(404, "Devis introuvable.");
  const [r] = (await sql`SELECT id, client_id FROM reparations WHERE id = ${Number(b.reparationId)} AND supprime_le IS NULL`) as any[];
  if (!r) throw new AppError(404, "Prise en charge introuvable.");
  if (d.reparation_id && d.reparation_id !== r.id) throw new AppError(409, "Ce devis est déjà relié à une autre prise en charge.");
  await sql`UPDATE devis_simples SET reparation_id = ${r.id}, client_id = COALESCE(client_id, ${r.client_id}), maj_le = now() WHERE id = ${d.id}`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'note', ${"Prise en charge créée à partir du devis DV-" + String(d.id).padStart(4, "0")})`;
  return c.json({ ok: true });
});

app.post("/api/devis-simples/rattacher", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [d] = (await sql`SELECT * FROM devis_simples WHERE id = ${Number(b.id)} AND supprime_le IS NULL`) as any[];
  if (!d) throw new AppError(404, "Devis introuvable.");
  if (d.reparation_id) return c.json({ reparationId: d.reparation_id, message: "Déjà rattaché." });
  if (!d.client_id && !d.nom) throw new AppError(400, "Ce devis est sans nom : renseigne le client (existant ou nouveau avec téléphone/email) avant de créer une prise en charge.");
  let clientId = d.client_id;
  if (!clientId) {
    const parts = d.nom.trim().split(/\s+/);
    const nom = parts.length > 1 ? parts.slice(1).join(" ") : parts[0];
    const prenom = parts.length > 1 ? parts[0] : "";
    [{ id: clientId }] = (await sql`INSERT INTO clients (prenom, nom, telephone, email) VALUES (${prenom}, ${nom}, ${d.telephone}, ${d.email}) RETURNING id`) as any[];
  }
  const mots = (d.trottinette || "Trottinette à préciser").trim().split(/\s+/);
  const marque = mots[0], modele = mots.slice(1).join(" ") || "à préciser";
  const [t] = (await sql`INSERT INTO trottinettes (client_id, marque, modele, serie) VALUES (${clientId}, ${marque}, ${modele}, ${"NC-" + Date.now()}) RETURNING id`) as any[];
  const [r] = (await sql`INSERT INTO reparations (client_id, trottinette_id, panne, date_depot, en_magasin, magasin) VALUES (${clientId}, ${t.id}, ${"Devis DV-" + String(d.id).padStart(4, "0") + (d.objet ? " : " + d.objet : "")}, CURRENT_DATE, false, ${d.magasin}) RETURNING id`) as any[];
  const ls = (await sql`SELECT * FROM devis_simples_lignes WHERE devis_id = ${d.id} ORDER BY id`) as any[];
  for (const l of ls) await sql`INSERT INTO devis_lignes (reparation_id, type, libelle, quantite, prix_unitaire_cents, shopify_variant_id, sku, barcode, series) VALUES (${r.id}, ${l.type}, ${l.libelle}, ${l.quantite}, ${l.prix_unitaire_cents}, ${l.variant_id ?? null}, ${l.sku ?? null}, ${l.barcode ?? null}, ${l.series ?? ""})`;
  await sql`INSERT INTO journal (reparation_id, type, texte) VALUES (${r.id}, 'statut', ${"Prise en charge créée à partir du devis DV-" + String(d.id).padStart(4, "0") + ", trottinette pas encore en magasin"})`;
  await sql`UPDATE devis_simples SET reparation_id = ${r.id}, client_id = ${clientId}, maj_le = now() WHERE id = ${d.id}`;
  return c.json({ reparationId: r.id, message: "Prise en charge créée avec les lignes du devis." });
});

// Envoi du devis simple par e-mail (lignes + total, sans lien de validation en ligne).
app.post("/api/devis-simples/envoyer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id) || 0;
  const [d] = (await sql`SELECT * FROM devis_simples WHERE id = ${id} AND supprime_le IS NULL`) as any[];
  if (!d) throw new AppError(404, "Enregistre d'abord le devis.");
  const mail = clean(b.email, 120) || String(d.email ?? "").trim();
  if (!mail || !mail.includes("@")) throw new AppError(400, "Renseigne l'e-mail du client (champ Email du devis).");
  if (!brevoConfigure()) throw new AppError(400, "Envoi d'e-mails pas encore configuré (clé Brevo à mettre dans Railway). Imprime le devis en attendant.");
  const ls = (await sql`SELECT * FROM devis_simples_lignes WHERE devis_id = ${id} ORDER BY id`) as any[];
  const eur = (n: number) => (n / 100).toFixed(2).replace(".", ",") + " €";
  const total = ls.reduce((t, l) => t + l.quantite * l.prix_unitaire_cents, 0);
  const prenom = String(d.nom ?? "").split(" ").filter(Boolean)[0] ?? "";
  const num = "DV-" + String(id).padStart(4, "0");
  const detail = ls.map((l) => `- ${l.quantite} × ${l.libelle} : ${eur(l.quantite * l.prix_unitaire_cents)}`).join("\n");
  const texte = `Bonjour${prenom ? " " + prenom : ""},\n\nVoici votre devis TURN Shop ${num}${d.trottinette ? " pour votre " + d.trottinette : ""}${d.objet ? " (" + d.objet + ")" : ""} :\n\n${detail}\n\nTotal TTC : ${eur(total)}\n\nPour l'accepter, répondez simplement à ce message ou passez nous voir en boutique.\n\nL'équipe TURN Shop`;
  try { await envoiEmail(mail, `Votre devis TURN Shop ${num}`, texte); }
  catch (e: any) { throw new AppError(502, "E-mail non parti : " + String(e?.message ?? e).slice(0, 150)); }
  if (!d.email) await sql`UPDATE devis_simples SET email = ${mail} WHERE id = ${id}`;
  return c.json({ message: "Devis envoyé à " + mail + "." });
});
