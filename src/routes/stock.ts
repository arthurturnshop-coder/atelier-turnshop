import { app } from "../app";
import { sql } from "../db";
// Doit passer après la protection /api/* (voir auth.ts).
import "./auth";
import { AppError, clean, exigeResponsable } from "../util";
import { oublierJetonShopify, shopifyRead, shopifyMutate } from "../shopify";

// Stock maison : pièces et produits qui ne sont pas (ou pas encore) dans le catalogue Shopify.
await sql`CREATE TABLE IF NOT EXISTS stock_produits (id SERIAL PRIMARY KEY, code TEXT NOT NULL UNIQUE, nom TEXT NOT NULL, prix_cents INT NOT NULL DEFAULT 0, achat_ht_cents INT, qte INT NOT NULL DEFAULT 0, emplacement TEXT NOT NULL DEFAULT '', archive_le TIMESTAMPTZ, cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), maj_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`ALTER TABLE stock_produits ADD COLUMN IF NOT EXISTS magasin TEXT NOT NULL DEFAULT 'Amiens'`;
await sql`ALTER TABLE stock_produits ADD COLUMN IF NOT EXISTS stock_min INT NOT NULL DEFAULT 0`;
await sql`ALTER TABLE stock_produits DROP CONSTRAINT IF EXISTS stock_produits_code_key`;
await sql`ALTER TABLE stock_produits ADD COLUMN IF NOT EXISTS destock_le TIMESTAMPTZ`;
await sql`ALTER TABLE stock_produits ADD COLUMN IF NOT EXISTS prix_avant_destock_cents INT`;
await sql`ALTER TABLE stock_produits ADD COLUMN IF NOT EXISTS destock_variant TEXT`;
await sql`ALTER TABLE stock_produits ADD COLUMN IF NOT EXISTS destock_prix_shopify TEXT`;
await sql`ALTER TABLE vente_lignes ADD COLUMN IF NOT EXISTS barcode TEXT`;
await sql`CREATE INDEX IF NOT EXISTS vente_lignes_barcode ON vente_lignes (barcode)`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS stock_code_mag ON stock_produits (code, magasin)`;
await sql`CREATE TABLE IF NOT EXISTS stock_mouvements (id SERIAL PRIMARY KEY, produit_id INT NOT NULL REFERENCES stock_produits(id), delta INT NOT NULL, motif TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;

// Plusieurs codes-barres (EAN de grossistes différents) pour un même produit : un seul stock total.
await sql`CREATE TABLE IF NOT EXISTS stock_codes (id SERIAL PRIMARY KEY, produit_id INT NOT NULL REFERENCES stock_produits(id), code TEXT NOT NULL, fournisseur TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE (produit_id, code))`;
await sql`CREATE INDEX IF NOT EXISTS stock_codes_code ON stock_codes (code)`;
// Dénomination libre d'un code (ex : « Fournisseur A - CST 8,5x2 »), affichée dans les alertes de commande.
await sql`ALTER TABLE stock_codes ADD COLUMN IF NOT EXISTS denomination TEXT NOT NULL DEFAULT ''`;

const cents = (x: any): number | null => {
  const s = String(x ?? "").replace(",", ".").replace(/[^0-9.]/g, "");
  if (!s) return null;
  const n = Math.round(Number(s) * 100);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
// Plusieurs emplacements possibles pour une même référence : « A11, B21 » devient « A11/B21 ».
const emp = (x: any) => [...new Set(clean(x, 80).toUpperCase().split(/[,;\/]+/).map((t) => t.replace(/\s+/g, "")).filter(Boolean))].join("/");
const segs = (l: any) => String(l ?? "").toUpperCase().split("/").filter(Boolean);
const dansLieu = (l: any, q: string) => segs(l).some((x) => x.startsWith(q));
const codeNet = (x: any) => clean(x, 60).replace(/\s+/g, "");

// Stock par boutique : celle demandée, sinon celle du profil connecté, sinon Amiens.
const mag = (c: any, b: any = {}) => { const m = clean(b.magasin ?? c.req.query("magasin"), 20); return m === "Rouen" || m === "Amiens" ? m : c.get("user")?.magasin === "Rouen" ? "Rouen" : "Amiens"; };

// Produit du catalogue Shopify à partir d'un code-barres / SKU (nom, prix TTC, prix d'achat HT si Shopify le donne).
async function shopifyParCode(code: string) {
  try {
    const t = code.replace(/["\\]/g, "");
    let d: any;
    try { d = await shopifyRead(`query($q: String!) { products(first: 3, query: $q) { nodes { title variants(first: 50) { nodes { title sku barcode price inventoryItem { unitCost { amount } } } } } } }`, { q: `barcode:${t} OR sku:${t}` }); }
    catch { d = await shopifyRead(`query($q: String!) { products(first: 3, query: $q) { nodes { title variants(first: 50) { nodes { title sku barcode price } } } } }`, { q: `barcode:${t} OR sku:${t}` }); }
    for (const p of d?.products?.nodes ?? []) {
      const v = (p.variants?.nodes ?? []).find((x: any) => (x.barcode ?? "").toLowerCase() === code.toLowerCase() || (x.sku ?? "").toLowerCase() === code.toLowerCase());
      if (v) {
        const vt = v.title && v.title !== "Default Title" ? ` - ${v.title}` : "";
        const cost = v.inventoryItem?.unitCost?.amount;
        return { nom: `${p.title}${vt}`.slice(0, 200), prixCents: Math.round(Number(v.price ?? 0) * 100), achatHtCents: cost != null ? Math.round(Number(cost) * 100) : null };
      }
    }
  } catch { /* Shopify indisponible */ }
  return null;
}

// EAN-13 : 12 chiffres + clé de contrôle. Les codes générés par l'atelier commencent par 200 (plage réservée à l'usage interne).
const cleEan = (d12: string) => { let t = 0; for (let i = 0; i < 12; i++) t += Number(d12[i]) * (i % 2 ? 3 : 1); return String((10 - (t % 10)) % 10); };
export const eanValide = (c: string) => /^\d{13}$/.test(c) && cleEan(c.slice(0, 12)) === c[12];
const eanInterne = (id: number) => { const d = "200" + String(id).padStart(9, "0"); return d + cleEan(d); };

// Le produit d'un code scanné : son code principal ou l'un de ses codes supplémentaires.
export async function produitParCode(code: string, magasin: string): Promise<any | undefined> {
  if (!code) return undefined;
  const [p] = (await sql`SELECT * FROM stock_produits WHERE magasin = ${magasin} AND (code = ${code} OR id IN (SELECT produit_id FROM stock_codes WHERE code = ${code})) ORDER BY (code = ${code}) DESC, archive_le NULLS FIRST LIMIT 1`) as any[];
  return p;
}

// Code principal + codes supplémentaires d'un produit : toutes les références sous lesquelles on peut l'acheter.
async function codesDuProduit(p: any): Promise<string[]> {
  const cs = (await sql`SELECT code FROM stock_codes WHERE produit_id = ${p.id}`) as any[];
  return [p.code, ...cs.map((x) => x.code)];
}

// Avertissements « référence sœur » : la même pièce est-elle déjà au panier ou commandée chez un AUTRE fournisseur ?
// Un message par appel, avec les quantités par fournisseur et le stock actuel de la boutique.
export async function alertesSoeurs(o: { ref: string | null | undefined; fournisseurId: number; magasin: string }): Promise<string[]> {
  const ref = codeNet(o.ref);
  if (!ref) return [];
  const p = await produitParCode(ref, o.magasin);
  const codes = p ? await codesDuProduit(p) : [ref];
  const lignes = (await sql`SELECT l.quantite, l.statut, l.reparation_id, l.libelle, l.sku, l.barcode, f.nom AS fournisseur
    FROM commande_lignes l JOIN fournisseurs f ON f.id = l.fournisseur_id
    WHERE l.statut IN ('panier','commandee') AND l.fournisseur_id <> ${o.fournisseurId} AND (l.barcode = ANY(${codes}) OR l.sku = ANY(${codes}))
      AND (${o.magasin}::text IS NULL OR COALESCE((SELECT rm.magasin FROM reparations rm WHERE rm.id = l.reparation_id), l.magasin) IS NULL OR COALESCE((SELECT rm.magasin FROM reparations rm WHERE rm.id = l.reparation_id), l.magasin) = ${o.magasin})
    ORDER BY f.nom, l.id`) as any[];
  if (!lignes.length) return [];
  const noms = p ? ((await sql`SELECT code, denomination FROM stock_codes WHERE produit_id = ${p.id} AND denomination <> ''`) as any[]) : [];
  const parF = new Map<string, string[]>();
  for (const l of lignes) {
    const nom = noms.find((x) => x.code === l.barcode || x.code === l.sku)?.denomination || l.libelle;
    const detail = `${l.quantite} × « ${nom} » (${l.statut === "commandee" ? "déjà commandé" : "dans le panier"}${l.reparation_id ? ", pour un client" : ""})`;
    parF.set(l.fournisseur, [...(parF.get(l.fournisseur) ?? []), detail]);
  }
  const txt = [...parF.entries()].map(([f, d]) => `chez ${f} : ${d.join(", ")}`).join(" ; ");
  return [`Attention, même pièce (référence sœur) ${txt}.${p ? ` Stock actuel ${o.magasin} : ${p.qte}.` : ""}`];
}
const vue = (p: any, codes: any[] = []) => ({ destock: !!p.destock_le, prixAvantCents: p.prix_avant_destock_cents ?? null, id: p.id, code: p.code, nom: p.nom, prixCents: p.prix_cents, achatHtCents: p.achat_ht_cents, qte: p.qte, min: p.stock_min, emplacement: p.emplacement, archive: !!p.archive_le, codes });

// Création / entrée en stock : un seul geste. Code vide = code interne généré (TS-000123).
// Si le code existe déjà (même archivé), on ajoute la quantité et on met à jour les infos renseignées.
const nomCode = (n: any) => /^[0-9A-Za-z._/-]+$/.test(String(n ?? "").trim());
export async function entreeStock(b: { min?: any; code?: any; nom?: any; prix?: any; achat?: any; qte?: any; emplacement?: any }, motif = "Entrée en stock", magasin = "Amiens") {
  let nom = clean(b.nom, 200);
  const code = codeNet(b.code);
  // Nom vide ou qui n'est qu'un code : on le prend dans le catalogue Shopify s'il y est.
  if (code && (!nom || nomCode(nom))) { const sh = await shopifyParCode(code); if (sh?.nom) nom = sh.nom; }
  const qte = Math.max(1, Math.min(9999, Math.round(Number(b.qte) || 1)));
  const prix = cents(b.prix), achat = cents(b.achat), lieu = emp(b.emplacement);
  const min = b.min === undefined || String(b.min).trim() === "" ? null : Math.max(0, Math.min(9999, Math.round(Number(b.min) || 0)));
  let p: any;
  if (code) p = await produitParCode(code, magasin);
  if (p) {
    if (nomCode(nom) && !nomCode(p.nom)) nom = "";
    [p] = (await sql`UPDATE stock_produits SET qte = qte + ${qte}, archive_le = NULL, nom = ${nom || p.nom}, prix_cents = ${prix ?? p.prix_cents}, achat_ht_cents = ${achat ?? p.achat_ht_cents}, emplacement = ${lieu || p.emplacement}, stock_min = ${min ?? p.stock_min}, maj_le = now() WHERE id = ${p.id} RETURNING *`) as any[];
  } else {
    if (!nom) throw new AppError(400, "Indique le nom du produit.");
    [p] = (await sql`INSERT INTO stock_produits (code, nom, prix_cents, achat_ht_cents, qte, emplacement, magasin, stock_min) VALUES (${code || "tmp" + Date.now() + Math.random()}, ${nom}, ${prix ?? 0}, ${achat}, ${qte}, ${lieu}, ${magasin}, ${min ?? 0}) RETURNING *`) as any[];
    if (!code) [p] = (await sql`UPDATE stock_produits SET code = ${eanInterne(p.id)} WHERE id = ${p.id} RETURNING *`) as any[];
  }
  await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${p.id}, ${qte}, ${motif})`;
  return p;
}

