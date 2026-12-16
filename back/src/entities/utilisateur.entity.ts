import type { Role } from "@plateforme/shared";

/**
 * Une ligne de la table `utilisateurs`, telle que Postgres la renvoie.
 * Différences avec le presenter : noms en snake_case, vraies Date, `null`
 * pour les colonnes vides, et le hash du mot de passe (qui ne sort JAMAIS du back).
 */
export interface UtilisateurEntity {
  id: number;
  email: string;
  mot_de_passe_hash: string;
  nom: string;
  prenom: string;
  role: Role;
  telephone: string | null;
  created_at: Date;
}
