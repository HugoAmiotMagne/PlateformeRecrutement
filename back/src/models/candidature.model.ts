/**
 * Requêtes SQL sur la table `candidatures` (jointe à l'offre, l'entreprise et le candidat).
 * @packageDocumentation
 */
import type { CreerCandidatureDto, StatutCandidature } from "@plateforme/shared";
import { inserer, requete, requeteUne } from "../database/db.js";
import type { CandidatureDetailEntity, CandidatureEntity, OffreEntity } from "../entities/index.js";

/**
 * Chaque candidature est renvoyée avec son offre (l'entreprise rangée dedans) et le candidat.
 * Le mot de passe du candidat n'est jamais sélectionné.
 */
const SELECT_CANDIDATURE = `
  SELECT c.*,
         jsonb_build_object(
           'id', o.id,
           'titre', o.titre,
           'entreprise', jsonb_build_object('id', e.id, 'nom', e.nom, 'ville', e.ville, 'logo_url', e.logo_url)
         ) AS offre,
         jsonb_build_object('id', u.id, 'nom', u.nom, 'prenom', u.prenom, 'email', u.email) AS candidat
  FROM candidatures c
  JOIN offres o ON o.id = c.offre_id
  JOIN entreprises e ON e.id = o.entreprise_id
  JOIN utilisateurs u ON u.id = c.candidat_id`;

/**
 * Liste les candidatures envoyées par un candidat.
 *
 * @param candidatId - Id du candidat.
 * @returns Ses candidatures, les plus récentes d'abord (tableau vide s'il n'a jamais postulé).
 * @remarks Ne modifie aucune donnée. Les candidatures aux offres fermées sont incluses.
 */
export function listerCandidaturesDuCandidat(candidatId: number): Promise<CandidatureDetailEntity[]> {
  return requete<CandidatureDetailEntity>(`${SELECT_CANDIDATURE} WHERE c.candidat_id = $1 ORDER BY c.created_at DESC`, [
    candidatId,
  ]);
}

/**
 * Liste les candidatures reçues pour une offre.
 *
 * @param offreId - Id de l'offre.
 * @returns Les candidatures, les plus récentes d'abord (tableau vide si aucune).
 * @remarks Ne modifie aucune donnée et ne vérifie pas les droits : le controller s'en charge.
 */
export function listerCandidaturesDeLOffre(offreId: number): Promise<CandidatureDetailEntity[]> {
  return requete<CandidatureDetailEntity>(`${SELECT_CANDIDATURE} WHERE c.offre_id = $1 ORDER BY c.created_at DESC`, [offreId]);
}

/**
 * Recherche une candidature par identifiant.
 *
 * @param id - Id de la candidature.
 * @returns La candidature complète, ou `undefined` si absente.
 * @remarks Ne modifie aucune donnée.
 */
export function trouverCandidature(id: number): Promise<CandidatureDetailEntity | undefined> {
  return requeteUne<CandidatureDetailEntity>(`${SELECT_CANDIDATURE} WHERE c.id = $1`, [id]);
}

/**
 * Trouve le recruteur propriétaire de l'offre visée par une candidature.
 *
 * @param id - Id de la candidature.
 * @returns L'id du recruteur, ou `undefined` si la candidature n'existe pas.
 * @remarks Ne modifie aucune donnée. Sert à vérifier les droits avant de changer un statut.
 */
export async function trouverRecruteurDeLaCandidature(id: number): Promise<number | undefined> {
  const ligne = await requeteUne<Pick<OffreEntity, "recruteur_id">>(
    "SELECT o.recruteur_id FROM candidatures c JOIN offres o ON o.id = c.offre_id WHERE c.id = $1",
    [id],
  );
  return ligne?.recruteur_id;
}

/**
 * Enregistre une nouvelle candidature.
 *
 * @param offreId - Id de l'offre.
 * @param candidatId - Id du candidat connecté.
 * @param dto - Lien du CV et lettre de motivation (facultative).
 * @returns La candidature créée, relue avec ses jointures.
 * @remarks
 * Insère une ligne au statut `envoyee`. Une lettre absente est enregistrée à `NULL`.
 * Ne vérifie pas que l'offre est active : le controller s'en charge.
 * @throws Erreur Postgres `candidatures_offre_id_candidat_id_key` (409 via `gererErreurs`) si le candidat a déjà postulé.
 */
export async function creerCandidature(
  offreId: number,
  candidatId: number,
  dto: CreerCandidatureDto,
): Promise<CandidatureDetailEntity | undefined> {
  const { id } = await inserer<Pick<CandidatureEntity, "id">>(
    `INSERT INTO candidatures (offre_id, candidat_id, cv_url, lettre_motivation) VALUES ($1, $2, $3, $4) RETURNING id`,
    [offreId, candidatId, dto.cvUrl, dto.lettreMotivation ?? null],
  );
  return trouverCandidature(id);
}

/**
 * Change le statut d'une candidature.
 *
 * @param id - Id de la candidature.
 * @param statut - Nouveau statut.
 * @returns La candidature à jour, ou `undefined` si elle n'existe pas.
 * @remarks Modifie la ligne en base. Aucun ordre n'est imposé entre les statuts (on peut revenir en arrière).
 */
export async function modifierStatutCandidature(
  id: number,
  statut: StatutCandidature,
): Promise<CandidatureDetailEntity | undefined> {
  await requete("UPDATE candidatures SET statut = $1 WHERE id = $2", [statut, id]);
  return trouverCandidature(id);
}