// Chaque boutique peut VOIR le stock de l'autre, mais ne modifie que le sien (admins : les deux).
const ECRITURES = ["/api/stock/sortie", "/api/stock/rapide", "/api/stock/maj", "/api/stock/archiver", "/api/stock/inventaire", "/api/stock/code-ajouter", "/api/stock/code-retirer", "/api/stock/fusionner", "/api/stock/reappro/ajouter", "/api/stock/minimum-nouvelle", "/api/stock/destocker", "/api/stock/destock-annuler"];
app.use("/api/stock/*", async (c, next) => {
  if (c.req.method !== "POST" || !ECRITURES.includes(c.req.path)) return next();
  const u = c.get("user") as any;
  if (!u || u.secours || u.role === "admin" || u.tous) return next();
  const b = await c.req.json().catch(() => ({}));
  if (c.req.path === "/api/stock/inventaire" && !b.appliquer) return next();
  let cible: string | null = null;
  if (b.id !== undefined && b.id !== null) cible = ((await sql`SELECT magasin FROM stock_produits WHERE id = ${Number(b.id)}`) as any[])[0]?.magasin ?? null;
  else cible = mag(c, b);
  if (cible && u.magasin && cible !== u.magasin) throw new AppError(403, `Le stock de ${cible} est en lecture seule : tu ne peux modifier que le stock de ${u.magasin}.`);
  return next();
});

