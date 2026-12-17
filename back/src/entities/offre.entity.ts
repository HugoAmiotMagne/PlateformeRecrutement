import type { ModeTravail, TypeContrat } from "@plateforme/shared";
import type { EntrepriseResumeEntity } from "./entreprise.entity.js";

/** Une ligne de la table `offres`. */
export interface OffreEntity {
  id: number;
  titre: string;
  description: string;
  ville: string;
  type_contrat: TypeContrat;
  mode_travail: ModeTravail;
  salaire_min: number | null;
  salaire_max: number | null;
  est_active: boolean;
  entreprise_id: number; // clé étrangère -> entreprises.id
  recruteur_id: number; // clé étrangère -> utilisateurs.id
  created_at: Date;
}

/** Une offre + son entreprise, résultat d'un JOIN. */
export type OffreDetailEntity = OffreEntity & { entreprise: EntrepriseResumeEntity };
