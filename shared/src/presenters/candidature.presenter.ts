import type { StatutCandidature } from "../enums.js";
import type { OffreResumePresenter } from "./offre.presenter.js";
import type { UtilisateurResumePresenter } from "./utilisateur.presenter.js";

/** Une candidature telle que l'API la renvoie. */
export interface CandidaturePresenter {
  id: number;
  offre: OffreResumePresenter;
  candidat: UtilisateurResumePresenter;
  /** Lien vers le CV du candidat */
  cvUrl: string;
  lettreMotivation?: string;
  statut: StatutCandidature;
  createdAt: string; // date ISO
}