app.get("/api/stock", async (c) => {
  const q = clean(c.req.query("q"), 60).toLowerCase();
  const m = mag(c);
  const rows = (await sql`SELECT * FROM stock_produits WHERE archive_le IS NULL AND magasin = ${m} ORDER BY emplacement, nom LIMIT 1000`) as any[];
  const tous = (await sql`SELECT produit_id, code FROM stock_codes WHERE produit_id = ANY(${rows.map((p) => p.id).concat([0])})`) as any[];
  const alias = new Map<number, string[]>();
  for (const x of tous) alias.set(x.produit_id, [...(alias.get(x.produit_id) ?? []), x.code]);
  const qLieu = q.replace(/\s+/g, "").toUpperCase();
  const estLieu = /^[A-Z]{1,2}\d{0,3}$/.test(qLieu) && rows.some((p) => dansLieu(p.emplacement, qLieu));
  const f = estLieu ? rows.filter((p) => dansLieu(p.emplacement, qLieu)).slice(0, 300) : rows.filter((p) => !q || `${p.nom} ${p.code} ${p.emplacement} ${(alias.get(p.id) ?? []).join(" ")}`.toLowerCase().includes(q)).slice(0, 300);
  const lieux = [...new Set(rows.flatMap((p) => segs(p.emplacement)))].sort();
  const valeur = rows.reduce((t, p) => t + (p.achat_ht_cents ?? 0) * p.qte, 0);
  const ac = f.length ? ((await sql`SELECT produit_id, code, fournisseur, denomination FROM stock_codes WHERE produit_id = ANY(${f.map((p) => p.id)}) ORDER BY id`) as any[]) : [];
  const occ = (await sql`SELECT id, nom, etat, prix_cents, achat_ht_cents, qte, emplacement FROM pieces_occasion WHERE statut = 'en_stock' AND magasin = ${m} ORDER BY emplacement, nom LIMIT 300`) as any[];
  const occasions = occ.filter((o) => !q || `${o.nom} ${o.emplacement} OC-${o.id}`.toLowerCase().includes(q)).map((o) => ({ id: o.id, numero: "OC-" + String(o.id).padStart(4, "0"), nom: o.nom, etat: o.etat, prixCents: o.prix_cents, achatHtCents: o.achat_ht_cents, qte: o.qte, emplacement: o.emplacement }));
  return c.json({ magasin: m, produits: f.map((p) => vue(p, ac.filter((x) => x.produit_id === p.id).map((x) => ({ code: x.code, fournisseur: x.fournisseur, denomination: x.denomination })))), lieux, occasions, nb: rows.length, valeurAchatHtCents: valeur });
});

// Génère un EAN-13 interne libre (préfixe 201) pour un produit sans code-barres.
// Renommer en lot les produits dont le nom n'est qu'un code (ex. réception d'une commande P2R) : la page lit le CSV P2R et renvoie les couples id / nom.
// Liste des cases déjà utilisées (pour le choix de case en caisse / devis / prise en charge).
app.get("/api/emplacements", async (c) => {
  const m = mag(c);
  const rows = (await sql`SELECT emplacement FROM stock_produits WHERE archive_le IS NULL AND magasin = ${m} AND emplacement <> ''`) as any[];
  const rows2 = (await sql`SELECT emplacement FROM emplacements_produits WHERE emplacement <> ''`.catch(() => [])) as any[];
  return c.json({ lieux: [...new Set([...rows, ...rows2].flatMap((p) => segs(p.emplacement)))].sort((x, y) => x.localeCompare(y, "fr", { numeric: true })) });
});
app.get("/api/stock/noms-codes", async (c) => {
  exigeResponsable(c);
  const rows = (await sql`SELECT id, nom, code FROM stock_produits WHERE archive_le IS NULL AND nom ~ '^[0-9A-Za-z._/-]+$' ORDER BY id LIMIT 5000`) as any[];
  const al = rows.length ? ((await sql`SELECT produit_id, code FROM stock_codes WHERE produit_id = ANY(${rows.map((r) => r.id)})`) as any[]) : [];
  return c.json(rows.map((r) => ({ id: r.id, nom: r.nom, code: r.code, codes: al.filter((x) => x.produit_id === r.id).map((x) => x.code) })));
});
app.post("/api/stock/renommer-lot", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  let n = 0;
  for (const it of Array.isArray(b.items) ? b.items.slice(0, 5000) : []) {
    const nom = clean(it?.nom, 200);
    if (!nom || !Number(it?.id)) continue;
    const r = (await sql`UPDATE stock_produits SET nom = ${nom}, maj_le = now() WHERE id = ${Number(it.id)} AND nom ~ '^[0-9A-Za-z._/-]+$' RETURNING id`) as any[];
    n += r.length;
  }
  return c.json({ ok: true, nb: n, message: n + " produit(s) renommé(s)." });
});

app.post("/api/stock/code-nouveau", async (c) => {
  for (let k = 0; k < 20; k++) {
    const d = "201" + String(Math.floor(Math.random() * 1e9)).padStart(9, "0");
    const code = d + cleEan(d);
    const [a] = (await sql`SELECT 1 FROM stock_produits WHERE code = ${code} UNION ALL SELECT 1 FROM stock_codes WHERE code = ${code} LIMIT 1`) as any[];
    if (!a) return c.json({ code, message: "Code généré : " + code });
  }
  throw new AppError(500, "Impossible de générer un code, réessaie.");
});
app.post("/api/stock/rapide", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const code = codeNet(b.code);
  if (code && !/^[A-Za-z0-9._\/-]{3,60}$/.test(code)) throw new AppError(400, "Code illisible : 3 à 60 caractères (lettres, chiffres, - . / _). Rescanne le produit.");
  const p = await entreeStock(b, "Entrée en stock", mag(c, b));
  return c.json({ message: `${p.nom} : ${p.qte} en stock${p.emplacement ? " (" + p.emplacement + ")" : ""} · code ${p.code}`, produit: vue(p) });
});

// Prix modifié depuis le panier d'étiquettes : met aussi à jour la fiche stock si le code existe.
app.post("/api/stock/prix-etiquette", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const code = clean(b.code, 80);
  const p = cents(b.prix);
  if (p === null || p === undefined) throw new AppError(400, "Prix invalide.");
  let maj = false;
  if (code) { const r = (await sql`UPDATE stock_produits SET prix_cents = ${p}, maj_le = now() WHERE code = ${code} RETURNING id`) as any[]; maj = r.length > 0; }
  return c.json({ maj });
});

