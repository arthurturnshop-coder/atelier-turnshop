import { app } from "../app";
import { sql } from "../db";
// Doit passer après la protection /api/* (voir auth.ts).
import "./auth";
import { AppError, clean, exigeAdmin } from "../util";

await sql`CREATE TABLE IF NOT EXISTS prestations (id SERIAL PRIMARY KEY, nom TEXT NOT NULL, prix_cents INT NOT NULL DEFAULT 0, avec_piece BOOLEAN NOT NULL DEFAULT false, piece_aide TEXT NOT NULL DEFAULT '', actif BOOLEAN NOT NULL DEFAULT true, cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`ALTER TABLE prestations ADD COLUMN IF NOT EXISTS qte_seuil INT NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS qte_remise_cents INT NOT NULL DEFAULT 0`;
await sql`ALTER TABLE prestations ADD COLUMN IF NOT EXISTS raccourci TEXT NOT NULL DEFAULT ''`;
await sql`CREATE TABLE IF NOT EXISTS prestation_options (id SERIAL PRIMARY KEY, prestation_id INT NOT NULL REFERENCES prestations(id) ON DELETE CASCADE, nom TEXT NOT NULL, prix_cents INT NOT NULL DEFAULT 0, type TEXT NOT NULL DEFAULT 'piece' CHECK (type IN ('piece','main_oeuvre')), cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
const [{ n }] = (await sql`SELECT count(*)::int AS n FROM prestations`) as any[];
if (n === 0) await sql`INSERT INTO prestations (nom, prix_cents, avec_piece, piece_aide) VALUES ('Pneu + pose', 3000, true, 'pneu')`;

// Prestations de la page « Tarifs de réparation » du site (création unique ; les prix à fourchette sont au plus bas, à ajuster au devis).
{
  const [tub] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_tubeless_av_ar'`) as any[];
  if (!tub) {
    const [ex] = (await sql`SELECT id, prix_cents FROM prestations WHERE lower(nom) = 'pneu tubeless'`) as any[];
    const prix = ex?.prix_cents ?? 3000;
    if (ex) await sql`UPDATE prestations SET nom = 'Pneu tubeless (avant)' WHERE id = ${ex.id}`;
    const noms: [string, number][] = [["Pneu tubeless (avant)", prix], ["Pneu tubeless (arrière)", prix], ["Pneu tubeless (avant + arrière)", prix * 2]];
    for (const [nom, pr] of noms) {
      const [e2] = (await sql`SELECT id FROM prestations WHERE lower(nom) = lower(${nom})`) as any[];
      let id = e2?.id;
      if (!id) [{ id }] = (await sql`INSERT INTO prestations (nom, prix_cents, avec_piece, piece_aide) VALUES (${nom}, ${pr}, true, 'le pneu tubeless') RETURNING id`) as any[];
      if (!nom.includes("+")) {
        const [o] = (await sql`SELECT 1 FROM prestation_options WHERE prestation_id = ${id} AND nom LIKE 'Faire aussi%'`) as any[];
        if (!o) await sql`INSERT INTO prestation_options (prestation_id, nom, prix_cents, type) VALUES (${id}, ${nom.includes("avant)") ? "Faire aussi l'arrière (avant + arrière)" : "Faire aussi l'avant (avant + arrière)"}, ${prix}, 'main_oeuvre')`;
      }
    }
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_tubeless_av_ar', '1') ON CONFLICT (cle) DO NOTHING`;
  }
  const [av2] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_av_ar_pneus_freins'`) as any[];
  if (!av2) {
    // Pneus : une prestation avant, une arrière, une avant + arrière ; option "faire aussi l'autre".
    for (const base of ["Pneu à chambre", "Pneu plein", "Chambre à air"]) {
      const [ex] = (await sql`SELECT id, prix_cents, piece_aide FROM prestations WHERE lower(nom) = lower(${base})`) as any[];
      if (!ex) continue;
      const pr = ex.prix_cents, aide = ex.piece_aide ?? "";
      await sql`UPDATE prestations SET nom = ${base + " (avant)"} WHERE id = ${ex.id}`;
      const ids: Record<string, number> = { av: ex.id };
      for (const [k, nom, prix] of [["ar", base + " (arrière)", pr], ["both", base + " (avant + arrière)", pr * 2]] as [string, string, number][]) {
        const [e2] = (await sql`SELECT id FROM prestations WHERE lower(nom) = lower(${nom})`) as any[];
        ids[k] = e2?.id ?? (await sql`INSERT INTO prestations (nom, prix_cents, avec_piece, piece_aide) VALUES (${nom}, ${prix}, true, ${aide}) RETURNING id`)[0].id;
      }
      await sql`INSERT INTO prestation_options (prestation_id, nom, prix_cents, type) VALUES (${ids.av}, ${"Faire aussi l'arrière (avant + arrière)"}, ${pr}, 'main_oeuvre'), (${ids.ar}, ${"Faire aussi l'avant (avant + arrière)"}, ${pr}, 'main_oeuvre')`;
    }
    // Freins : déjà « (avant ou arrière) » et « (avant + arrière) » : option = différence de prix.
    const un = (await sql`SELECT id, nom, prix_cents FROM prestations WHERE nom LIKE '%(avant ou arrière)'`) as any[];
    for (const u of un) {
      const deux = (await sql`SELECT prix_cents FROM prestations WHERE nom = ${u.nom.replace("(avant ou arrière)", "(avant + arrière)")}`) as any[];
      if (!deux.length) continue;
      const diff = Math.max(0, deux[0].prix_cents - u.prix_cents);
      await sql`INSERT INTO prestation_options (prestation_id, nom, prix_cents, type) VALUES (${u.id}, ${"Faire aussi l'autre (avant + arrière)"}, ${diff}, 'main_oeuvre')`;
    }
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_av_ar_pneus_freins', '1') ON CONFLICT (cle) DO NOTHING`;
  }
  // Freins : « (avant ou arrière) » devient deux prestations distinctes « (avant) » et « (arrière) » (création unique).
  const [fr2] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_freins_avant_arriere_separes'`) as any[];
  if (!fr2) {
    const un2 = (await sql`SELECT id, nom, prix_cents, avec_piece, piece_aide FROM prestations WHERE nom LIKE '%(avant ou arrière)'`) as any[];
    for (const u of un2) {
      const base = u.nom.replace(" (avant ou arrière)", "");
      const nomAv = base + " (avant)", nomAr = base + " (arrière)", nomDeux = base + " (avant + arrière)";
      await sql`UPDATE prestations SET nom = ${nomAv} WHERE id = ${u.id}`;
      let [ar] = (await sql`SELECT id FROM prestations WHERE lower(nom) = lower(${nomAr})`) as any[];
      if (!ar) [ar] = (await sql`INSERT INTO prestations (nom, prix_cents, avec_piece, piece_aide) VALUES (${nomAr}, ${u.prix_cents}, ${u.avec_piece}, ${u.piece_aide}) RETURNING id`) as any[];
      const [dx] = (await sql`SELECT prix_cents FROM prestations WHERE lower(nom) = lower(${nomDeux})`) as any[];
      const diff = Math.max(0, (dx?.prix_cents ?? u.prix_cents * 2) - u.prix_cents);
      await sql`DELETE FROM prestation_options WHERE prestation_id = ${u.id} AND nom LIKE 'Faire aussi%'`;
      await sql`INSERT INTO prestation_options (prestation_id, nom, prix_cents, type) VALUES (${u.id}, ${"Faire aussi l'arrière (avant + arrière)"}, ${diff}, 'main_oeuvre'), (${ar.id}, ${"Faire aussi l'avant (avant + arrière)"}, ${diff}, 'main_oeuvre')`;
    }
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_freins_avant_arriere_separes', '1') ON CONFLICT (cle) DO NOTHING`;
  }
  // Raccourci « + valve tubeless 3,90 € » sur chaque prestation pneu tubeless (création unique).
  const [vt] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_option_valve_tubeless'`) as any[];
  if (!vt) {
    const tubs = (await sql`SELECT id FROM prestations WHERE lower(nom) LIKE 'pneu tubeless%'`) as any[];
    for (const t of tubs) {
      const [o] = (await sql`SELECT 1 FROM prestation_options WHERE prestation_id = ${t.id} AND lower(nom) LIKE '%valve%'`) as any[];
      if (!o) await sql`INSERT INTO prestation_options (prestation_id, nom, prix_cents, type) VALUES (${t.id}, 'Valve tubeless', 390, 'piece')`;
    }
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_option_valve_tubeless', '1') ON CONFLICT (cle) DO NOTHING`;
  }
  const [dgn] = (await sql`SELECT 1 FROM prestations WHERE lower(nom) = 'diagnostic'`) as any[];
  if (!dgn) await sql`INSERT INTO prestations (nom, prix_cents, avec_piece, piece_aide) VALUES ('Diagnostic', 1500, false, '')`;
  const [dejaFait] = (await sql`SELECT 1 FROM reglages WHERE cle = 'seed_prestations_tarifs_site'`) as any[];
  if (!dejaFait) {
    const L: [string, number, string][] = [
      ["Révision complète", 3990, ""], ["Express pneus et freins (supplément)", 1000, ""],
      ["Chambre à air", 2500, "la chambre à air"], ["Pneu à chambre", 2500, "le pneu"], ["Pneu tubeless", 3000, "le pneu tubeless"], ["Pneu plein", 3000, "le pneu plein"], ["Valve tubeless", 1500, "la valve tubeless"],
      ["Réglage / nettoyage frein (avant)", 1500, ""], ["Réglage / nettoyage frein (arrière)", 1500, ""], ["Réglage / nettoyage frein (avant + arrière)", 2000, ""],
      ["Purge de frein (avant)", 2000, ""], ["Purge de frein (arrière)", 2000, ""], ["Purge de frein (avant + arrière)", 3000, ""],
      ["Plaquettes de frein, pose (avant)", 1500, "les plaquettes"], ["Plaquettes de frein, pose (arrière)", 1500, "les plaquettes"], ["Plaquettes de frein, pose (avant + arrière)", 2000, "les plaquettes"],
      ["Disque de frein, pose (avant)", 1700, "le disque"], ["Disque de frein, pose (arrière)", 1700, "le disque"], ["Disque de frein, pose (avant + arrière)", 2400, "le disque"],
      ["Levier de frein mécanique, pose (D ou G)", 2000, "le levier de frein"], ["Câble de frein, pose", 1500, "le câble de frein"],
      ["Diagnostic batterie", 4900, ""], ["Pose éclairage LED", 2000, "l'éclairage LED"], ["Pose gâchette", 2500, "la gâchette"], ["Câble data, pose", 2500, "le câble data"],
      ["Pose câble moteur", 8000, "le câble moteur"], ["Pose kit contrôleur", 8000, "le kit contrôleur"],
      ["Roulement roue non motrice", 3000, "le roulement"], ["Réglage jeu de colonne", 1900, ""], ["Pose garde-boue", 1900, "le garde-boue"], ["Nettoyage trottinette", 3000, ""],
      ["Main-d'œuvre (taux horaire)", 6000, ""],
    ];
    for (const [nom, prix, aide] of L) {
      const [ex] = (await sql`SELECT 1 FROM prestations WHERE lower(nom) = lower(${nom})`) as any[];
      if (!ex) await sql`INSERT INTO prestations (nom, prix_cents, avec_piece, piece_aide) VALUES (${nom}, ${prix}, ${aide !== ""}, ${aide})`;
    }
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('seed_prestations_tarifs_site', '1') ON CONFLICT (cle) DO NOTHING`;
  }
}

// Raccourcis (F1, P2…) : lettre de la famille + numéro. Ne touche jamais un raccourci déjà donné.
const famLettre = (nom: string) => { const n = nom.toLowerCase();
  if (/frein|plaquette|disque|purge|levier/.test(n)) return "F";
  if (/pneu|chambre|valve|roulement|roue/.test(n)) return "P";
  if (/batterie|data|moteur|contr|gâchette|gachette|éclairage|eclairage|led/.test(n)) return "E";
  if (/colonne|garde-boue|boue/.test(n)) return "M";
  return "D"; };
export async function attribuerRaccourcis() {
  const rows = (await sql`SELECT id, nom, raccourci FROM prestations ORDER BY id`) as any[];
  const pris = new Set(rows.map((r) => String(r.raccourci).toUpperCase()).filter(Boolean));
  for (const r of rows) {
    if (r.raccourci) continue;
    const L = famLettre(r.nom);
    let i = 1; while (pris.has(L + i)) i++;
    pris.add(L + i);
    await sql`UPDATE prestations SET raccourci = ${L + i} WHERE id = ${r.id}`;
  }
}
await attribuerRaccourcis();

// Le tarif avant + arrière contient déjà la remise : on supprime la remise automatique « plusieurs prestations » (une seule fois ; réactivable dans Paramètres).
{
  const [f] = (await sql`SELECT 1 FROM reglages WHERE cle = 'multi_remise_supprimee'`) as any[];
  if (!f) {
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('multi_remise_cents', '0') ON CONFLICT (cle) DO UPDATE SET valeur = '0'`;
    await sql`INSERT INTO reglages (cle, valeur) VALUES ('multi_remise_supprimee', '1') ON CONFLICT (cle) DO NOTHING`;
  }
}

// Remise "plusieurs prestations" : X € dès N prestations, jamais cumulée avec une offre.
export async function lireMulti() {
  const rows = (await sql`SELECT cle, valeur FROM reglages WHERE cle IN ('multi_seuil', 'multi_remise_cents')`) as any[];
  const m: Record<string, string> = {};
  for (const r of rows) m[r.cle] = r.valeur;
  return { seuil: Math.max(2, Number(m.multi_seuil ?? 2) || 2), remiseCents: Math.max(0, Number(m.multi_remise_cents ?? 0) || 0) };
}

export async function remiseMulti(lignes: { type: string; quantite: number; libelle?: string }[], brutCents: number) {
  const m = await lireMulti();
  const mo = lignes.filter((l) => l.type === "main_oeuvre");
  const nb = mo.reduce((s, l) => s + l.quantite, 0);
  let best = nb >= m.seuil ? m.remiseCents : 0;
  // Conditions propres à une prestation : dès N fois la même prestation, X € de remise.
  const ps = (await sql`SELECT nom, qte_seuil, qte_remise_cents FROM prestations WHERE actif = true AND qte_seuil > 0 AND qte_remise_cents > 0`) as any[];
  for (const p of ps) {
    const q = mo.filter((l) => (l.libelle ?? "").trim().toLowerCase() === p.nom.trim().toLowerCase()).reduce((s, l) => s + l.quantite, 0);
    if (q >= p.qte_seuil) best = Math.max(best, p.qte_remise_cents);
  }
  return Math.min(best, brutCents);
}

const versPresta = (r: any) => ({ id: r.id, nom: r.nom, prixCents: r.prix_cents, avecPiece: r.avec_piece === true, qteSeuil: r.qte_seuil ?? 0, qteRemiseCents: r.qte_remise_cents ?? 0, pieceAide: r.piece_aide ?? "", raccourci: r.raccourci ?? "", actif: r.actif === true });

app.get("/api/prestations", async (c) => {
  const rows = (await sql`SELECT * FROM prestations ORDER BY nom`) as any[];
  const opts = (await sql`SELECT id, prestation_id, nom, prix_cents, type FROM prestation_options ORDER BY id`) as any[];
  const us = (await sql`SELECT libelle, count(*)::int AS n FROM devis_lignes WHERE type = 'main_oeuvre' AND libelle IN (SELECT nom FROM prestations) GROUP BY libelle`) as any[];
  const usage = new Map(us.map((u) => [u.libelle, u.n]));
  return c.json({ prestations: rows.map((r) => ({ ...versPresta(r), usage: usage.get(r.nom) ?? 0, options: opts.filter((o) => o.prestation_id === r.id).map((o) => ({ id: o.id, nom: o.nom, prixCents: o.prix_cents, type: o.type })) })), multi: await lireMulti() });
});

app.post("/api/prestations", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const nom = clean(b.nom, 120);
  if (!nom) throw new AppError(400, "Le nom de la prestation est obligatoire.");
  const prix = Math.max(0, Math.round((Number(String(b.prix ?? "0").replace(",", ".")) || 0) * 100));
  const avecPiece = b.avecPiece === true;
  const aide = clean(b.pieceAide, 60);
  const qs = Math.max(0, Math.min(20, Math.round(Number(b.qteSeuil) || 0)));
  const qr = Math.max(0, Math.round((Number(String(b.qteRemise ?? "0").replace(",", ".")) || 0) * 100));
  const id = Number(b.id);
  const rac = clean(b.raccourci, 8).replace(/\s+/g, "").toUpperCase();
  if (rac) { const [dj] = (await sql`SELECT id FROM prestations WHERE upper(raccourci) = ${rac} AND id <> ${id > 0 ? id : 0}`) as any[]; if (dj) throw new AppError(409, `Le raccourci ${rac} est déjà pris par une autre prestation.`); }
  if (id > 0) await sql`UPDATE prestations SET nom = ${nom}, prix_cents = ${prix}, avec_piece = ${avecPiece}, piece_aide = ${aide}, qte_seuil = ${qs}, qte_remise_cents = ${qr}, raccourci = ${rac} WHERE id = ${id}`;
  else await sql`INSERT INTO prestations (nom, prix_cents, avec_piece, piece_aide, qte_seuil, qte_remise_cents, raccourci) VALUES (${nom}, ${prix}, ${avecPiece}, ${aide}, ${qs}, ${qr}, ${rac})`;
  await attribuerRaccourcis();
  return c.json({ message: "Prestation enregistrée." });
});

