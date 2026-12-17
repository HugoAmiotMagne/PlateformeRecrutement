/**
 * Routes des candidatures.
 * @packageDocumentation
 */
import type { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import type { CandidaturePresenter, ModifierStatutCandidatureDto } from "@plateforme/shared";
import { utilisateurConnecte } from "../middlewares/auth.middleware.js";
import { ErreurHttp, introuvable } from "../middlewares/erreurs.middleware.js";
import {
  listerCandidaturesDuCandidat,
  modifierStatutCandidature,
  trouverRecruteurDeLaCandidature,
} from "../models/candidature.model.js";
import { CandidaturePresenterClasse, OPTIONS_PRESENTER } from "../presenters/index.js";
import { lireId, type ParamsId, type Requete } from "./requete.types.js";

/**
 * `GET /api/moi/candidatures` (candidat) : candidatures de l'utilisateur connecté.
 *
 * @param req - Requête authentifiée par `authentifier("candidat")`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `CandidaturePresenter[]`, les plus récentes d'abord.
 * @remarks Ne modifie aucune donnée. Un candidat qui n'a jamais postulé reçoit `[]`.
 * @throws {@link ErreurHttp} 401 si la route n'est pas protégée par `authentifier()`.
 */
export async function mesCandidatures(req: Request, res: Response<CandidaturePresenter[]>) {
  const candidatures = await listerCandidaturesDuCandidat(utilisateurConnecte(req).id);
  res.json(plainToInstance(CandidaturePresenterClasse, candidatures, OPTIONS_PRESENTER));
}

/**
 * `PATCH /api/candidatures/:id/statut` (recruteur) : change le statut d'une candidature.
 *
 * @param req - Paramètre `:id` et corps validé par `ModifierStatutCandidatureValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec le `CandidaturePresenter` à jour.
 * @remarks Modifie la candidature en base. Seul le recruteur propriétaire de l'offre visée y a droit.
 * @throws {@link ErreurHttp} 400 si l'id n'est pas un entier positif.
 * @throws {@link ErreurHttp} 404 si la candidature n'existe pas.
 * @throws {@link ErreurHttp} 403 si elle concerne l'offre d'un autre recruteur.
 */
export async function changerStatut(
  req: Requete<ParamsId, ModifierStatutCandidatureDto>,
  res: Response<CandidaturePresenter>,
) {
  const id = lireId(req.params.id);
  const recruteurId = await trouverRecruteurDeLaCandidature(id);
  if (recruteurId === undefined) throw introuvable("Candidature");
  if (recruteurId !== utilisateurConnecte(req).id) throw new ErreurHttp(403, "Cette candidature ne concerne pas vos offres");

  const candidature = await modifierStatutCandidature(id, req.body.statut);
  if (!candidature) throw introuvable("Candidature");
  res.json(plainToInstance(CandidaturePresenterClasse, candidature, OPTIONS_PRESENTER));
}