app.post("/api/stock/maj", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [p] = (await sql`SELECT * FROM stock_produits WHERE id = ${id}`) as any[];
  if (!p) throw new AppError(404, "Produit introuvable.");
  if (b.delta !== undefined) {
    const d = Math.round(Number(b.delta) || 0);
    const n = Math.max(0, p.qte + d);
    await sql`UPDATE stock_produits SET qte = ${n}, maj_le = now() WHERE id = ${id}`;
    await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${id}, ${n - p.qte}, 'Ajustement')`;
  } else {
    await sql`UPDATE stock_produits SET nom = ${clean(b.nom, 200) || p.nom}, prix_cents = ${cents(b.prix) ?? p.prix_cents}, achat_ht_cents = ${b.achat === "" ? null : (cents(b.achat) ?? p.achat_ht_cents)}, emplacement = ${b.emplacement !== undefined ? emp(b.emplacement) : p.emplacement}, stock_min = ${b.min !== undefined && String(b.min).trim() !== "" ? Math.max(0, Math.round(Number(b.min) || 0)) : p.stock_min}, maj_le = now() WHERE id = ${id}`;
  }
  // Un prix modifié vaut pour toutes les boutiques : même code produit chez Amiens et Rouen.
  if (b.prix !== undefined && String(b.prix).trim() !== "" && cents(b.prix) !== null && p.code && !String(p.code).startsWith("tmp")) await sql`UPDATE stock_produits SET prix_cents = ${cents(b.prix)}, maj_le = now() WHERE code = ${p.code} AND id <> ${id}`;
  // Même prix partout : le site Shopify suit aussi, et le tag « Prix manuel » empêche la synchro Ewheel de le réécraser.
  let site = "";
  const nouveau = b.prix !== undefined && String(b.prix).trim() !== "" ? cents(b.prix) : null;
  if (nouveau !== null && nouveau !== undefined && nouveau !== p.prix_cents && p.code && !String(p.code).startsWith("tmp")) {
    try {
      const v = (await varianteShopify(p.code)) ?? (await varianteParSku(p.code));
      if (v) {
        const prixTxt = (nouveau / 100).toFixed(2);
        const pid = Number(v.price) !== Number(prixTxt) ? await prixShopify(v.id, prixTxt, v.compareAtPrice) : ((await shopifyRead(`query($id: ID!) { productVariant(id: $id) { product { id } } }`, { id: v.id }))?.productVariant?.product?.id as string);
        if (pid) await shopifyMutate(`mutation($id:ID!,$tags:[String!]!){tagsAdd(id:$id,tags:$tags){userErrors{message}}}`, { id: pid, tags: ["Prix manuel"] });
        site = " Prix du site mis à jour aussi (protégé contre la synchro Ewheel).";
      }
    } catch (e) { site = " Le prix du site n'a pas pu être changé : " + String((e as any)?.message ?? e).slice(0, 80); }
  }
  return c.json({ message: "Enregistré." + site });
});

async function varianteParSku(code: string) {
  const t = code.replace(/["\\]/g, "");
  const d = await shopifyRead(`query($q: String!) { productVariants(first: 1, query: $q) { nodes { id price compareAtPrice } } }`, { q: `sku:${t}` });
  return d?.productVariants?.nodes?.[0] as { id: string; price: string; compareAtPrice: string | null } | undefined;
}

// Sortie de stock avec motif (casse, perte, utilisation atelier, retour fournisseur...).
app.post("/api/stock/sortie", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT * FROM stock_produits WHERE id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Produit introuvable.");
  const q = Math.round(Number(b.qte) || 0);
  if (q < 1) throw new AppError(400, "Indique la quantité à sortir.");
  if (q > p.qte) throw new AppError(400, `Il n'y en a que ${p.qte} en stock.`);
  const motif = clean(b.motif, 80) || "Sortie";
  const note = clean(b.note, 200);
  await sql`UPDATE stock_produits SET qte = qte - ${q}, maj_le = now() WHERE id = ${p.id}`;
  await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${p.id}, ${-q}, ${"Sortie : " + motif + (note ? " (" + note + ")" : "")})`;
  return c.json({ message: `${q} × ${p.nom} sorti du stock (${motif}). Reste ${p.qte - q}.` });
});

app.post("/api/stock/archiver", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = Number(b.id);
  const [p] = (await sql`SELECT qte FROM stock_produits WHERE id = ${id}`) as any[];
  if (!p) throw new AppError(404, "Produit introuvable.");
  await sql`UPDATE stock_produits SET qte = 0, archive_le = now(), maj_le = now() WHERE id = ${id}`;
  if (p.qte) await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${id}, ${-p.qte}, 'Retiré du stock')`;
  return c.json({ message: "Produit retiré du stock (récupérable en le rescannant)." });
});

// Un scan : le produit s'il existe (archivé ou non).
app.post("/api/stock/scan", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const code = codeNet(b.code);
  const p = await produitParCode(code, mag(c, b));
  if (p || b.local) return c.json({ produit: p ? vue(p) : null });
  return c.json({ produit: null, shopify: code ? await shopifyParCode(code) : null });
});

// Inventaire partiel d'un emplacement.
// scans = [{code, qte}] : ce qui a été compté dans le rayon. Sans "appliquer", simple aperçu.
//  - produit du rayon scanné : la quantité devient celle comptée
//  - produit du rayon NON scanné : retiré du stock (archivé, récupérable)
//  - produit scanné mais rangé ailleurs : déplacé dans ce rayon
//  - code inconnu : à créer (aperçu seulement)
app.post("/api/stock/inventaire", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const zone = emp(b.emplacement), m = mag(c, b);
  if (!zone) throw new AppError(400, "Indique l'emplacement ou le panneau inventorié (ex : A11, ou A pour tout le panneau A).");
  // « A » (lettres seules) = tout le panneau A (A11, A12, A22…) ; « A11 » = ce rayon seulement.
  const panneau = /^[A-Z]+$/.test(zone);
  const dans = (lieu: string) => segs(lieu).some((x) => (panneau ? x.startsWith(zone) : x === zone));
  const compte = new Map<string, number>(), lieuDe = new Map<string, string>();
  let sansLieu = 0;
  const scansBruts = Array.isArray(b.scans) ? b.scans.slice(0, 5000) : [];
  const bruts = [...new Set(scansBruts.map((s: any) => codeNet(s.code)).filter(Boolean))] as string[];
  const canon = new Map<string, string>();
  if (bruts.length) for (const r of (await sql`SELECT sc.code AS alias, p.code AS canon FROM stock_codes sc JOIN stock_produits p ON p.id = sc.produit_id WHERE p.magasin = ${m} AND sc.code = ANY(${bruts}) AND NOT EXISTS (SELECT 1 FROM stock_produits q WHERE q.magasin = ${m} AND q.code = sc.code)`) as any[]) canon.set(r.alias, r.canon);
  for (const s of scansBruts) {
    const code = canon.get(codeNet(s.code)) ?? codeNet(s.code);
    if (!code) continue;
    compte.set(code, (compte.get(code) ?? 0) + Math.max(1, Math.round(Number(s.qte) || 1)));
    let l = emp(s.emplacement);
    if (!l || !dans(l)) { l = zone; if (panneau) sansLieu++; }
    if (!lieuDe.has(code)) lieuDe.set(code, l);
  }
  const attendus = ((await sql`SELECT * FROM stock_produits WHERE archive_le IS NULL AND magasin = ${m} AND emplacement <> ''`) as any[]).filter((p) => dans(p.emplacement));
  const connus = compte.size ? ((await sql`SELECT * FROM stock_produits WHERE magasin = ${m} AND code = ANY(${[...compte.keys()]})`) as any[]) : [];
  const parCode = new Map(connus.map((p) => [p.code, p]));
  const absents = attendus.filter((p) => !compte.has(p.code));
  const inconnus: any[] = [];
  for (const k of [...compte.keys()].filter((k) => !parCode.has(k))) {
    const sh = await shopifyParCode(k);
    inconnus.push({ code: k, qte: compte.get(k), vers: lieuDe.get(k), nom: sh?.nom ?? "", prixCents: sh?.prixCents ?? 0, achatHtCents: sh?.achatHtCents ?? null, shopify: !!sh });
  }
  const deplaces = connus.filter((p) => !p.archive_le && !segs(p.emplacement).includes(lieuDe.get(p.code) ?? ""));
  const revenus = connus.filter((p) => p.archive_le);
  const ecarts = connus.filter((p) => !p.archive_le && p.qte !== compte.get(p.code));
  const apercu = {
    emplacement: zone, panneau, scannes: connus.length, sansLieu,
    absents: absents.map((x) => vue(x)), inconnus,
    deplaces: deplaces.map((p) => ({ ...vue(p), vers: lieuDe.get(p.code) })),
    revenus: revenus.map((x) => vue(x)),
    ecarts: ecarts.map((p) => ({ ...vue(p), compte: compte.get(p.code) })),
  };
  if (!b.appliquer) return c.json({ apercu });
  for (const p of connus) {
    const n = compte.get(p.code)!, lieu = lieuDe.get(p.code)!;
    if (p.qte !== n || !segs(p.emplacement).includes(lieu) || p.archive_le) {
      await sql`UPDATE stock_produits SET qte = ${n}, emplacement = ${segs(p.emplacement).includes(lieu) ? p.emplacement : lieu}, archive_le = NULL, maj_le = now() WHERE id = ${p.id}`;
      if (n !== p.qte) await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${p.id}, ${n - p.qte}, ${"Inventaire " + zone})`;
    }
  }
  for (const p of absents) {
    await sql`UPDATE stock_produits SET qte = 0, archive_le = now(), maj_le = now() WHERE id = ${p.id}`;
    if (p.qte) await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${p.id}, ${-p.qte}, ${"Inventaire " + zone + " : non retrouvé"})`;
  }
  // Codes inconnus mais présents dans le catalogue Shopify : créés tout seuls à l'endroit où ils ont été scannés.
  let crees = 0;
  for (const i of inconnus.filter((x) => x.shopify)) {
    await entreeStock({ code: i.code, nom: i.nom, prix: (i.prixCents / 100).toFixed(2), achat: i.achatHtCents == null ? "" : (i.achatHtCents / 100).toFixed(2), qte: i.qte, emplacement: i.vers }, "Inventaire " + zone, m);
    crees++;
  }
  const reste = inconnus.length - crees;
  return c.json({ message: `Inventaire ${panneau ? "panneau " : ""}${zone} (${m}) validé : ${connus.length} produit(s) comptés, ${crees} créé(s) depuis Shopify, ${absents.length} retiré(s), ${deplaces.length} déplacé(s).${reste ? " " + reste + " code(s) inconnu(s) à créer à la main." : ""}` });
});

