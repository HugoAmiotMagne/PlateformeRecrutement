import type { Role } from "../enums.js";

/** Un utilisateur tel que l'API le renvoie : jamais de mot de passe. */
export interface UtilisateurPresenter {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  role: Role;
  telephone?: string;
  createdAt: string;
}

/** Version courte, pour l'afficher à l'intérieur d'un autre objet. */
export type UtilisateurResumePresenter = Pick<UtilisateurPresenter, "id" | "nom" | "prenom" | "email">;
