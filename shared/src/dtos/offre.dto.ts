import type { ModeTravail, TypeContrat } from "../enums.js";
import type { OffrePresenter } from "../presenters/offre.presenter.js";

// POST /api/offres
export type CreerOffreDto = Omit<OffrePresenter, "id" | "createdAt" | "recruteurId" | "estActive" | "entreprise"> & {
  entrepriseId: number;
};

// PATCH /api/offres/:id
export type ModifierOffreDto = Partial<CreerOffreDto & Pick<OffrePresenter, "estActive">>;

// GET /api/offres?ville=Paris&typeContrat=CDI&page=2 
export interface FiltresOffresDto {
  recherche?: string;
  ville?: string;
  typeContrat?: TypeContrat;
  modeTravail?: ModeTravail;
  page?: number;
}
