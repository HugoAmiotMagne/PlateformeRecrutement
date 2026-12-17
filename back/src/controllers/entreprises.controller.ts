import type { Request, Response } from "express";
import type { CreerEntrepriseDto, EntreprisePresenter, ModifierEntrepriseDto } from "@plateforme/shared";
import { introuvable } from "../middlewares/erreurs.middleware.js";
import { creerEntreprise, listerEntreprises, modifierEntreprise, trouverEntreprise } from "../models/entreprise.model.js";
import { presentEntreprise } from "../presenters/index.js";
import { lireId, type ParamsId, type ParamsVides, type Requete } from "./requete.types.js";

/** GET /api/entreprises */
export async function lister(_req: Request, res: Response<EntreprisePresenter[]>) {
  const entreprises = await listerEntreprises();
  res.json(entreprises.map(presentEntreprise));
}

/** GET /api/entreprises/:id */
export async function detail(req: Request<ParamsId>, res: Response<EntreprisePresenter>) {
  const entreprise = await trouverEntreprise(lireId(req.params.id));
  if (!entreprise) throw introuvable("Entreprise");
  res.json(presentEntreprise(entreprise));
}

/** POST /api/entreprises (recruteur) */
export async function creer(req: Requete<ParamsVides, CreerEntrepriseDto>, res: Response<EntreprisePresenter>) {
  const entreprise = await creerEntreprise(req.body);
  res.status(201).json(presentEntreprise(entreprise));
}

/** PATCH /api/entreprises/:id (recruteur) */
export async function modifier(req: Requete<ParamsId, ModifierEntrepriseDto>, res: Response<EntreprisePresenter>) {
  const entreprise = await modifierEntreprise(lireId(req.params.id), req.body);
  if (!entreprise) throw introuvable("Entreprise");
  res.json(presentEntreprise(entreprise));
}
