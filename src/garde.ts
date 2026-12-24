import { periodes } from "./vacances";
// Règles de gardiennage : trottinette prête mais pas récupérée.
// Les jours de fermeture (dimanche et lundi) ne comptent pas : ni pour la franchise, ni pour les frais, ni pour les rappels.
export const GARDE = { rappelJour: 4, franchiseJours: 5, prixCents: 500, abandonJour: 30 };

const jourParis = (d: Date | string) => new Date(d).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

// Jour compris dans des vacances (dates de Paris) : il ne compte pas.
const enConge = (t: number) => periodes().some((p) => t >= Date.parse(jourParis(new Date(p.d)) + "T00:00:00Z") && t < Date.parse(jourParis(new Date(p.f)) + "T00:00:00Z"));

export function infosGarde(pretLe: any, statut: string, abandonneeLe: any, offertPar: any = null) {
  if (statut !== "prêt" || !pretLe) return null;
  const a = Date.parse(jourParis(pretLe) + "T00:00:00Z"), b = Date.parse(jourParis(new Date()) + "T00:00:00Z");
  let conges = 0;
  for (let t = a + 86400000; t <= b; t += 86400000) if (enConge(t)) conges++;
  const joursCal = Math.max(0, Math.round((b - a) / 86400000) - conges);
  let jours = 0;
  for (let t = a + 86400000; t <= b; t += 86400000) { const j = new Date(t).getUTCDay(); if (j !== 0 && j !== 1 && !enConge(t)) jours++; }
  const joursFrais = Math.max(0, jours - GARDE.franchiseJours);
  return { jours, joursCal, joursFrais, fraisCents: offertPar ? 0 : joursFrais * GARDE.prixCents, offertPar: offertPar ? String(offertPar) : null, fraisOffertsCents: offertPar ? joursFrais * GARDE.prixCents : 0, prixCents: GARDE.prixCents, abandonnee: !!abandonneeLe, abandonDans: Math.max(0, GARDE.abandonJour - joursCal) };
}
