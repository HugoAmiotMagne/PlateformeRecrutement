/**
 * Routes des offres, et des candidatures liées à une offre.
 * @packageDocumentation
 */
import type { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import type {
  CandidaturePresenter,
  CreerCandidatureDto,
  CreerOffreDto,
  FiltresOffresDto,
  ListePresenter,
  ModifierOffreDto,
  OffrePresenter,
} from "@plateforme/shared";
import type { OffreDetailEntity } from "../entities/index.js";
import { utilisateurConnecte } from "../middlewares/auth.middleware.js";
import { ErreurHttp, introuvable } from "../middlewares/erreurs.middleware.js";
import { creerCandidature, listerCandidaturesDeLOffre } from "../models/candidature.model.js";
import { trouverEntreprise } from "../models/entreprise.model.js";
import { creerOffre, listerOffresDuRecruteur, modifierOffre, rechercherOffres, trouverOffre } from "../models/offre.model.js";
import {
  CandidaturePresenterClasse,
  OffrePresenterClasse,
  OPTIONS_PRESENTER,
  PAR_PAGE_DEFAUT,
  presentListe,
} from "../presenters/index.js";
import { lireId, type ParamsId, type ParamsVides, type Requete } from "./requete.types.js";

/**
 * Charge l'offre de l'URL et vérifie qu'elle appartient au recruteur connecté.
 *
 * @param req - Requête authentifiée, avec le paramètre `:id`.
 * @returns L'offre, même si elle est fermée.
 * @remarks Ne modifie aucune donnée.
 * @throws {@link ErreurHttp} 400 si l'id n'est pas un entier positif.
 * @throws {@link ErreurHttp} 404 si l'offre n'existe pas.
 * @throws {@link ErreurHttp} 403 si l'offre appartient à un autre recruteur.
 */
async function offreDuRecruteur(req: Request<ParamsId>): Promise<OffreDetailEntity> {
  const offre = await trouverOffre(lireId(req.params.id));
  if (!offre) throw introuvable("Offre");
  if (offre.recruteur_id !== utilisateurConnecte(req).id) throw new ErreurHttp(403, "Cette offre ne vous appartient pas");
  return offre;
}

/**
 * `GET /api/offres` : recherche publique et paginée des offres.
 *
 * @param req - Query validée par `FiltresOffresValidator` (`recherche`, `ville`, `typeContrat`, `modeTravail`, `page`).
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `ListePresenter<OffrePresenter>`.
 * @remarks
 * Ne modifie aucune donnée. Seules les offres actives sont renvoyées, les plus récentes d'abord,
 * par pages de {@link PAR_PAGE_DEFAUT}. Sans `page`, la page 1 est renvoyée.
 *
 * @example
 * ```bash
 * curl "http://localhost:4000/api/offres?ville=Paris&typeContrat=CDI&page=2"
 * ```
 */
export async function listerOffres(
  req: Requete<ParamsVides, unknown, FiltresOffresDto>,
  res: Response<ListePresenter<OffrePresenter>>,
) {
  const page = req.query.page ?? 1;
  const { offres, total } = await rechercherOffres(req.query, page, PAR_PAGE_DEFAUT);
  res.json(presentListe(plainToInstance(OffrePresenterClasse, offres, OPTIONS_PRESENTER), total, page));
}

/**
 * `GET /api/offres/:id` : détail public d'une offre.
 *
 * @param req - Requête avec le paramètre `:id`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `OffrePresenter`.
 * @remarks Ne modifie aucune donnée. Une offre fermée reste consultable (`estActive: false`).
 * @throws {@link ErreurHttp} 400 si l'id n'est pas un entier positif.
 * @throws {@link ErreurHttp} 404 si l'offre n'existe pas.
 */
export async function detailOffre(req: Request<ParamsId>, res: Response<OffrePresenter>) {
  const offre = await trouverOffre(lireId(req.params.id));
  if (!offre) throw introuvable("Offre");
  res.json(plainToInstance(OffrePresenterClasse, offre, OPTIONS_PRESENTER));
}

/**
 * `POST /api/offres` (recruteur) : publie une nouvelle offre.
 *
 * @param req - Corps validé par `CreerOffreValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 201 avec l'`OffrePresenter` créé.
 * @remarks Insère une offre active. Le recruteur connecté en devient propriétaire.
 * @throws {@link ErreurHttp} 400 si l'entreprise n'existe pas.
 * @throws Erreur Postgres `offres_check` (400 via `gererErreurs`) si le salaire minimum dépasse le maximum.
 */
export async function publierOffre(req: Requete<ParamsVides, CreerOffreDto>, res: Response<OffrePresenter>) {
  if (!(await trouverEntreprise(req.body.entrepriseId))) throw new ErreurHttp(400, "Cette entreprise n'existe pas");
  const offre = await creerOffre(req.body, utilisateurConnecte(req).id);
  if (!offre) throw introuvable("Offre");
  res.status(201).json(plainToInstance(OffrePresenterClasse, offre, OPTIONS_PRESENTER));
}

/**
 * `PATCH /api/offres/:id` (recruteur propriétaire) : modification partielle, fermeture ou réouverture.
 *
 * @param req - Paramètre `:id` et corps validé par `ModifierOffreValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec l'`OffrePresenter` à jour.
 * @remarks
 * Modifie seulement les champs envoyés. `estActive: false` ferme l'offre : elle disparaît
 * de la recherche et n'accepte plus de candidatures.
 * @throws {@link ErreurHttp} 400 / 404 / 403 (voir {@link offreDuRecruteur}).
 * @throws Erreur Postgres `offres_check` (400 via `gererErreurs`) si les salaires deviennent incohérents.
 */
export async function mettreAJourOffre(req: Requete<ParamsId, ModifierOffreDto>, res: Response<OffrePresenter>) {
  const { id } = await offreDuRecruteur(req);
  const offre = await modifierOffre(id, req.body);
  if (!offre) throw introuvable("Offre");
  res.json(plainToInstance(OffrePresenterClasse, offre, OPTIONS_PRESENTER));
}

/**
 * `GET /api/moi/offres` (recruteur) : toutes les offres du recruteur connecté.
 *
 * @param req - Requête authentifiée par `authentifier("recruteur")`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `OffrePresenter[]`, les plus récentes d'abord.
 * @remarks Ne modifie aucune donnée. Les offres fermées sont incluses. Pas de pagination.
 */
export async function mesOffres(req: Request, res: Response<OffrePresenter[]>) {
  const offres = await listerOffresDuRecruteur(utilisateurConnecte(req).id);
  res.json(plainToInstance(OffrePresenterClasse, offres, OPTIONS_PRESENTER));
}

/**
 * `GET /api/offres/:id/candidatures` (recruteur propriétaire) : candidatures reçues pour une offre.
 *
 * @param req - Requête authentifiée, avec le paramètre `:id`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `CandidaturePresenter[]`, les plus récentes d'abord.
 * @remarks Ne modifie aucune donnée. Le statut des candidatures n'est pas changé (pas de passage automatique à `vue`).
 * @throws {@link ErreurHttp} 400 / 404 / 403 (voir {@link offreDuRecruteur}).
 */
export async function candidaturesDeLOffre(req: Request<ParamsId>, res: Response<CandidaturePresenter[]>) {
  const { id } = await offreDuRecruteur(req);
  const candidatures = await listerCandidaturesDeLOffre(id);
  res.json(plainToInstance(CandidaturePresenterClasse, candidatures, OPTIONS_PRESENTER));
}

/**
 * `POST /api/offres/:id/candidatures` (candidat) : postule à une offre.
 *
 * @param req - Paramètre `:id` et corps validé par `CreerCandidatureValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 201 avec le `CandidaturePresenter` créé.
 * @remarks Insère une candidature au statut `envoyee`. Un candidat ne peut postuler qu'une fois par offre.
 * @throws {@link ErreurHttp} 400 si l'id n'est pas un entier positif, ou si l'offre est fermée.
 * @throws {@link ErreurHttp} 404 si l'offre n'existe pas.
 * @throws Erreur Postgres `candidatures_offre_id_candidat_id_key` (409 via `gererErreurs`) si le candidat a déjà postulé.
 */
export async function postuler(req: Requete<ParamsId, CreerCandidatureDto>, res: Response<CandidaturePresenter>) {
  const offre = await trouverOffre(lireId(req.params.id));
  if (!offre) throw introuvable("Offre");
  if (!offre.est_active) throw new ErreurHttp(400, "Cette offre n'accepte plus de candidatures");

  const candidature = await creerCandidature(offre.id, utilisateurConnecte(req).id, req.body);
  if (!candidature) throw introuvable("Candidature");
  res.status(201).json(plainToInstance(CandidaturePresenterClasse, candidature, OPTIONS_PRESENTER));
}
