import type { CandidaturePresenter } from "../presenters/candidature.presenter.js";

/** POST /api/offres/:id/candidatures : l'offre vient de l'URL, le candidat du token. */
export type CreerCandidatureDto = Pick<CandidaturePresenter, "cvUrl" | "lettreMotivation">;

/** PATCH /api/candidatures/:id/statut (réservé au recruteur) */
export type ModifierStatutCandidatureDto = Pick<CandidaturePresenter, "statut">;
