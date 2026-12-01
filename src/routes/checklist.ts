import { app } from "../app";
import { sql } from "../db";
// Doit passer après la protection /api/* (voir auth.ts).
import "./auth";
import { AppError, clean, exigeAdmin } from "../util";
import { MODIFS } from "../checklist-data";

// ---------- Checklist des modifications : l'admin coche ce qu'il a vérifié ----------
await sql`CREATE TABLE IF NOT EXISTS checklist_verif (id TEXT PRIMARY KEY, par TEXT NOT NULL DEFAULT '', le TIMESTAMPTZ NOT NULL DEFAULT now(), note TEXT NOT NULL DEFAULT '')`;

app.get("/api/checklist", async (c) => {
  exigeAdmin(c);
  const v = (await sql`SELECT id, par, le, note FROM checklist_verif`) as any[];
  const m = new Map(v.map((x) => [x.id, x]));
  return c.json({ items: MODIFS.map((i) => ({ ...i, verif: m.has(i.id), par: m.get(i.id)?.par ?? "", le: m.get(i.id)?.le ?? null, note: m.get(i.id)?.note ?? "" })) });
});

app.post("/api/checklist/verifier", async (c) => {
  exigeAdmin(c);
  const b = await c.req.json().catch(() => ({}));
  const id = clean(b.id, 20);
  if (!MODIFS.some((i) => i.id === id)) throw new AppError(404, "Modification inconnue.");
  const u = c.get("user");
  if (b.v === true) await sql`INSERT INTO checklist_verif (id, par, note) VALUES (${id}, ${u?.prenom ?? ""}, ${clean(b.note, 300)}) ON CONFLICT (id) DO UPDATE SET par = EXCLUDED.par, le = now(), note = EXCLUDED.note`;
  else await sql`DELETE FROM checklist_verif WHERE id = ${id}`;
  return c.json({ ok: true });
});
