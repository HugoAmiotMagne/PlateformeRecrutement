import type { ModeTravail, Role, StatutCandidature } from "@plateforme/shared";

export const LIBELLES_MODE: Record<ModeTravail, string> = {
  presentiel: "Présentiel",
  hybride: "Hybride",
  teletravail: "Télétravail",
};

export const LIBELLES_STATUT: Record<StatutCandidature, string> = {
  envoyee: "Envoyée",
  vue: "Vue",
  entretien: "Entretien",
  refusee: "Refusée",
  acceptee: "Acceptée",
};

export const COULEURS_STATUT: Record<StatutCandidature, string> = {
  envoyee: "bg-slate-100 text-slate-700",
  vue: "bg-sky-100 text-sky-800",
  entretien: "bg-amber-100 text-amber-800",
  refusee: "bg-rose-100 text-rose-800",
  acceptee: "bg-emerald-100 text-emerald-800",
};

export const LIBELLES_ROLE: Record<Role, string> = {
  candidat: "Candidat",
  recruteur: "Recruteur",
  admin: "Admin",
};

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function formaterSalaire(min?: number, max?: number): string | null {
  if (min != null && max != null) return `${euros.format(min)} – ${euros.format(max)} / an`;
  if (min != null) return `À partir de ${euros.format(min)} / an`;
  if (max != null) return `Jusqu'à ${euros.format(max)} / an`;
  return null;
}

export function formaterDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}
