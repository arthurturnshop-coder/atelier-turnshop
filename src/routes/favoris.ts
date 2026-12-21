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
