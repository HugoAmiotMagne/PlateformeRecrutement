export const ROLES = ["candidat", "recruteur", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const TYPES_CONTRAT = ["CDI", "CDD", "Stage", "Alternance", "Freelance"] as const;
export type TypeContrat = (typeof TYPES_CONTRAT)[number];

export const MODES_TRAVAIL = ["presentiel", "hybride", "teletravail"] as const;
export type ModeTravail = (typeof MODES_TRAVAIL)[number];

export const STATUTS_CANDIDATURE = ["envoyee", "vue", "entretien", "refusee", "acceptee"] as const;
export type StatutCandidature = (typeof STATUTS_CANDIDATURE)[number];