// Ajoute un code-barres (EAN d'un autre grossiste) à un produit : il pointe vers le même stock.
app.post("/api/stock/code-ajouter", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const code = codeNet(b.code);
  if (!/^[A-Za-z0-9._\/-]{3,60}$/.test(code)) throw new AppError(400, "Scanne le code-barres (3 à 60 caractères, lettres et chiffres).");
  const [p] = (await sql`SELECT * FROM stock_produits WHERE id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Produit introuvable.");
  const autre = await produitParCode(code, p.magasin);
  if (autre && autre.id !== p.id) throw new AppError(409, `Ce code est déjà sur « ${autre.nom} ». Utilise « Fusionner » si c'est le même produit.`);
  if (autre) return c.json({ message: "Ce code est déjà sur ce produit." });
  await sql`INSERT INTO stock_codes (produit_id, code, fournisseur, denomination) VALUES (${p.id}, ${code}, ${clean(b.fournisseur, 60)}, ${clean(b.denomination, 120)})`;
  return c.json({ message: `Code ${code} ajouté à « ${p.nom} » : même stock (${p.qte}).` });
});

app.post("/api/stock/code-retirer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM stock_codes WHERE produit_id = ${Number(b.id)} AND code = ${codeNet(b.code)}`;
  return c.json({ message: "Code retiré." });
});

