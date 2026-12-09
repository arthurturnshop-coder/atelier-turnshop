import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean } from "../util";
import { shopifyMutate } from "../shopify";
import { stockageActif, stockerFichier, lireFichier, supprimerFichier } from "../stockage";

// ---------- Pièces d'occasion ----------
// Une pièce d'occasion (démontée d'une trottinette, reprise, etc.) a sa fiche : texte, prix, quantité, emplacement et photos.
// Elle apparaît dans l'onglet Stock (d'une autre couleur) et dans Stock > Pièces d'occasion, où chaque boutique voit
// aussi celles de l'autre boutique (lecture seule). Elle peut être poussée sur Shopify (brouillon), comme le dépôt-vente.
await sql`CREATE TABLE IF NOT EXISTS pieces_occasion (
  id SERIAL PRIMARY KEY, magasin TEXT NOT NULL DEFAULT 'Amiens',
  nom TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', etat TEXT NOT NULL DEFAULT '',
  prix_cents INT NOT NULL DEFAULT 0, achat_ht_cents INT, qte INT NOT NULL DEFAULT 1, emplacement TEXT NOT NULL DEFAULT '',
  statut TEXT NOT NULL DEFAULT 'en_stock' CHECK (statut IN ('en_stock','vendu','retire')),
  shopify_product_id TEXT, shopify_url TEXT,
  cree_par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now(), maj_le TIMESTAMPTZ NOT NULL DEFAULT now(), vendu_le TIMESTAMPTZ
)`;
await sql`CREATE TABLE IF NOT EXISTS pieces_occasion_photos (
  id SERIAL PRIMARY KEY, piece_id INT NOT NULL REFERENCES pieces_occasion(id) ON DELETE CASCADE,
  mime TEXT NOT NULL, data BYTEA, cle TEXT, cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
)`;
await sql`CREATE INDEX IF NOT EXISTS pieces_occasion_photos_piece ON pieces_occasion_photos (piece_id)`;

const MAX_PHOTOS = 8;
const ETATS = ["Comme neuf", "Bon état", "État moyen", "Usé / pour pièces"];
const oc = (id: number) => "OC-" + String(id).padStart(4, "0");
const cents = (x: any): number | null => {
  const s = String(x ?? "").replace(",", ".").replace(/[^0-9.]/g, "");
  if (!s) return null;
  const n = Math.round(Number(s) * 100);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const esc = (x: any) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const magUser = (c: any) => (c.get("user")?.magasin === "Rouen" ? "Rouen" : "Amiens");

// Chaque boutique voit l'autre, mais ne modifie que ses propres pièces (admins : les deux).
function verifierDroit(c: any, magasin: string) {
  const u = c.get("user") as any;
  if (!u || u.secours || u.role === "admin" || u.tous) return;
  if (u.magasin && u.magasin !== magasin) throw new AppError(403, `Les pièces d'occasion de ${magasin} sont en lecture seule : tu ne peux modifier que celles de ${u.magasin}.`);
}
async function charger(id: any) {
  const [p] = (await sql`SELECT * FROM pieces_occasion WHERE id = ${Number(id)} AND statut <> 'retire'`) as any[];
  if (!p) throw new AppError(404, "Pièce d'occasion introuvable.");
  return p;
}

async function enregistrerPhoto(pieceId: number, b: { mime?: any; data?: any }) {
  const mime = String(b.mime ?? "").toLowerCase();
  if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) throw new AppError(400, "Format accepté : photo JPG, PNG ou WEBP.");
  const data = Buffer.from(String(b.data ?? ""), "base64");
  if (!data.length) throw new AppError(400, "Photo vide.");
  if (data.length > 6 * 1024 * 1024) throw new AppError(400, "Photo trop lourde (6 Mo maximum).");
  const [n] = (await sql`SELECT count(*)::int AS n FROM pieces_occasion_photos WHERE piece_id = ${pieceId}`) as any[];
  if (n.n >= MAX_PHOTOS) throw new AppError(400, `${MAX_PHOTOS} photos maximum par pièce.`);
  if (stockageActif()) {
    const [ins] = (await sql`INSERT INTO pieces_occasion_photos (piece_id, mime) VALUES (${pieceId}, ${mime}) RETURNING id`) as any[];
    const cle = `occasions/${pieceId}/${ins.id}.jpg`;
    try { await stockerFichier(cle, data, mime); } catch { await sql`DELETE FROM pieces_occasion_photos WHERE id = ${ins.id}`; throw new AppError(500, "Stockage indisponible, réessaie."); }
    await sql`UPDATE pieces_occasion_photos SET cle = ${cle} WHERE id = ${ins.id}`;
  } else {
    await sql`INSERT INTO pieces_occasion_photos (piece_id, mime, data) VALUES (${pieceId}, ${mime}, ${data})`;
  }
}
async function octetsPhoto(p: any): Promise<Buffer> { return p.cle ? await lireFichier(p.cle) : Buffer.from(p.data); }

