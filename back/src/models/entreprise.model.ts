/**
 * Requêtes SQL sur la table `entreprises`.
 * @packageDocumentation
 */
import type { CreerEntrepriseDto, ModifierEntrepriseDto } from "@plateforme/shared";
import { construireMiseAJour, inserer, requete, requeteUne } from "../database/db.js";
import type { EntrepriseEntity } from "../entities/index.js";

/** Champ du DTO (camelCase) -> colonne SQL (snake_case). */
const COLONNES: Record<keyof ModifierEntrepriseDto, keyof EntrepriseEntity> = {
  nom: "nom",
  description: "description",
  siteWeb: "site_web",
  ville: "ville",
  logoUrl: "logo_url",
};

/**
 * Liste toutes les entreprises.
 *
 * @returns Les entreprises triées par nom (tableau vide si aucune).
 * @remarks Ne modifie aucune donnée.
 */
export function listerEntreprises(): Promise<EntrepriseEntity[]> {
  return requete<EntrepriseEntity>("SELECT * FROM entreprises ORDER BY nom");
}

/**
 * Recherche une entreprise par identifiant.
 *
 * @param id - Id de l'entreprise.
 * @returns L'entreprise, ou `undefined` si absente.
 * @remarks Ne modifie aucune donnée.
 */
export function trouverEntreprise(id: number): Promise<EntrepriseEntity | undefined> {
  return requeteUne<EntrepriseEntity>("SELECT * FROM entreprises WHERE id = $1", [id]);
}

/**
 * Crée une entreprise.
 *
 * @param dto - Données validées par `CreerEntrepriseValidator`.
 * @returns L'entreprise créée.
 * @remarks Insère une ligne. Les champs facultatifs absents sont enregistrés à `NULL`.
 */
export function creerEntreprise(dto: CreerEntrepriseDto): Promise<EntrepriseEntity> {
  return inserer<EntrepriseEntity>(
    `INSERT INTO entreprises (nom, description, site_web, ville, logo_url)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [dto.nom, dto.description ?? null, dto.siteWeb ?? null, dto.ville, dto.logoUrl ?? null],
  );
}

/**
 * Modifie une entreprise (PATCH).
 *
 * @param id - Id de l'entreprise.
 * @param dto - Champs à modifier ; les champs `undefined` sont ignorés.
 * @returns L'entreprise à jour, ou `undefined` si elle n'existe pas.
 * @remarks Modifie la ligne en base. Un DTO vide ne lance aucun `UPDATE` et renvoie l'entreprise telle quelle.
 */
export async function modifierEntreprise(id: number, dto: ModifierEntrepriseDto): Promise<EntrepriseEntity | undefined> {
  const { set, valeurs } = construireMiseAJour(dto, COLONNES);
  if (!set) return trouverEntreprise(id); // rien à modifier
  return requeteUne<EntrepriseEntity>(`UPDATE entreprises SET ${set} WHERE id = $${valeurs.length + 1} RETURNING *`, [
    ...valeurs,
    id,
  ]);
}
