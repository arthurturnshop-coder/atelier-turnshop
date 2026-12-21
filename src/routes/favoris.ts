import { app } from "../app";
import { sql } from "../db";
// Doit passer après la protection /api/* (voir auth.ts).
import "./auth";
import { AppError, clean } from "../util";

// Accès rapide de la caisse : 6 favoris (libellé + prix), partagés par les deux boutiques.
const DEFAUT = [
  { libelle: "Chambre à air 10x2.125 valve droite (Xiaomi M365)", prixCents: 1500 },
  { libelle: "Diagnostic", prixCents: 1500 },
  { libelle: "Révision complète", prixCents: 3990 },
  { libelle: "Main-d'œuvre (1 h)", prixCents: 6000 },
  { libelle: "Pose gâchette", prixCents: 2500 },
  { libelle: "Pose pneu tubeless (arrière)", prixCents: 3000 },
];

async function lire() {
  const [r] = (await sql`SELECT valeur FROM reglages WHERE cle = 'caisse_favoris'`) as any[];
  if (!r) return DEFAUT;
  try {
    const l = JSON.parse(r.valeur);
    return Array.isArray(l) ? l : DEFAUT;
  } catch {
    return DEFAUT;
  }
}

app.get("/api/caisse/favoris", async (c) => c.json({ favoris: await lire() }));

app.post("/api/caisse/favoris", async (c) => {
  const b = await c.req.json();
  if (!Array.isArray(b.favoris)) throw new AppError(400, "Liste invalide");
  const l = b.favoris
    .slice(0, 6)
    .map((f: any) => ({ libelle: clean(f.libelle, 120), prixCents: Math.max(0, Math.round(Number(f.prixCents) || 0)) }))
    .filter((f: any) => f.libelle);
  await sql`INSERT INTO reglages (cle, valeur) VALUES ('caisse_favoris', ${JSON.stringify(l)}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
  return c.json({ favoris: l });
});

// Produits les plus vendus en caisse (vraies références Shopify : la vente débite le stock de la variante).
app.get("/api/caisse/top-produits", async (c) => {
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
  return c.json({ produits: out });
});
