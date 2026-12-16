import type { EntreprisePresenter } from "../presenters/entreprise.presenter.js";

/** POST /api/entreprises : l'id et la date sont fixés par le serveur. */
export type CreerEntrepriseDto = Omit<EntreprisePresenter, "id" | "createdAt">;

/** PATCH /api/entreprises/:id : on n'envoie que ce qui change. */
export type ModifierEntrepriseDto = Partial<CreerEntrepriseDto>;
