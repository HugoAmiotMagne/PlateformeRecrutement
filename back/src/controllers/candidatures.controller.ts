import type { Request, Response } from "express";
import type { CandidaturePresenter, ModifierStatutCandidatureDto } from "@plateforme/shared";
import { utilisateurConnecte } from "../middlewares/auth.middleware.js";
import { ErreurHttp, introuvable } from "../middlewares/erreurs.middleware.js";
import {
  listerCandidaturesDuCandidat,
  modifierStatutCandidature,
  trouverRecruteurDeLaCandidature,
} from "../models/candidature.model.js";
import { presentCandidature } from "../presenters/index.js";
import { lireId, type ParamsId, type Requete } from "./requete.types.js";

/** GET /api/moi/candidatures (candidat) */
export async function mesCandidatures(req: Request, res: Response<CandidaturePresenter[]>) {
  const candidatures = await listerCandidaturesDuCandidat(utilisateurConnecte(req).id);
  res.json(candidatures.map(presentCandidature));
}

/** PATCH /api/candidatures/:id/statut (recruteur propriétaire de l'offre) */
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
  res.json(presentCandidature(candidature));
}
