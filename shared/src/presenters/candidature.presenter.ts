import type { StatutCandidature } from "../enums.js";
import type { OffreResumePresenter } from "./offre.presenter.js";
import type { UtilisateurResumePresenter } from "./utilisateur.presenter.js";

export interface CandidaturePresenter {
  id: number;
  offre: OffreResumePresenter;
  candidat: UtilisateurResumePresenter;
  cvUrl: string;
  lettreMotivation?: string;
  statut: StatutCandidature;
  createdAt: string; // date ISO
}
