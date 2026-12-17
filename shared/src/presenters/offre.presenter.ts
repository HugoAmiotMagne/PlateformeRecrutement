import type { ModeTravail, TypeContrat } from "../enums.js";
import type { EntrepriseResumePresenter } from "./entreprise.presenter.js";

/** Une offre d'emploi telle que l'API la renvoie. */
export interface OffrePresenter {
  id: number;
  titre: string;
  description: string;
  ville: string;
  typeContrat: TypeContrat;
  modeTravail: ModeTravail;
  /** Salaire annuel brut minimum, en euros */
  salaireMin?: number;
  /** Salaire annuel brut maximum, en euros */
  salaireMax?: number;
  /** `false` : offre fermée, absente de la recherche et fermée aux candidatures */
  estActive: boolean;
  entreprise: EntrepriseResumePresenter;
  /** Id du recruteur propriétaire */
  recruteurId: number;
  /** Date de publication (ISO 8601) */
  createdAt: string;
}

/** Version courte, pour l'afficher dans une candidature. */
export type OffreResumePresenter = Pick<OffrePresenter, "id" | "titre" | "entreprise">;