async function vue(p: any, photos: any[]) {
  return {
    id: p.id, numero: oc(p.id), magasin: p.magasin, nom: p.nom, description: p.description, etat: p.etat,
    prixCents: p.prix_cents, achatHtCents: p.achat_ht_cents, qte: p.qte, emplacement: p.emplacement,
    shopifyUrl: p.shopify_url ?? "", shopifyId: p.shopify_product_id ?? "", creePar: p.cree_par, creeLe: p.cree_le,
    photos: photos.filter((x) => x.piece_id === p.id).map((x) => x.id),
  };
}

app.get("/api/occasions", async (c) => {
  const rows = (await sql`SELECT * FROM pieces_occasion WHERE statut = 'en_stock' ORDER BY id DESC LIMIT 500`) as any[];
  const ph = rows.length ? ((await sql`SELECT id, piece_id FROM pieces_occasion_photos WHERE piece_id = ANY(${rows.map((r) => r.id)}) ORDER BY id`) as any[]) : [];
  return c.json({ etats: ETATS, pieces: await Promise.all(rows.map((r) => vue(r, ph))) });
});

app.post("/api/occasions", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const nom = clean(b.nom, 200);
  if (!nom) throw new AppError(400, "Indique le nom de la pièce.");
  const prix = cents(b.prix);
  if (!prix) throw new AppError(400, "Indique le prix de vente.");
  const u = c.get("user") as any;
  const magasin = u?.role === "admin" && (b.magasin === "Rouen" || b.magasin === "Amiens") ? b.magasin : magUser(c);
  const qte = Math.max(1, Math.min(999, Math.round(Number(b.qte) || 1)));
  const photos = Array.isArray(b.photos) ? b.photos.slice(0, MAX_PHOTOS) : [];
  const [p] = (await sql`INSERT INTO pieces_occasion (magasin, nom, description, etat, prix_cents, achat_ht_cents, qte, emplacement, cree_par)
    VALUES (${magasin}, ${nom}, ${clean(b.description, 3000)}, ${ETATS.includes(b.etat) ? b.etat : clean(b.etat, 60)}, ${prix}, ${cents(b.achat)}, ${qte}, ${clean(b.emplacement, 80).toUpperCase()}, ${u?.prenom ?? ""}) RETURNING *`) as any[];
  let echecs = 0;
  for (const ph of photos) { try { await enregistrerPhoto(p.id, ph); } catch { echecs++; } }
  return c.json({ id: p.id, message: `Pièce ${oc(p.id)} enregistrée (${magasin}).` + (echecs ? ` ${echecs} photo(s) n'ont pas pu être ajoutées.` : "") });
});

app.post("/api/occasions/maj", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const p = await charger(b.id);
  verifierDroit(c, p.magasin);
  const prix = b.prix !== undefined ? cents(b.prix) : p.prix_cents;
  if (!prix) throw new AppError(400, "Prix invalide.");
  const achat = b.achat === undefined ? p.achat_ht_cents : b.achat === "" ? null : cents(b.achat);
  const qte = b.qte !== undefined ? Math.max(0, Math.min(999, Math.round(Number(b.qte) || 0))) : p.qte;
  await sql`UPDATE pieces_occasion SET nom = ${b.nom !== undefined ? clean(b.nom, 200) || p.nom : p.nom}, description = ${b.description !== undefined ? clean(b.description, 3000) : p.description},
    etat = ${b.etat !== undefined ? clean(b.etat, 60) : p.etat}, prix_cents = ${prix}, achat_ht_cents = ${achat}, qte = ${qte},
    emplacement = ${b.emplacement !== undefined ? clean(b.emplacement, 80).toUpperCase() : p.emplacement},
    statut = ${qte === 0 ? "vendu" : "en_stock"}, maj_le = now() WHERE id = ${p.id}`;
  return c.json({ message: "Enregistré." + (p.shopify_product_id ? " La fiche Shopify n'est pas modifiée automatiquement : pense à la mettre à jour si le prix a changé." : "") });
});

app.post("/api/occasions/retirer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const p = await charger(b.id);
  verifierDroit(c, p.magasin);
  await sql`UPDATE pieces_occasion SET statut = 'retire', maj_le = now() WHERE id = ${p.id}`;
  return c.json({ message: `Pièce ${oc(p.id)} retirée.` });
});

