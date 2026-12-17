import type { UtilisateurPresenter } from "./utilisateur.presenter.js";

/** Réponse en cas d'erreur, la même pour toutes les routes. */
export interface ErreurPresenter {
  message: string;
  /** Erreurs de validation par champ, ex : { email: ["L'email n'est pas valide"] } */
  erreurs?: Record<string, string[]>;
}

/** Réponse après inscription ou connexion. */
export interface AuthPresenter {
  /** Token JWT, à envoyer dans l'en-tête `Authorization: Bearer <token>` (valable 7 jours) */
  token: string;
  /** Profil de l'utilisateur connecté */
  utilisateur: UtilisateurPresenter;
}

/**
 * Liste paginée, réutilisable pour n'importe quel type (offres, candidatures...).
 * @typeParam T - Type des éléments de la liste
 */
export interface ListePresenter<T> {
  /** Éléments de la page demandée */
  donnees: T[];
  /** Nombre total d'éléments, toutes pages confondues */
  total: number;
  /** Numéro de la page (à partir de 1) */
  page: number;
  /** Nombre maximum d'éléments par page */
  parPage: number;
}
