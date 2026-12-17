import type { UtilisateurPresenter } from "./utilisateur.presenter.js";

/** Réponse en cas d'erreur, la même pour toutes les routes. */
export interface ErreurPresenter {
  message: string;
  /** Erreurs de validation par champ, ex : { email: ["L'email n'est pas valide"] } */
  erreurs?: Record<string, string[]>;
}

/** Réponse après inscription ou connexion. */
export interface AuthPresenter {
  token: string;
  utilisateur: UtilisateurPresenter;
}

/** Liste paginée, réutilisable pour n'importe quel type (offres, candidatures...). */
export interface ListePresenter<T> {
  donnees: T[];
  total: number;
  page: number;
  parPage: number;
}
