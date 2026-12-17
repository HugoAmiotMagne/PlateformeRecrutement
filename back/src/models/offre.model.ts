/**
 * Requêtes SQL sur la table `offres` (toujours jointe à son entreprise).
 * @packageDocumentation
 */
import type { CreerOffreDto, FiltresOffresDto, ModifierOffreDto } from "@plateforme/shared";
import { construireMiseAJour, inserer, requete, requeteUne, type ValeurSql } from "../database/db.js";
import type { OffreDetailEntity, OffreEntity } from "../entities/index.js";

/** Chaque offre est renvoyée avec le résumé de son entreprise. */
const SELECT_OFFRE = `
  SELECT o.*,
         jsonb_build_object('id', e.id, 'nom', e.nom, 'ville', e.ville, 'logo_url', e.logo_url) AS entreprise
  FROM offres o
  JOIN entreprises e ON e.id = o.entreprise_id`;

/** Champ du DTO (camelCase) -> colonne SQL (snake_case). */
const COLONNES: Record<keyof ModifierOffreDto, keyof OffreEntity> = {
  titre: "titre",
  description: "description",
  ville: "ville",
  typeContrat: "type_contrat",
  modeTravail: "mode_travail",
  salaireMin: "salaire_min",
  salaireMax: "salaire_max",
  entrepriseId: "entreprise_id",
  estActive: "est_active",
};

/**
 * Transforme les filtres de recherche en clause `WHERE` paramétrée.
 *
 * @param filtres - Filtres de la query string, déjà validés.
 * @returns La clause `where` et ses valeurs, numérotées à partir de `$1`.
 * @remarks
 * Ajoute toujours `o.est_active = true` : seules les offres actives sont publiques.
 * `recherche` et `ville` sont cherchées sans tenir compte des majuscules (`ILIKE`), n'importe où dans le texte.
 */
function construireFiltres(filtres: FiltresOffresDto): { where: string; valeurs: ValeurSql[] } {
  const conditions = ["o.est_active = true"];
  const valeurs: ValeurSql[] = [];
  const ajouter = (condition: (param: string) => string, valeur: ValeurSql) => {
    valeurs.push(valeur);
    conditions.push(condition(`$${valeurs.length}`));
  };

  if (filtres.recherche) ajouter((p) => `(o.titre ILIKE ${p} OR o.description ILIKE ${p})`, `%${filtres.recherche}%`);
  if (filtres.ville) ajouter((p) => `o.ville ILIKE ${p}`, `%${filtres.ville}%`);
  if (filtres.typeContrat) ajouter((p) => `o.type_contrat = ${p}`, filtres.typeContrat);
  if (filtres.modeTravail) ajouter((p) => `o.mode_travail = ${p}`, filtres.modeTravail);

  return { where: conditions.join(" AND "), valeurs };
}

/**
 * Recherche paginée des offres actives.
 *
 * @param filtres - Mot-clé, ville, type de contrat, mode de travail.
 * @param page - Numéro de page, à partir de 1.
 * @param parPage - Nombre d'offres par page.
 * @returns Les offres de la page (les plus récentes d'abord) et le nombre total de résultats.
 * @remarks Ne modifie aucune donnée. Une page au-delà de la dernière renvoie `offres: []`.
 *
 * @example
 * ```ts
 * const { offres, total } = await rechercherOffres({ ville: "Paris", typeContrat: "CDI" }, 1, 20);
 * ```
 */
export async function rechercherOffres(
  filtres: FiltresOffresDto,
  page: number,
  parPage: number,
): Promise<{ offres: OffreDetailEntity[]; total: number }> {
  const { where, valeurs } = construireFiltres(filtres);
  const n = valeurs.length;

  const [compte, offres] = await Promise.all([
    requeteUne<{ total: number }>(`SELECT count(*)::int AS total FROM offres o WHERE ${where}`, valeurs),
    requete<OffreDetailEntity>(
      `${SELECT_OFFRE} WHERE ${where} ORDER BY o.created_at DESC LIMIT $${n + 1} OFFSET $${n + 2}`,
      [...valeurs, parPage, (page - 1) * parPage],
    ),
  ]);
  return { offres, total: compte?.total ?? 0 };
}

/**
 * Liste les offres publiées par un recruteur.
 *
 * @param recruteurId - Id du recruteur.
 * @returns Toutes ses offres, actives ou fermées, les plus récentes d'abord.
 * @remarks Ne modifie aucune donnée.
 */
export function listerOffresDuRecruteur(recruteurId: number): Promise<OffreDetailEntity[]> {
  return requete<OffreDetailEntity>(`${SELECT_OFFRE} WHERE o.recruteur_id = $1 ORDER BY o.created_at DESC`, [recruteurId]);
}

/**
 * Recherche une offre par identifiant.
 *
 * @param id - Id de l'offre.
 * @returns L'offre et son entreprise, ou `undefined` si absente.
 * @remarks Ne modifie aucune donnée. Renvoie aussi les offres fermées.
 */
export function trouverOffre(id: number): Promise<OffreDetailEntity | undefined> {
  return requeteUne<OffreDetailEntity>(`${SELECT_OFFRE} WHERE o.id = $1`, [id]);
}

/**
 * Crée une offre.
 *
 * @param dto - Données validées par `CreerOffreValidator`.
 * @param recruteurId - Id du recruteur connecté, qui devient propriétaire.
 * @returns L'offre créée, relue avec son entreprise.
 * @remarks Insère une offre active. Un salaire absent est enregistré à `NULL`.
 * @throws Erreur Postgres `offres_check` (400 via `gererErreurs`) si le salaire minimum dépasse le maximum.
 * @throws Erreur Postgres `offres_entreprise_id_fkey` (400 via `gererErreurs`) si l'entreprise n'existe pas.
 */
export async function creerOffre(dto: CreerOffreDto, recruteurId: number): Promise<OffreDetailEntity | undefined> {
  const { id } = await inserer<Pick<OffreEntity, "id">>(
    `INSERT INTO offres (titre, description, ville, type_contrat, mode_travail, salaire_min, salaire_max, entreprise_id, recruteur_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [
      dto.titre,
      dto.description,
      dto.ville,
      dto.typeContrat,
      dto.modeTravail,
      dto.salaireMin ?? null,
      dto.salaireMax ?? null,
      dto.entrepriseId,
      recruteurId,
    ],
  );
  return trouverOffre(id);
}

/**
 * Modifie une offre (PATCH).
 *
 * @param id - Id de l'offre.
 * @param dto - Champs à modifier, dont `estActive` pour fermer ou rouvrir ; les champs `undefined` sont ignorés.
 * @returns L'offre à jour, ou `undefined` si elle n'existe pas.
 * @remarks Modifie la ligne en base. Ne vérifie pas le propriétaire : le controller s'en charge.
 * @throws Erreur Postgres `offres_check` (400 via `gererErreurs`) si les salaires deviennent incohérents.
 * @throws Erreur Postgres `offres_entreprise_id_fkey` (400 via `gererErreurs`) si la nouvelle entreprise n'existe pas.
 */
export async function modifierOffre(id: number, dto: ModifierOffreDto): Promise<OffreDetailEntity | undefined> {
  const { set, valeurs } = construireMiseAJour(dto, COLONNES);
  if (set) await requete(`UPDATE offres SET ${set} WHERE id = $${valeurs.length + 1}`, [...valeurs, id]);
  return trouverOffre(id);
}
