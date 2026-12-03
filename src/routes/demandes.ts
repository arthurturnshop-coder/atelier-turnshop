import { app } from "../app";
import { sql } from "../db";
import "./auth";
import { AppError, clean } from "../util";
import { cors } from "hono/cors";

// Demandes envoyées par les formulaires du site (devis, réparation, contact) : elles arrivent dans FS, on fait le devis depuis la demande.
await sql`CREATE TABLE IF NOT EXISTS demandes_site (id SERIAL PRIMARY KEY, nom TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', telephone TEXT NOT NULL DEFAULT '', boutique TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', statut TEXT NOT NULL DEFAULT 'nouvelle', ref TEXT NOT NULL DEFAULT '', par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;

async function creer(b: any, source: string) {
  const texte = clean(b.texte, 3000);
  const message = clean(b.message ?? b.corps, 3000) || texte;
  const email = clean(b.email, 120) || (texte.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? "");
  const nom = clean(b.nom ?? b.name, 120), tel = clean(b.telephone ?? b.phone, 40);
  if (!message && !email && !nom) throw new AppError(400, "Formulaire vide.");
  const ref = clean(b.ref ?? b.id, 120);
  if (ref) {
    const [d] = (await sql`SELECT id FROM demandes_site WHERE ref = ${ref} LIMIT 1`) as any[];
    if (d) return { id: d.id, message: "Déjà reçue." };
  }
  const mag = /rouen/i.test(String(b.boutique ?? "")) ? "Rouen" : /amiens/i.test(String(b.boutique ?? "")) ? "Amiens" : "";
  const [r] = await sql`INSERT INTO demandes_site (nom, email, telephone, boutique, message, ref, par) VALUES (${nom}, ${email}, ${tel}, ${mag}, ${message}, ${ref}, ${source}) RETURNING id`;
  return { id: r.id, message: "Demande reçue." };
}

// Pour Make (ou autre) : POST /pub/demande-formulaire avec l'en-tête x-secret = RETOURS_WEBHOOK_SECRET. Champs : nom, email, telephone, boutique, message (ou texte brut), ref.
app.post("/pub/demande-formulaire", async (c) => {
  const secret = Bun.env.RETOURS_WEBHOOK_SECRET ?? "";
  if (!secret || (c.req.header("x-secret") ?? "") !== secret) return c.json({ error: "non autorisé" }, 401);
  return c.json(await creer(await c.req.json().catch(() => ({})), "Formulaire du site"));
});

// Envoi direct depuis un formulaire du site : champ piège anti-robot, 5 demandes par heure et par adresse IP.
const IPS = new Map<string, number[]>();
app.use("/pub/demande", cors({ origin: ["https://turnshop.fr", "https://www.turnshop.fr"], allowMethods: ["POST", "OPTIONS"], allowHeaders: ["content-type"], maxAge: 600 }));
app.post("/pub/demande", async (c) => {
  const ip = (c.req.header("x-forwarded-for") ?? "").split(",")[0].trim() || "?";
  const t = Date.now(), r = (IPS.get(ip) ?? []).filter((x) => t - x < 3600_000);
  if (r.length >= 5) throw new AppError(429, "Trop de demandes, réessaie plus tard.");
  const b = await c.req.json().catch(() => ({}));
  if (clean(b.website, 50)) return c.json({ message: "Demande reçue." });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean(b.email, 120))) throw new AppError(400, "Indique une adresse email valide.");
  if (!clean(b.message ?? b.corps, 3000)) throw new AppError(400, "Écris ta demande.");
  r.push(t); IPS.set(ip, r);
  return c.json(await creer({ ...b, ref: "" }, "Formulaire du site"));
});

app.get("/api/demandes-site", async (c) => {
  const rows = (await sql`SELECT * FROM demandes_site WHERE statut = 'nouvelle' OR cree_le > now() - interval '30 days' ORDER BY (statut = 'nouvelle') DESC, id DESC LIMIT 100`) as any[];
  return c.json(rows.map((r) => ({ id: r.id, nom: r.nom, email: r.email, telephone: r.telephone, boutique: r.boutique, message: r.message, statut: r.statut, par: r.par, cree: r.cree_le })));
});

app.post("/api/demandes-site/statut", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const st = ["nouvelle", "devis", "clos"].includes(b.statut) ? b.statut : "";
  if (!st) throw new AppError(400, "Statut inconnu.");
  await sql`UPDATE demandes_site SET statut = ${st} WHERE id = ${Number(b.id)}`;
  return c.json({ message: "OK" });
});