// Fusionne deux fiches du même produit : quantités additionnées, codes regroupés, l'autre fiche disparaît du stock.
app.post("/api/stock/fusionner", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [k] = (await sql`SELECT * FROM stock_produits WHERE id = ${Number(b.id)}`) as any[];
  if (!k) throw new AppError(404, "Produit introuvable.");
  const t = clean(b.autre, 80);
  if (!t) throw new AppError(400, "Scanne le code ou tape le nom de l'autre fiche.");
  let a = await produitParCode(t.replace(/\s+/g, ""), k.magasin);
  if (a && a.archive_le) a = undefined;
  if (!a) {
    const like = "%" + t.replace(/[%_\\]/g, "") + "%";
    const l = (await sql`SELECT * FROM stock_produits WHERE magasin = ${k.magasin} AND archive_le IS NULL AND id <> ${k.id} AND nom ILIKE ${like} LIMIT 5`) as any[];
    if (l.length > 1) throw new AppError(400, "Plusieurs produits correspondent : " + l.map((x) => x.nom).join(" / ") + ". Scanne plutôt son code.");
    a = l[0];
  }
  if (!a) throw new AppError(404, "Aucune autre fiche trouvée.");
  if (a.id === k.id) throw new AppError(400, "C'est déjà la même fiche.");
  const codes = [a.code, ...((await sql`SELECT code FROM stock_codes WHERE produit_id = ${a.id}`) as any[]).map((x) => x.code)];
  await sql`DELETE FROM stock_codes WHERE produit_id = ${a.id}`;
  await sql`UPDATE stock_produits SET code = ${"FUS" + a.id + "-" + a.code}, archive_le = now(), qte = 0, maj_le = now() WHERE id = ${a.id}`;
  for (const code of codes) if (code !== k.code && /^[A-Za-z0-9._\/-]{3,60}$/.test(code)) await sql`INSERT INTO stock_codes (produit_id, code) VALUES (${k.id}, ${code}) ON CONFLICT DO NOTHING`;
  await sql`UPDATE stock_produits SET qte = qte + ${a.qte}, achat_ht_cents = COALESCE(achat_ht_cents, ${a.achat_ht_cents}), emplacement = CASE WHEN emplacement = '' THEN ${a.emplacement} ELSE emplacement END, stock_min = GREATEST(stock_min, ${a.stock_min}), maj_le = now() WHERE id = ${k.id}`;
  if (a.qte) {
    await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${a.id}, ${-a.qte}, ${"Fusionné dans " + k.nom})`;
    await sql`INSERT INTO stock_mouvements (produit_id, delta, motif) VALUES (${k.id}, ${a.qte}, ${"Fusion avec " + a.nom})`;
  }
  return c.json({ message: `« ${a.nom} » fusionné dans « ${k.nom} » : ${k.qte + a.qte} en stock, ${codes.length} code(s) reconnu(s).` });
});

// Produits sous leur stock minimum, avec la quantité à recommander (en tenant compte de ce qui est déjà au panier ou commandé).
app.get("/api/stock/reappro", async (c) => {
  const m = mag(c);
  const rows = (await sql`SELECT * FROM stock_produits WHERE archive_le IS NULL AND magasin = ${m} AND stock_min > 0 AND qte < stock_min ORDER BY nom`) as any[];
  const out = [];
  for (const p of rows) {
    // Compte aussi les lignes commandées sous un code supplémentaire du produit (référence sœur d'un autre fournisseur).
    const codes = await codesDuProduit(p);
    const [e] = (await sql`SELECT COALESCE(sum(quantite), 0)::int AS n FROM commande_lignes WHERE reparation_id IS NULL AND (magasin IS NULL OR magasin = ${m}) AND statut IN ('panier','commandee') AND (sku = ANY(${codes}) OR barcode = ANY(${codes}))`) as any[];
    const aCommander = p.stock_min - p.qte - e.n;
    out.push({ id: p.id, code: p.code, nom: p.nom, qte: p.qte, min: p.stock_min, enCommande: e.n, aCommander: Math.max(0, aCommander), emplacement: p.emplacement });
  }
  return c.json({ magasin: m, produits: out.filter((x) => x.aCommander > 0), dejaCouverts: out.filter((x) => x.aCommander <= 0).length });
});

// Fixe un minimum sur une pièce qui n'est pas encore en stock (quantité 0). Si le code existe déjà (ou un code lié), on met juste le minimum dessus : pas de doublon.
app.post("/api/stock/minimum-nouvelle", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const m = mag(c, b);
  const nom = clean(b.nom, 200);
  const min = Math.max(1, Math.min(9999, Math.round(Number(b.min) || 0)));
  const code = codeNet(b.code);
  if (!nom) throw new AppError(400, "Indique le nom de la pièce.");
  let p: any = code ? await produitParCode(code, m) : null;
  if (p) {
    await sql`UPDATE stock_produits SET stock_min = ${min}, archive_le = NULL, maj_le = now() WHERE id = ${p.id}`;
    return c.json({ message: `Minimum de « ${p.nom} » fixé à ${min}.` });
  }
  [p] = (await sql`INSERT INTO stock_produits (code, nom, prix_cents, qte, emplacement, magasin, stock_min) VALUES (${code || "tmp" + Date.now() + Math.random()}, ${nom}, 0, 0, '', ${m}, ${min}) RETURNING *`) as any[];
  if (!code) await sql`UPDATE stock_produits SET code = ${eanInterne(p.id)} WHERE id = ${p.id}`;
  return c.json({ message: `« ${nom} » ajoutée avec un minimum de ${min} (stock 0).` });
});
app.post("/api/stock/reappro/ajouter", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT * FROM stock_produits WHERE id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Produit introuvable.");
  const [f] = (await sql`SELECT id FROM fournisseurs WHERE id = ${Number(b.fournisseurId)} AND actif = true`) as any[];
  if (!f) throw new AppError(400, "Choisis un fournisseur.");
  const q = Math.max(1, Math.min(999, Math.round(Number(b.quantite) || 1)));
  await sql`INSERT INTO commande_lignes (fournisseur_id, libelle, sku, barcode, quantite, magasin) VALUES (${f.id}, ${p.nom}, ${p.code}, ${p.code}, ${q}, ${p.magasin})`;
  const avertissements = await alertesSoeurs({ ref: p.code, fournisseurId: f.id, magasin: p.magasin });
  return c.json({ message: [`${q} x ${p.nom} ajouté au panier.`, ...avertissements].join(" "), avertissements });
});

// Donne un EAN-13 interne (préfixe 201) aux variantes Shopify qui n'ont pas de code-barres, et l'écrit dans Shopify.
// Traite 100 variantes par appel ; on relance jusqu'à "restant: 0".
app.post("/api/stock/codes-shopify", async (c) => {
  const user = c.get("user") as any;
  if (user?.role !== "admin" && user?.role !== "responsable") throw new AppError(403, "Réservé au responsable.");
  const pris = new Set<string>();
  const sans: { id: string; productId: string }[] = [];
  let after: string | null = null;
  for (let i = 0; i < 60; i++) {
    const d: any = await shopifyRead(`query($after:String){productVariants(first:250,after:$after){pageInfo{hasNextPage endCursor} nodes{id barcode product{id}}}}`, { after });
    const pv = d.productVariants;
    for (const v of pv.nodes) { if (v.barcode) pris.add(String(v.barcode)); else sans.push({ id: v.id, productId: v.product.id }); }
    if (!pv.pageInfo.hasNextPage) break;
    after = pv.pageInfo.endCursor;
  }
  const lot = sans.slice(0, 100);
  const parProduit = new Map<string, { id: string; barcode: string }[]>();
  for (const v of lot) {
    let n = Number(String(v.id).replace(/\D/g, "").slice(-9));
    let code = "";
    for (;;) { const dd = "201" + String(n % 1e9).padStart(9, "0"); code = dd + cleEan(dd); if (!pris.has(code)) break; n++; }
    pris.add(code);
    if (!parProduit.has(v.productId)) parProduit.set(v.productId, []);
    parProduit.get(v.productId)!.push({ id: v.id, barcode: code });
  }
  let faits = 0;
  for (const [productId, variants] of parProduit) {
    const r: any = await shopifyMutate(`mutation($productId:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$productId,variants:$variants){productVariants{id} userErrors{message}}}`, { productId, variants });
    const errs = r?.productVariantsBulkUpdate?.userErrors || [];
    if (errs.length) throw new AppError(502, "Shopify : " + errs[0].message);
    faits += variants.length;
  }
  return c.json({ faits, restant: sans.length - faits });
});

// Associe le code-barres du fournisseur (EAN lu sur le carton) à une variante Shopify : il est écrit dans Shopify.
app.post("/api/stock/associer-code", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const code = codeNet(b.code);
  const variantId = clean(b.variantId, 80);
  if (!/^\d{8,14}$/.test(code)) throw new AppError(400, "Scanne le code-barres (8 à 14 chiffres).");
  if (!/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(variantId)) throw new AppError(400, "Choisis un produit.");
  const dej: any = await shopifyRead(`query($q:String!){productVariants(first:3,query:$q){nodes{id displayName}}}`, { q: `barcode:${code}` });
  const autre = (dej?.productVariants?.nodes ?? []).find((v: any) => v.id !== variantId);
  if (autre && !b.force) return c.json({ conflit: true, message: `Ce code est déjà sur « ${autre.displayName} ». Remplacer quand même ?` });
  const v: any = await shopifyRead(`query($id:ID!){productVariant(id:$id){displayName barcode product{id}}}`, { id: variantId });
  if (!v?.productVariant) throw new AppError(404, "Variante introuvable.");
  const r: any = await shopifyMutate(`mutation($productId:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$productId,variants:$variants){productVariants{id} userErrors{message}}}`, { productId: v.productVariant.product.id, variants: [{ id: variantId, barcode: code }] });
  const errs = r?.productVariantsBulkUpdate?.userErrors || [];
  if (errs.length) throw new AppError(502, "Shopify : " + errs[0].message);
  return c.json({ message: `Code ${code} enregistré sur « ${v.productVariant.displayName} ».` });
});

// Reprend les vrais codes-barres des fournisseurs déjà présents dans Shopify (métachamps Ewheel "codigo-alternativo")
// et les écrit dans le champ code-barres des variantes qui n'en ont pas. 100 variantes par appel.
const gs1Ok = (c: string) => {
  if (!/^\d+$/.test(c) || ![8, 12, 13, 14].includes(c.length)) return false;
  let t = 0;
  for (let i = 0; i < c.length - 1; i++) t += Number(c[c.length - 2 - i]) * (i % 2 ? 1 : 3);
  return (10 - (t % 10)) % 10 === Number(c[c.length - 1]);
};
// Travail de fond : on lit tout le catalogue, puis on écrit les codes par produit, avec réessais. Une seule exécution à la fois.
type EtatCodes = { enCours: boolean; phase: string; lus: number; aFaire: number; faits: number; doublons: number; sansCode: number; erreurs: number; derniereErreur: string; droits?: string; annule?: boolean; fini: boolean };
let ETAT_CODES: EtatCodes = { enCours: false, phase: "", lus: 0, aFaire: 0, faits: 0, doublons: 0, sansCode: 0, erreurs: 0, derniereErreur: "", fini: false };
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function avecReessais<T>(f: () => Promise<T>): Promise<T> {
  let derniere: any;
  for (let i = 0; i < 5; i++) {
    try { return await f(); } catch (e) { derniere = e; await attendre(1500 * (i + 1)); }
  }
  throw derniere;
}
async function importerCodesFournisseurs() {
  const E = ETAT_CODES;
  try {
    const pris = new Set<string>();
    const aFaire: { id: string; productId: string; code: string }[] = [];
    let after: string | null = null;
    E.phase = "Lecture du catalogue Shopify…";
    for (let i = 0; i < 400 && !E.annule; i++) {
      const d: any = await avecReessais(() => shopifyRead(`query($after:String){productVariants(first:100,after:$after){pageInfo{hasNextPage endCursor} nodes{id barcode product{id a:metafield(namespace:"custom",key:"codigo-alternativo"){value} b:metafield(namespace:"custom",key:"codigo-alternativo-2"){value}}}}}`, { after }));
      const pv = d.productVariants;
      for (const v of pv.nodes) {
        E.lus++;
        if (v.barcode) { pris.add(String(v.barcode)); continue; }
        const code = [v.product?.a?.value, v.product?.b?.value].map((x: any) => String(x ?? "").trim()).find(gs1Ok);
        if (code) aFaire.push({ id: v.id, productId: v.product.id, code }); else E.sansCode++;
      }
      if (!pv.pageInfo.hasNextPage) break;
      after = pv.pageInfo.endCursor;
    }
    const parProduit = new Map<string, { id: string; barcode: string }[]>();
    for (const v of aFaire) {
      if (pris.has(v.code)) { E.doublons++; continue; }
      pris.add(v.code);
      if (!parProduit.has(v.productId)) parProduit.set(v.productId, []);
      parProduit.get(v.productId)!.push({ id: v.id, barcode: v.code });
    }
    E.aFaire = [...parProduit.values()].reduce((n, l) => n + l.length, 0);
    E.phase = "Écriture des codes dans Shopify…";
    for (const [productId, variants] of parProduit) {
      if (E.annule) break;
      try {
        const r: any = await avecReessais(() => shopifyMutate(`mutation($productId:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$productId,variants:$variants){productVariants{id} userErrors{message}}}`, { productId, variants }));
        const errs = r?.productVariantsBulkUpdate?.userErrors || [];
        if (errs.length) { E.erreurs += variants.length; E.derniereErreur = String(errs[0].message).slice(0, 200); }
        else E.faits += variants.length;
      } catch (e: any) {
        E.erreurs += variants.length; E.derniereErreur = String(e?.message ?? e).slice(0, 200);
        if (!E.droits && E.derniereErreur.includes("Access denied")) {
          try {
            const d: any = await shopifyRead(`{ currentAppInstallation { app { title } accessScopes { handle } } }`, {});
            E.droits = "App « " + d.currentAppInstallation.app.title + " » : " + d.currentAppInstallation.accessScopes.map((x: any) => x.handle).join(", ");
          } catch { E.droits = "(droits de l'app illisibles)"; }
        }
      }
      await attendre(120);
    }
    E.phase = "Terminé";
  } catch (e: any) {
    E.derniereErreur = String(e?.message ?? e).slice(0, 200);
    E.phase = "Arrêté : " + E.derniereErreur;
  } finally { E.enCours = false; E.fini = true; }
}
app.post("/api/stock/codes-fournisseurs", async (c) => {
  const user = c.get("user") as any;
  if (user?.role !== "admin" && user?.role !== "responsable") throw new AppError(403, "Réservé au responsable.");
  const b = await c.req.json().catch(() => ({}));
  // Un nouveau clic sur le bouton relance tout si l'exécution en cours n'avance pas (ex. droits modifiés entre-temps).
  if (ETAT_CODES.enCours && (b.relancer || (ETAT_CODES.erreurs > 0 && ETAT_CODES.faits === 0))) { ETAT_CODES.annule = true; ETAT_CODES.enCours = false; }
  if (!ETAT_CODES.enCours) {
    oublierJetonShopify();
    ETAT_CODES = { enCours: true, phase: "Démarrage…", lus: 0, aFaire: 0, faits: 0, doublons: 0, sansCode: 0, erreurs: 0, derniereErreur: "", fini: false };
    void importerCodesFournisseurs();
  }
  return c.json(ETAT_CODES);
});
app.get("/api/stock/codes-fournisseurs", async (c) => c.json(ETAT_CODES));

// Automatique : une fois par nuit (entre 2 h et 5 h), et une première fois peu après le démarrage si jamais lancé.
async function codesAuto() {
  try {
    if (ETAT_CODES.enCours) return;
    const [r] = (await sql`SELECT valeur FROM reglages WHERE cle = 'codes_ewheel_dernier_v2'`) as any[];
    const dernier = r ? Number(r.valeur) : 0;
    const heure = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hour12: false, timeZone: "Europe/Paris" }).format(new Date()));
    const dû = !dernier || (Date.now() - dernier > 23 * 3600 * 1000 && heure >= 2 && heure < 5);
    if (!dû) return;
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('codes_ewheel_dernier_v2', ${String(Date.now())}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
    ETAT_CODES = { enCours: true, phase: "Démarrage automatique…", lus: 0, aFaire: 0, faits: 0, doublons: 0, sansCode: 0, erreurs: 0, derniereErreur: "", fini: false };
    void importerCodesFournisseurs();
  } catch (e) { console.log(JSON.stringify({ event: "codes-ewheel-auto", message: String((e as any)?.message ?? e).slice(0, 200) })); }
}
setInterval(codesAuto, 30 * 60 * 1000);
setTimeout(codesAuto, 2 * 60 * 1000);

// Panier d'étiquettes enregistré sur le serveur (par magasin) : il reste tant qu'on ne le vide pas, utilisable depuis n'importe quel PC.
await sql`CREATE TABLE IF NOT EXISTS etiquettes_panier (magasin TEXT PRIMARY KEY, data JSONB NOT NULL DEFAULT '[]', maj_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
app.get("/api/etiquettes/panier", async (c) => {
  const [r] = (await sql`SELECT data FROM etiquettes_panier WHERE magasin = ${mag(c)}`) as any[];
  return c.json({ items: Array.isArray(r?.data) ? r.data : [] });
});
app.post("/api/etiquettes/panier", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 2000);
  await sql`INSERT INTO etiquettes_panier (magasin, data, maj_le) VALUES (${mag(c, b)}, ${JSON.stringify(items)}::text::jsonb, now()) ON CONFLICT (magasin) DO UPDATE SET data = EXCLUDED.data, maj_le = now()`;
  return c.json({ ok: true });
});