app.post("/api/occasions/photo", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const p = await charger(b.id);
  verifierDroit(c, p.magasin);
  await enregistrerPhoto(p.id, b);
  return c.json({ message: "Photo ajoutée." });
});
app.post("/api/occasions/photo/lire", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT mime, data, cle FROM pieces_occasion_photos WHERE id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Photo introuvable.");
  return c.json({ mime: p.mime, data: (await octetsPhoto(p)).toString("base64") });
});
app.post("/api/occasions/photo/supprimer", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT ph.cle, o.magasin FROM pieces_occasion_photos ph JOIN pieces_occasion o ON o.id = ph.piece_id WHERE ph.id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Photo introuvable.");
  verifierDroit(c, p.magasin);
  if (p.cle) await supprimerFichier(p.cle);
  await sql`DELETE FROM pieces_occasion_photos WHERE id = ${Number(b.id)}`;
  return c.json({ message: "Photo retirée." });
});

// Appelé par la caisse quand une ligne « OC#id » est encaissée : le stock baisse, la fiche Shopify est archivée si plus rien.
export async function occasionVendue(id: number, quantite: number) {
  const [p] = (await sql`SELECT * FROM pieces_occasion WHERE id = ${id}`) as any[];
  if (!p) return;
  const reste = Math.max(0, p.qte - Math.max(1, quantite));
  await sql`UPDATE pieces_occasion SET qte = ${reste}, statut = ${reste === 0 ? "vendu" : p.statut}, vendu_le = CASE WHEN ${reste === 0} THEN now() ELSE vendu_le END, maj_le = now() WHERE id = ${id}`;
  if (p.shopify_product_id) {
    try {
      if (reste === 0) await shopifyMutate(`mutation($p: ProductUpdateInput!) { productUpdate(product: $p) { userErrors { message } } }`, { p: { id: p.shopify_product_id, status: "ARCHIVED" } });
      else await stockShopify(p.shopify_product_id, p.magasin, reste);
    } catch { /* Shopify indisponible : à corriger à la main */ }
  }
}

// Stock de la fiche Shopify : disponible uniquement dans la boutique de la pièce.
async function stockShopify(productId: string, magasin: string, quantite: number): Promise<boolean> {
  const P = await shopifyMutate(`query($id: ID!) { product(id: $id) { variants(first: 1) { nodes { inventoryItem { id } } } } }`, { id: productId });
  const inv = P.product?.variants?.nodes?.[0]?.inventoryItem?.id;
  const L = await shopifyMutate(`query { locations(first: 20) { nodes { id name } } }`, {});
  const loc = (L.locations?.nodes ?? []).find((n: any) => String(n.name).toLowerCase().includes(magasin.toLowerCase()));
  if (!inv || !loc) return false;
  await shopifyMutate(`mutation($i: ID!, $l: ID!) { inventoryActivate(inventoryItemId: $i, locationId: $l) { userErrors { message } } }`, { i: inv, l: loc.id }).catch(() => {});
  const q = await shopifyMutate(`mutation($i: InventorySetQuantitiesInput!) { inventorySetQuantities(input: $i) { userErrors { message } } }`, { i: { name: "available", reason: "correction", ignoreCompareQuantity: true, quantities: [{ inventoryItemId: inv, locationId: loc.id, quantity: quantite }] } });
  return !q.inventorySetQuantities.userErrors?.[0]?.message;
}