// Options d'une prestation (ex : valve tubeless pour "Pneu + pose") : proposées au client et à l'atelier.
app.post("/api/prestations/option", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const nom = clean(b.nom, 120);
  if (!nom) throw new AppError(400, "Donne un nom à l'option.");
  const [p] = (await sql`SELECT id FROM prestations WHERE id = ${Number(b.prestationId)}`) as any[];
  if (!p) throw new AppError(404, "Prestation introuvable.");
  const prix = Math.max(0, Math.round((Number(String(b.prix ?? "0").replace(",", ".")) || 0) * 100));
  await sql`INSERT INTO prestation_options (prestation_id, nom, prix_cents, type) VALUES (${p.id}, ${nom}, ${prix}, ${b.type === "main_oeuvre" ? "main_oeuvre" : "piece"})`;
  return c.json({ message: "Option ajoutée." });
});

app.post("/api/prestations/option/supprimer", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM prestation_options WHERE id = ${Number(b.id)}`;
  return c.json({ message: "Option retirée." });
});

app.post("/api/prestations/etat", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  await sql`UPDATE prestations SET actif = ${b.actif === true} WHERE id = ${Number(b.id)}`;
  return c.json({ message: "Prestation mise à jour." });
});

app.post("/api/prestations/supprimer", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM prestations WHERE id = ${Number(b.id)}`;
  return c.json({ message: "Prestation supprimée." });
});

