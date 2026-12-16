import type { ModeTravail, TypeContrat } from "../enums.js";
import type { EntrepriseResumePresenter } from "./entreprise.presenter.js";

export interface OffrePresenter {
  id: number;
  titre: string;
  description: string;
  ville: string;
  typeContrat: TypeContrat;
  modeTravail: ModeTravail;
  salaireMin?: number;
  salaireMax?: number;
  estActive: boolean;
  entreprise: EntrepriseResumePresenter;
  recruteurId: number;
  createdAt: string;
}

/** Version courte, pour l'afficher dans une candidature. */
export type OffreResumePresenter = Pick<OffrePresenter, "id" | "titre" | "entreprise">;