// ---------- Invendus : rien vendu ni entré depuis N mois (6 par défaut) -> déstockage à -20 % ----------
// Date de référence d'un produit = la plus récente entre sa création, sa dernière entrée en stock et sa dernière vente
// en caisse dans la même boutique (vente retrouvée par code-barres). Les ventes ne sont retenues que depuis que la
// caisse garde le code-barres : sur un logiciel récent, la liste se remplit au fil des mois.
const REMISE_DESTOCK = 0.2;
app.get("/api/stock/invendus", async (c) => {
  const m = mag(c);
  const mois = Math.max(1, Math.min(36, Math.round(Number(c.req.query("mois")) || 6)));
  const base = `SELECT p.*, GREATEST(p.cree_le,
      COALESCE((SELECT max(mv.cree_le) FROM stock_mouvements mv WHERE mv.produit_id = p.id AND mv.delta > 0 AND mv.motif = 'Entrée en stock'), p.cree_le),
      COALESCE((SELECT max(v.cree_le) FROM vente_lignes l JOIN ventes v ON v.id = l.vente_id WHERE l.barcode IS NOT NULL AND v.magasin = p.magasin
        AND (l.barcode = p.code OR l.barcode IN (SELECT code FROM stock_codes WHERE produit_id = p.id))), p.cree_le)) AS ref
    FROM stock_produits p WHERE p.archive_le IS NULL AND p.qte > 0 AND p.magasin = $1`;
  const rows = (await sql.unsafe(base + ` AND p.destock_le IS NULL`, [m])) as any[];
  const limite = Date.now() - mois * 30.44 * 86400000;
  const invendus = rows.filter((p) => new Date(p.ref).getTime() < limite).sort((a, b) => new Date(a.ref).getTime() - new Date(b.ref).getTime());
  const en = (await sql.unsafe(base + ` AND p.destock_le IS NOT NULL ORDER BY p.destock_le DESC`, [m])) as any[];
  const ligne = (p: any) => ({ id: p.id, code: p.code, nom: p.nom, emplacement: p.emplacement, qte: p.qte, achatHtCents: p.achat_ht_cents, prixCents: p.prix_cents, prixDestockCents: Math.round(p.prix_cents * (1 - REMISE_DESTOCK)), prixAvantCents: p.prix_avant_destock_cents, depuis: p.ref, destockLe: p.destock_le });
  const bloque = invendus.reduce((t, p) => t + (p.achat_ht_cents ?? 0) * p.qte, 0);
  return c.json({ magasin: m, mois, invendus: invendus.map(ligne), enDestock: en.map(ligne), valeurAchatBloqueeCents: bloque });
});

