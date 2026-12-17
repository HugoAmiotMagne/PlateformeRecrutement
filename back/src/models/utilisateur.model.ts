/**
 * Requêtes SQL sur la table `utilisateurs`.
 * @packageDocumentation
 */
import { inserer, requeteUne } from "../database/db.js";
import type { UtilisateurEntity } from "../entities/index.js";

/** Les colonnes à fournir pour créer un utilisateur (id et date sont générés par Postgres). */
export type NouvelUtilisateur = Omit<UtilisateurEntity, "id" | "created_at">;

/**
 * Recherche un utilisateur par email.
 *
 * @param email - Email saisi à la connexion.
 * @returns L'utilisateur, hash du mot de passe compris, ou `undefined` si absent.
 * @remarks Ne modifie aucune donnée. L'email est passé en minuscules : `Alice@Mail.fr` trouve `alice@mail.fr`.
 */
export function trouverUtilisateurParEmail(email: string): Promise<UtilisateurEntity | undefined> {
  return requeteUne<UtilisateurEntity>("SELECT * FROM utilisateurs WHERE email = $1", [email.toLowerCase()]);
}

/**
 * Crée un utilisateur.
 *
 * @param u - Données de l'utilisateur, avec le mot de passe déjà haché.
 * @returns L'utilisateur créé.
 * @remarks Insère une ligne. L'email est enregistré en minuscules. Ne hache pas le mot de passe : le controller s'en charge.
 * @throws Erreur Postgres `utilisateurs_email_key` (409 via `gererErreurs`) si l'email existe déjà.
 */
export function creerUtilisateur(u: NouvelUtilisateur): Promise<UtilisateurEntity> {
  return inserer<UtilisateurEntity>(
    `INSERT INTO utilisateurs (email, mot_de_passe_hash, nom, prenom, role, telephone)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [u.email.toLowerCase(), u.mot_de_passe_hash, u.nom, u.prenom, u.role, u.telephone],
  );
}
