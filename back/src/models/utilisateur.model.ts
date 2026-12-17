import { inserer, requeteUne } from "../database/db.js";
import type { UtilisateurEntity } from "../entities/index.js";

/** Les colonnes à fournir pour créer un utilisateur (id et date sont générés par Postgres). */
export type NouvelUtilisateur = Omit<UtilisateurEntity, "id" | "created_at">;

export function trouverUtilisateurParEmail(email: string): Promise<UtilisateurEntity | undefined> {
  return requeteUne<UtilisateurEntity>("SELECT * FROM utilisateurs WHERE email = $1", [email.toLowerCase()]);
}

export function creerUtilisateur(u: NouvelUtilisateur): Promise<UtilisateurEntity> {
  return inserer<UtilisateurEntity>(
    `INSERT INTO utilisateurs (email, mot_de_passe_hash, nom, prenom, role, telephone)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [u.email.toLowerCase(), u.mot_de_passe_hash, u.nom, u.prenom, u.role, u.telephone],
  );
}
