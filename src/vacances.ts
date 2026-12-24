import { sql } from "./db";

// Mode vacances : pendant la fermeture, les délais sont gelés (les jours de vacances ne comptent pas)
// et FS ne crée plus de relances. La période se règle dans Réglages → Mode vacances.
await sql`CREATE TABLE IF NOT EXISTS vacances (id SERIAL PRIMARY KEY, debut TIMESTAMPTZ NOT NULL, fin TIMESTAMPTZ NOT NULL, message TEXT NOT NULL DEFAULT '', par TEXT NOT NULL DEFAULT '', cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
// fs_gel(date) : la date décalée de tout le temps de vacances écoulé depuis. À utiliser à la place de la date dans les calculs de délai.
await sql`CREATE OR REPLACE FUNCTION fs_gel(ts timestamptz) RETURNS timestamptz LANGUAGE sql STABLE AS $f$
  SELECT ts + COALESCE((SELECT sum(GREATEST(LEAST(v.fin, now()) - GREATEST(v.debut, ts), interval '0')) FROM vacances v), interval '0') $f$`;

export type Periode = { id: number; d: number; f: number; message: string };
let PER: Periode[] = [];
export async function chargerVacances() {
  const rows = (await sql`SELECT id, debut, fin, message FROM vacances ORDER BY debut`) as any[];
  PER = rows.map((r) => ({ id: r.id, d: new Date(r.debut).getTime(), f: new Date(r.fin).getTime(), message: r.message }));
}
await chargerVacances();

export const periodes = () => PER;
export const enVacances = (t = Date.now()) => PER.some((p) => p.d <= t && t < p.f);
// Temps de vacances (ms) écoulé depuis `depuis`.
export const gelMs = (depuis: number, t = Date.now()) => PER.reduce((s, p) => s + Math.max(0, Math.min(p.f, t) - Math.max(p.d, depuis)), 0);
// Période en cours ou à venir.
export const periodeActive = (t = Date.now()) => PER.find((p) => p.f > t) ?? null;
