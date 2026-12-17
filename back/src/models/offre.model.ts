import type { CreerOffreDto, FiltresOffresDto, ModifierOffreDto } from "@plateforme/shared";
import { construireMiseAJour, inserer, requete, requeteUne, type ValeurSql } from "../database/db.js";
import type { OffreDetailEntity, OffreEntity } from "../entities/index.js";

/** Chaque offre est renvoyée avec le résumé de son entreprise. */
const SELECT_OFFRE = `
  SELECT o.*,
         jsonb_build_object('id', e.id, 'nom', e.nom, 'ville', e.ville, 'logo_url', e.logo_url) AS entreprise
  FROM offres o
  JOIN entreprises e ON e.id = o.entreprise_id`;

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

/** Filtres de recherche -> clause WHERE + valeurs. Seules les offres actives sont publiques. */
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

export function listerOffresDuRecruteur(recruteurId: number): Promise<OffreDetailEntity[]> {
  return requete<OffreDetailEntity>(`${SELECT_OFFRE} WHERE o.recruteur_id = $1 ORDER BY o.created_at DESC`, [recruteurId]);
}

export function trouverOffre(id: number): Promise<OffreDetailEntity | undefined> {
  return requeteUne<OffreDetailEntity>(`${SELECT_OFFRE} WHERE o.id = $1`, [id]);
}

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

export async function modifierOffre(id: number, dto: ModifierOffreDto): Promise<OffreDetailEntity | undefined> {
  const { set, valeurs } = construireMiseAJour(dto, COLONNES);
  if (set) await requete(`UPDATE offres SET ${set} WHERE id = $${valeurs.length + 1}`, [...valeurs, id]);
  return trouverOffre(id);
}
