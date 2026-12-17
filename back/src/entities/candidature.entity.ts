import type { StatutCandidature } from "@plateforme/shared";
import type { EntrepriseResumeEntity } from "./entreprise.entity.js";
import type { OffreEntity } from "./offre.entity.js";
import type { UtilisateurResumeEntity } from "./utilisateur.entity.js";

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

/** Une candidature + son offre (avec l'entreprise) et le candidat, résultat de plusieurs JOIN. */
export type CandidatureDetailEntity = CandidatureEntity & {
  offre: Pick<OffreEntity, "id" | "titre"> & { entreprise: EntrepriseResumeEntity };
  candidat: UtilisateurResumeEntity;
};
