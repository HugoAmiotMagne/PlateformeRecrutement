import type { StatutCandidature } from "@plateforme/shared";

/** Une ligne de la table `candidatures`. */
export interface CandidatureEntity {
  id: number;
  offre_id: number; // clé étrangère -> offres.id
  candidat_id: number; // clé étrangère -> utilisateurs.id
  cv_url: string;
  lettre_motivation: string | null;
  statut: StatutCandidature;
  created_at: Date;
}
