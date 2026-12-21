import { app } from "../app";
import { sql } from "../db";
// Doit passer après la protection /api/* (voir auth.ts).
import "./auth";
import { AppError, clean } from "../util";

// Produits rapides de la caisse : liste choisie (vraies références Shopify) ou, par défaut, les plus vendus.
async function choisis() {
  const [r] = (await sql`SELECT valeur FROM reglages WHERE cle = 'caisse_produits_rapides'`) as any[];
  if (!r) return null;
  try {
    const l = JSON.parse(r.valeur);
    return Array.isArray(l) ? l : null;
  } catch {
    return null;
  }
}

app.post("/api/caisse/produits-rapides", async (c) => {
  const b = await c.req.json();
  if (b.produits === null) {
    await sql`DELETE FROM reglages WHERE cle = 'caisse_produits_rapides'`;
    return c.json({ ok: true });
  }
  if (!Array.isArray(b.produits)) throw new AppError(400, "Liste invalide");
  const l = b.produits
    .slice(0, 6)
    .map((f: any) => ({ variantId: clean(f.variantId, 120), libelle: clean(f.libelle, 160), prixCents: Math.max(0, Math.round(Number(f.prixCents) || 0)), sku: clean(f.sku, 80), barcode: clean(f.barcode, 80) }))
    .filter((f: any) => f.variantId && f.libelle);
  await sql`INSERT INTO reglages (cle, valeur) VALUES ('caisse_produits_rapides', ${JSON.stringify(l)}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
  return c.json({ ok: true });
});

// Produits les plus vendus en caisse (vraies références Shopify : la vente débite le stock de la variante).
app.get("/api/caisse/top-produits", async (c) => {
  const ch = await choisis();
  if (ch) {
    const o2 = [];
    for (const x of ch) {
      const [e] = (await sql`SELECT emplacement FROM emplacements_produits WHERE variant_id = ${x.variantId} AND emplacement <> ''`) as any[];
      o2.push({ ...x, emplacement: e?.emplacement || "" });
    }
    return c.json({ produits: o2, perso: true });
  }
  const l = (await sql`
    SELECT vl.shopify_variant_id AS variant_id, (array_agg(vl.libelle ORDER BY v.id DESC))[1] AS libelle,
           (array_agg(vl.prix_unitaire_cents ORDER BY v.id DESC))[1] AS prix_cents,
           (array_agg(vl.sku ORDER BY v.id DESC))[1] AS sku, (array_agg(vl.barcode ORDER BY v.id DESC))[1] AS barcode,
           sum(vl.quantite)::int AS qte
    FROM vente_lignes vl JOIN ventes v ON v.id = vl.vente_id
    WHERE vl.shopify_variant_id IS NOT NULL AND vl.shopify_variant_id <> ''
      AND v.cree_le > now() - interval '120 days'
      AND (vl.series IS NULL OR vl.series::text IN ('[]', 'null', ''))
      AND vl.prix_unitaire_cents > 0
    GROUP BY vl.shopify_variant_id ORDER BY qte DESC LIMIT 6`) as any[];
  const out = [];
  for (const x of l) {
    const [e] = (await sql`SELECT emplacement FROM emplacements_produits WHERE variant_id = ${x.variant_id} AND emplacement <> ''`) as any[];
    out.push({ variantId: x.variant_id, libelle: x.libelle, prixCents: x.prix_cents, sku: x.sku || "", barcode: x.barcode || "", emplacement: e?.emplacement || "", qte: x.qte });
  }
  return c.json({ produits: out, perso: false });
});
