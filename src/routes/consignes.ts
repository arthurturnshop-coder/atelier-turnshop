import { app } from "../app";
import { CONSIGNES } from "../config";
import { sql } from "../db";
import { FIDELITE_QUERY, shopifyRead } from "../shopify";
import { clean, exigeAdmin, magDe } from "../util";

// ---------- Consignes, chiffres, fidélité ----------
app.get("/api/consignes", async (c) => {
  const rows = await sql`SELECT cle, texte FROM consignes`;
  const out: Record<string, string> = {};
  for (const k of CONSIGNES) out[k] = "";
  for (const r of rows as any[]) if (CONSIGNES.includes(r.cle)) out[r.cle] = r.texte;
  return c.json(out);
});

app.post("/api/consignes", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  for (const k of CONSIGNES) {
    if (typeof b[k] !== "string") continue;
    const texte = clean(b[k], 600);
    await sql`INSERT INTO consignes (cle, texte, maj_le) VALUES (${k}, ${texte}, now())
      ON CONFLICT (cle) DO UPDATE SET texte = EXCLUDED.texte, maj_le = now()`;
  }
  return c.json({ message: "Consignes enregistrées." });
});

app.get("/api/chiffres", async (c) => {
  const [recues] = await sql`SELECT count(*)::int AS n FROM reparations WHERE date_depot = CURRENT_DATE AND supprime_le IS NULL AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const [encours] = await sql`SELECT count(*)::int AS n FROM reparations WHERE statut <> 'récupéré' AND supprime_le IS NULL AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const [pretes] = await sql`SELECT count(*)::int AS n FROM reparations WHERE statut = 'prêt' AND supprime_le IS NULL AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const [recup] = await sql`SELECT count(*)::int AS n FROM reparations WHERE statut = 'récupéré' AND maj_le::date = CURRENT_DATE AND supprime_le IS NULL AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const [repar] = await sql`SELECT count(*)::int AS n FROM reparations WHERE supprime_le IS NULL AND ((pret_le AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date OR (pret_le IS NULL AND statut = 'récupéré' AND (maj_le AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date)) AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const [clients] = await sql`SELECT count(*)::int AS n FROM clients WHERE cree_le::date = CURRENT_DATE`;
  const [avis] = await sql`SELECT count(*)::int AS n FROM reparations WHERE avis_statut = 'programme' AND supprime_le IS NULL AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const [ca] = await sql`SELECT COALESCE(sum(total_cents), 0)::int AS n FROM ventes WHERE cree_le::date = CURRENT_DATE AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const [mois] = await sql`SELECT COALESCE(sum(total_cents + acompte_deduit_cents), 0)::int AS n FROM ventes WHERE type = 'vente' AND date_trunc('month', cree_le AT TIME ZONE 'Europe/Paris') = date_trunc('month', now() AT TIME ZONE 'Europe/Paris') AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`;
  const payJ = (await sql`SELECT p.moyen, COALESCE(v.type, 'vente') AS type, sum(p.montant_cents)::int AS n FROM vente_paiements p JOIN ventes v ON v.id = p.vente_id
    WHERE (v.cree_le AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date AND (${magDe(c)}::text IS NULL OR v.magasin IS NULL OR v.magasin = ${magDe(c)}) GROUP BY p.moyen, COALESCE(v.type, 'vente')`) as any[];
  const rembJ = (await sql`SELECT rb.moyen, sum(rb.montant_cents)::int AS n FROM remboursements rb LEFT JOIN reparations r ON r.id = rb.reparation_id
    WHERE (rb.cree_le AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date AND (${magDe(c)}::text IS NULL OR COALESCE(rb.magasin, r.magasin) IS NULL OR COALESCE(rb.magasin, r.magasin) = ${magDe(c)}) GROUP BY rb.moyen`) as any[];
  const [nbJ] = (await sql`SELECT count(*) FILTER (WHERE COALESCE(type, 'vente') = 'vente')::int AS nb, count(*) FILTER (WHERE type = 'acompte')::int AS nba,
      COALESCE(sum(total_cents + acompte_deduit_cents) FILTER (WHERE COALESCE(type, 'vente') = 'vente'), 0)::int AS ca
    FROM ventes WHERE (cree_le AT TIME ZONE 'Europe/Paris')::date = (now() AT TIME ZONE 'Europe/Paris')::date AND (${magDe(c)}::text IS NULL OR magasin IS NULL OR magasin = ${magDe(c)})`) as any[];
  const parMoyen: Record<string, number> = { carte: 0, especes: 0, virement: 0, en_ligne: 0, bon_achat: 0 };
  let dontAcomptes = 0;
  for (const p of payJ) { parMoyen[p.moyen] = (parMoyen[p.moyen] ?? 0) + p.n; if (p.type === "acompte" && p.moyen !== "bon_achat") dontAcomptes += p.n; }
  const rembParMoyen: Record<string, number> = {};
  for (const r of rembJ) rembParMoyen[r.moyen] = (rembParMoyen[r.moyen] ?? 0) + r.n;
  const encaisseBrut = parMoyen.carte + parMoyen.especes + parMoyen.virement + parMoyen.en_ligne;
  const rembourse = (rembParMoyen.carte ?? 0) + (rembParMoyen.especes ?? 0) + (rembParMoyen.virement ?? 0);
  return c.json({
    caMoisCents: mois.n,
    receptionsAujourdhui: recues.n,
    enCours: encours.n,
    pretesARendre: pretes.n,
    recuperees: recup.n,
    reparees: repar.n,
    nouveauxClients: clients.n,
    avisProgrammes: avis.n,
    caCaisseCents: ca.n,
    jour: { parMoyen, rembParMoyen, encaisseBrutCents: encaisseBrut, rembourseCents: rembourse, encaisseNetCents: encaisseBrut - rembourse, dontAcomptesCents: dontAcomptes, nbVentes: nbJ.nb, nbAcomptes: nbJ.nba, caFactureCents: nbJ.ca },
  });
});

// Chiffre d'affaires d'un client : ventes/factures de l'atelier (acompte déduit réintégré) + total dépensé côté Shopify (boutique et web).
app.get("/api/clients/ca", async (c) => {
  const id = Number(c.req.query("id"));
  if (!(id > 0)) return c.json({ atelierCents: 0, nb: 0 });
  const [a] = (await sql`SELECT COALESCE(sum(total_cents + acompte_deduit_cents), 0)::int AS ca, count(*)::int AS nb, max(cree_le) AS derniere FROM ventes WHERE client_id = ${id} AND type = 'vente'`) as any[];
  let shopifyCents: number | null = null;
  try {
    const [cl] = (await sql`SELECT email, telephone, shopify_id FROM clients WHERE id = ${id}`) as any[];
    const q = cl?.shopify_id ? `id:${String(cl.shopify_id).split("/").pop()}` : cl?.email ? `email:${clean(cl.email, 120)}` : "";
    if (q) {
      const d = await shopifyRead(`query($q: String!) { customers(first: 1, query: $q) { nodes { amountSpent { amount } } } }`, { q });
      const n = d?.customers?.nodes?.[0];
      if (n) shopifyCents = Math.round(Number(n.amountSpent?.amount ?? 0) * 100);
    }
  } catch { /* Shopify indisponible : on affiche seulement l'atelier */ }
  let cagnotteEuros = 0;
  try { cagnotteEuros = (await (await import("./caisse")).soldeFidelite(id)).disponibleEuros; } catch { /* ignoré */ }
  return c.json({ atelierCents: a.ca, nb: a.nb, derniere: a.derniere, shopifyCents, cagnotteEuros });
});

app.get("/api/fidelite", async (c) => {
  try {
    const id = Number(c.req.query("id"));
    if (!(id > 0)) return c.json({ trouve: false });
    const [client] = await sql`SELECT email, telephone FROM clients WHERE id = ${id}`;
    if (!client) return c.json({ trouve: false });
    const email = clean(client.email, 120);
    const phone = clean(client.telephone, 40).replace(/\s/g, "");
    const q = email ? `email:${email}` : phone ? `phone:${phone}` : "";
    if (!q) return c.json({ trouve: false });
    const data = await shopifyRead(FIDELITE_QUERY, { q });
    const node = data?.customers?.nodes?.[0];
    if (!node) return c.json({ trouve: false });
    const points = Number(node.points?.value ?? 0);
    return c.json({ points, euros: Math.floor(points / 100) * 5, trouve: true });
  } catch (e: any) {
    console.log(JSON.stringify({ event: "fidelite", message: String(e?.message ?? e).slice(0, 300) }));
    return c.json({ trouve: false });
  }
});

// Rattrapage : demande d'avis pour les clients récupérés récemment qui n'en ont jamais reçu (un seul envoi par client). Part au prochain passage de l'automatisation (20 envois toutes les 10 min).
const SQL_RATTRAPAGE = (jours: number) => sql`SELECT DISTINCT ON (r.client_id) r.id FROM reparations r JOIN clients c ON c.id = r.client_id WHERE r.statut = 'récupéré' AND r.avis_statut = 'aucun' AND r.supprime_le IS NULL AND r.maj_le > now() - ${jours} * interval '1 day' AND (COALESCE(c.email, '') <> '' OR COALESCE(c.telephone, '') <> '') AND NOT EXISTS (SELECT 1 FROM reparations x WHERE x.client_id = r.client_id AND x.avis_statut IN ('envoye', 'programme')) ORDER BY r.client_id, r.maj_le DESC`;
app.get("/api/avis/rattrapage", async (c) => {
  exigeAdmin(c);
  const jours = Math.min(90, Math.max(1, Number(c.req.query("jours")) || 30));
  return c.json({ jours, nombre: ((await SQL_RATTRAPAGE(jours)) as any[]).length });
});
app.post("/api/avis/rattrapage", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const jours = Math.min(90, Math.max(1, Number(b.jours) || 30));
  const ids = ((await SQL_RATTRAPAGE(jours)) as any[]).map((r) => r.id);
  if (!ids.length) return c.json({ message: "Personne à relancer.", nombre: 0 });
  await sql`UPDATE reparations SET avis_statut = 'programme', avis_envoi_le = now() WHERE id = ANY(${ids})`;
  return c.json({ message: ids.length + " demande(s) d'avis programmée(s) : elles partent par paquets de 20 toutes les 10 minutes.", nombre: ids.length });
});
