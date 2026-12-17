import type { CreerCandidatureDto, StatutCandidature } from "@plateforme/shared";
import { inserer, requete, requeteUne } from "../database/db.js";
import type { CandidatureDetailEntity, CandidatureEntity, OffreEntity } from "../entities/index.js";

/** Chaque candidature est renvoyée avec son offre, l'entreprise et le candidat (jamais son mot de passe). */
const SELECT_CANDIDATURE = `
  SELECT c.*,
         jsonb_build_object('id', o.id, 'titre', o.titre) AS offre,
         jsonb_build_object('id', e.id, 'nom', e.nom, 'ville', e.ville, 'logo_url', e.logo_url) AS entreprise,
         jsonb_build_object('id', u.id, 'nom', u.nom, 'prenom', u.prenom, 'email', u.email) AS candidat
  FROM candidatures c
  JOIN offres o ON o.id = c.offre_id
  JOIN entreprises e ON e.id = o.entreprise_id
  JOIN utilisateurs u ON u.id = c.candidat_id`;

export function listerCandidaturesDuCandidat(candidatId: number): Promise<CandidatureDetailEntity[]> {
  return requete<CandidatureDetailEntity>(`${SELECT_CANDIDATURE} WHERE c.candidat_id = $1 ORDER BY c.created_at DESC`, [
    candidatId,
  ]);
}

export function listerCandidaturesDeLOffre(offreId: number): Promise<CandidatureDetailEntity[]> {
  return requete<CandidatureDetailEntity>(`${SELECT_CANDIDATURE} WHERE c.offre_id = $1 ORDER BY c.created_at DESC`, [offreId]);
}

export function trouverCandidature(id: number): Promise<CandidatureDetailEntity | undefined> {
  return requeteUne<CandidatureDetailEntity>(`${SELECT_CANDIDATURE} WHERE c.id = $1`, [id]);
}

/** Le recruteur propriétaire de l'offre visée par la candidature. */
export async function trouverRecruteurDeLaCandidature(id: number): Promise<number | undefined> {
  const ligne = await requeteUne<Pick<OffreEntity, "recruteur_id">>(
    "SELECT o.recruteur_id FROM candidatures c JOIN offres o ON o.id = c.offre_id WHERE c.id = $1",
    [id],
  );
  return ligne?.recruteur_id;
}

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

export async function modifierStatutCandidature(
  id: number,
  statut: StatutCandidature,
): Promise<CandidatureDetailEntity | undefined> {
  await requete("UPDATE candidatures SET statut = $1 WHERE id = $2", [statut, id]);
  return trouverCandidature(id);
}