app.post("/api/reglages/multi", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const seuil = Math.max(2, Math.min(10, Math.round(Number(b.seuil) || 2)));
  const cents = Math.max(0, Math.round((Number(String(b.remise ?? "0").replace(",", ".")) || 0) * 100));
  for (const [k, v] of [["multi_seuil", String(seuil)], ["multi_remise_cents", String(cents)]]) {
    await sql`INSERT INTO reglages (cle, valeur) VALUES (${k}, ${v}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur`;
  }
  return c.json({ message: "Remise enregistrée." });
});

// Upsells : quand une prestation (ou un produit contenant un mot / un SKU) est sur le devis, l'atelier propose un complément.
await sql`CREATE TABLE IF NOT EXISTS upsells (id SERIAL PRIMARY KEY, prestation_id INT REFERENCES prestations(id) ON DELETE CASCADE, motcle TEXT NOT NULL DEFAULT '', nom TEXT NOT NULL, prix_cents INT NOT NULL DEFAULT 0, type TEXT NOT NULL DEFAULT 'piece', message TEXT NOT NULL DEFAULT '', actif BOOLEAN NOT NULL DEFAULT true, cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;

app.get("/api/upsells", async (c) => {
  const rows = (await sql`SELECT u.id, u.prestation_id, p.nom AS prestation_nom, u.motcle, u.nom, u.prix_cents, u.type, u.message, u.actif FROM upsells u LEFT JOIN prestations p ON p.id = u.prestation_id ORDER BY u.id`) as any[];
  return c.json({ upsells: rows.map((r) => ({ id: r.id, sourceType: r.prestation_id ? "prestation" : "produit", sourceNom: r.prestation_nom ?? "", motcle: r.motcle, nom: r.nom, prixCents: r.prix_cents, type: r.type, message: r.message, actif: r.actif })) });
});

app.post("/api/upsells", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const nom = clean(b.nom, 120), motcle = clean(b.motcle, 80), message = clean(b.message, 200);
  const pid = Number(b.prestationId) || 0;
  if (!nom) throw new AppError(400, "Donne un nom à l'upsell (ce qui sera proposé au client).");
  if (!pid && !motcle) throw new AppError(400, "Choisis une prestation, ou écris un mot du produit (ou son SKU).");
  if (pid && motcle) throw new AppError(400, "Une seule source : une prestation OU un mot de produit.");
  if (pid) {
    const [p] = (await sql`SELECT id FROM prestations WHERE id = ${pid}`) as any[];
    if (!p) throw new AppError(404, "Prestation introuvable.");
  }
  const prix = Math.max(0, Math.round((Number(String(b.prix ?? "0").replace(",", ".")) || 0) * 100));
  await sql`INSERT INTO upsells (prestation_id, motcle, nom, prix_cents, type, message) VALUES (${pid || null}, ${motcle}, ${nom}, ${prix}, ${b.type === "main_oeuvre" ? "main_oeuvre" : "piece"}, ${message})`;
  return c.json({ message: "Upsell ajouté." });
});

app.post("/api/upsells/etat", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  await sql`UPDATE upsells SET actif = ${b.actif === true} WHERE id = ${Number(b.id)}`;
  return c.json({ message: "OK" });
});

app.post("/api/upsells/supprimer", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM upsells WHERE id = ${Number(b.id)}`;
  return c.json({ message: "Supprimé." });
});