// Variante Shopify d'un produit par son code-barres (pour répercuter le prix de déstockage sur le site).
async function varianteShopify(code: string) {
  const t = code.replace(/["\\]/g, "");
  const d = await shopifyRead(`query($q: String!) { productVariants(first: 1, query: $q) { nodes { id price compareAtPrice } } }`, { q: `barcode:${t}` });
  return d?.productVariants?.nodes?.[0] as { id: string; price: string; compareAtPrice: string | null } | undefined;
}
export async function prixShopify(variantId: string, prix: string, compareAt: string | null) {
  const d = await shopifyRead(`query($id: ID!) { productVariant(id: $id) { product { id } } }`, { id: variantId });
  const pid = d?.productVariant?.product?.id;
  if (!pid) throw new Error("produit Shopify introuvable");
  const r = await shopifyMutate(`mutation($p: ID!, $v: [ProductVariantsBulkInput!]!) { productVariantsBulkUpdate(productId: $p, variants: $v) { userErrors { message } } }`, { p: pid, v: [{ id: variantId, price: prix, compareAtPrice: compareAt }] });
  const e = r.productVariantsBulkUpdate.userErrors?.[0]?.message;
  if (e) throw new Error(e);
  return pid as string;
}

app.post("/api/stock/destocker", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const m = mag(c, b);
  const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter((n: number) => Number.isInteger(n) && n > 0).slice(0, 200);
  if (!ids.length) throw new AppError(400, "Aucun produit choisi.");
  const rows = (await sql`SELECT * FROM stock_produits WHERE id = ANY(${ids}) AND magasin = ${m} AND archive_le IS NULL AND destock_le IS NULL AND qte > 0`) as any[];
  let local = 0, site = 0, sansSite = 0;
  for (const p of rows) {
    const nouveau = Math.round(p.prix_cents * (1 - REMISE_DESTOCK));
    let variant: string | null = null, prixSite: string | null = null;
    if (b.shopify !== false && p.code) {
      try {
        const v = await varianteShopify(p.code);
        if (v) {
          const avant = Number(v.price);
          const apres = (Math.round(avant * (1 - REMISE_DESTOCK) * 100) / 100).toFixed(2);
          const pid = await prixShopify(v.id, apres, v.price);
          await shopifyMutate(`mutation($id:ID!,$tags:[String!]!){tagsAdd(id:$id,tags:$tags){userErrors{message}}}`, { id: pid, tags: ["Prix manuel", "déstockage"] }).catch(() => {});
          variant = v.id; prixSite = v.price; site++;
        } else sansSite++;
      } catch { sansSite++; }
    }
    await sql`UPDATE stock_produits SET prix_avant_destock_cents = prix_cents, prix_cents = ${nouveau}, destock_le = now(), destock_variant = ${variant}, destock_prix_shopify = ${prixSite}, maj_le = now() WHERE id = ${p.id}`;
    local++;
  }
  return c.json({ message: `${local} produit${local > 1 ? "s" : ""} passé${local > 1 ? "s" : ""} en déstockage à −20 %` + (b.shopify === false ? " (prix du stock seulement)." : ` · prix baissé aussi sur Shopify pour ${site}${sansSite ? `, introuvable ou refusé pour ${sansSite} (à baisser à la main)` : ""}.`) });
});

app.post("/api/stock/destock-annuler", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT * FROM stock_produits WHERE id = ${Number(b.id)} AND destock_le IS NOT NULL`) as any[];
  if (!p) throw new AppError(404, "Ce produit n'est pas en déstockage.");
  let site = "";
  if (p.destock_variant && p.destock_prix_shopify) {
    try { await prixShopify(p.destock_variant, p.destock_prix_shopify, null); site = " Prix Shopify remis aussi."; } catch { site = " Le prix Shopify n'a pas pu être remis : à corriger à la main."; }
  }
  await sql`UPDATE stock_produits SET prix_cents = COALESCE(prix_avant_destock_cents, prix_cents), prix_avant_destock_cents = NULL, destock_le = NULL, destock_variant = NULL, destock_prix_shopify = NULL, maj_le = now() WHERE id = ${p.id}`;
  return c.json({ message: "Déstockage annulé, ancien prix remis." + site });
});
