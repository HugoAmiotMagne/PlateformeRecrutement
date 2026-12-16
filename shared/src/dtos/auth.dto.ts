import type { Role } from "../enums.js";
import type { UtilisateurPresenter } from "../presenters/utilisateur.presenter.js";

/** POST /api/auth/inscription */
export type InscriptionDto = Pick<UtilisateurPresenter, "email" | "nom" | "prenom" | "telephone"> & {
  motDePasse: string;
  role: Exclude<Role, "admin">;
};

/** POST /api/auth/connexion */
export type ConnexionDto = Pick<InscriptionDto, "email" | "motDePasse">;
