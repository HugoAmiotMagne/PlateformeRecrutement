/**
 * Valeurs autorisées par la base de données (contraintes CHECK de schema.sql).
 * Chaque tableau `as const` donne aussi son type littéral, ex : `Role = "candidat" | "recruteur" | "admin"`.
 * @packageDocumentation
 */

/** Rôles d'un utilisateur. `admin` ne peut pas être choisi à l'inscription. */
export const ROLES = ["candidat", "recruteur", "admin"] as const;
export type Role = (typeof ROLES)[number];

/** Types de contrat d'une offre. */
export const TYPES_CONTRAT = ["CDI", "CDD", "Stage", "Alternance", "Freelance"] as const;
export type TypeContrat = (typeof TYPES_CONTRAT)[number];

/** Modes de travail d'une offre. */
export const MODES_TRAVAIL = ["presentiel", "hybride", "teletravail"] as const;
export type ModeTravail = (typeof MODES_TRAVAIL)[number];

/** Étapes d'une candidature, de l'envoi à la réponse du recruteur. */
export const STATUTS_CANDIDATURE = ["envoyee", "vue", "entretien", "refusee", "acceptee"] as const;
export type StatutCandidature = (typeof STATUTS_CANDIDATURE)[number];