// Envoie une photo chez Shopify (téléversement), renvoie l'adresse à donner à productCreate.
async function televerserImage(buf: Buffer, mime: string, nom: string): Promise<string> {
  const d = await shopifyMutate(`mutation($i: [StagedUploadInput!]!) { stagedUploadsCreate(input: $i) { stagedTargets { url resourceUrl parameters { name value } } userErrors { message } } }`, { i: [{ filename: nom, mimeType: mime, httpMethod: "POST", resource: "IMAGE" }] });
  const e = d.stagedUploadsCreate.userErrors?.[0]?.message;
  const t = d.stagedUploadsCreate.stagedTargets?.[0];
  if (e || !t) throw new Error(e || "téléversement refusé");
  const fd = new FormData();
  for (const p of t.parameters) fd.append(p.name, p.value);
  fd.append("file", new Blob([new Uint8Array(buf)], { type: mime }), nom);
  const r = await fetch(t.url, { method: "POST", body: fd, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error("téléversement de la photo refusé (" + r.status + ")");
  return t.resourceUrl;
}

function descriptionHtml(p: any) {
  return (p.description ? `<p>${esc(p.description).replace(/\n/g, "<br>")}</p>` : `<p>${esc(p.nom)} d'occasion.</p>`)
    + `<ul>${p.etat ? `<li>État : ${esc(p.etat)}</li>` : ""}<li>Pièce d'occasion contrôlée par nos techniciens</li><li>Disponible en boutique à ${esc(p.magasin)}</li></ul>`;
}

// Fiche produit Shopify en brouillon, dans la collection « Pièces d'occasion » (créée au premier usage), avec les photos.
app.post("/api/occasions/shopify", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const p = await charger(b.id);
  verifierDroit(c, p.magasin);
  if (p.shopify_product_id) throw new AppError(400, "La fiche Shopify existe déjà.");
  try {
    let [par] = (await sql`SELECT valeur FROM parametres WHERE cle = 'occasion_collection_gid'`) as any[];
    let coll: string | undefined = par?.valeur;
    if (!coll) {
      const d = await shopifyMutate(`mutation($i: CollectionInput!) { collectionCreate(input: $i) { collection { id } userErrors { message } } }`, { i: { title: "Pièces d'occasion", descriptionHtml: "<p>Pièces d'occasion contrôlées par TURN Shop.</p>" } });
      const e = d.collectionCreate.userErrors?.[0]?.message;
      if (e) throw new Error(e);
      coll = d.collectionCreate.collection.id as string;
      await sql`INSERT INTO parametres (cle, valeur, maj_le) VALUES ('occasion_collection_gid', ${coll}, now()) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, maj_le = now()`;
    }
    const phs = (await sql`SELECT * FROM pieces_occasion_photos WHERE piece_id = ${p.id} ORDER BY id`) as any[];
    const media: any[] = [];
    let photosKo = 0;
    for (const ph of phs) {
      try { media.push({ originalSource: await televerserImage(await octetsPhoto(ph), ph.mime, `${oc(p.id)}-${ph.id}.jpg`), mediaContentType: "IMAGE", alt: p.nom }); }
      catch { photosKo++; }
    }
    const d2 = await shopifyMutate(`mutation($p: ProductCreateInput!, $m: [CreateMediaInput!]) { productCreate(product: $p, media: $m) { product { id variants(first: 1) { nodes { id } } } userErrors { message } } }`,
      { p: { title: `${p.nom} (occasion)`, descriptionHtml: descriptionHtml(p), status: "DRAFT", productType: "Pièce d'occasion", vendor: "TURN Shop", tags: ["occasion", "pièce d'occasion", p.magasin], collectionsToJoin: [coll] }, m: media.length ? media : null });
    const e2 = d2.productCreate.userErrors?.[0]?.message;
    if (e2) throw new Error(e2);
    const prod = d2.productCreate.product;
    const vid = prod.variants.nodes[0]?.id;
    if (vid) {
      const d3 = await shopifyMutate(`mutation($p: ID!, $v: [ProductVariantsBulkInput!]!) { productVariantsBulkUpdate(productId: $p, variants: $v) { userErrors { message } } }`, { p: prod.id, v: [{ id: vid, price: (p.prix_cents / 100).toFixed(2), inventoryItem: { tracked: true } }] });
      const e3 = d3.productVariantsBulkUpdate.userErrors?.[0]?.message;
      if (e3) throw new Error(e3);
    }
    let dispo = "";
    try { dispo = (await stockShopify(prod.id, p.magasin, p.qte)) ? ` Stock : ${p.qte} à ${p.magasin}.` : ""; } catch { /* droit locations manquant : le stock se règle à la main */ }
    const admin = `https://${(Bun.env.SHOPIFY_STORE_DOMAIN ?? "").replace(/^https?:\/\//, "")}/admin/products/${String(prod.id).split("/").pop()}`;
    await sql`UPDATE pieces_occasion SET shopify_product_id = ${prod.id}, shopify_url = ${admin}, maj_le = now() WHERE id = ${p.id}`;
    return c.json({ message: `Fiche Shopify créée en brouillon dans la collection « Pièces d'occasion » (${media.length} photo${media.length > 1 ? "s" : ""}).` + (photosKo ? ` ${photosKo} photo(s) n'ont pas pu partir.` : "") + dispo + " Vérifie-la puis publie-la.", url: admin });
  } catch (e: any) {
    throw new AppError(400, "Shopify : " + (e?.message ?? e) + " (si c'est un problème de droits, l'app doit avoir le droit d'écrire les produits et les fichiers).");
  }
});
