/**
 * Routes des entreprises.
 * @packageDocumentation
 */
import type { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import type { CreerEntrepriseDto, EntreprisePresenter, ModifierEntrepriseDto } from "@plateforme/shared";
import { introuvable } from "../middlewares/erreurs.middleware.js";
import { creerEntreprise, listerEntreprises, modifierEntreprise, trouverEntreprise } from "../models/entreprise.model.js";
import { EntreprisePresenterClasse, OPTIONS_PRESENTER } from "../presenters/index.js";
import { lireId, type ParamsId, type ParamsVides, type Requete } from "./requete.types.js";

/**
 * `GET /api/entreprises` : liste publique des entreprises.
 *
 * @param _req - Requête (non utilisée).
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `EntreprisePresenter[]` trié par nom.
 * @remarks Ne modifie aucune donnée. Pas de pagination.
 */
export async function lister(_req: Request, res: Response<EntreprisePresenter[]>) {
  const entreprises = await listerEntreprises();
  res.json(plainToInstance(EntreprisePresenterClasse, entreprises, OPTIONS_PRESENTER));
}

/**
 * `GET /api/entreprises/:id` : fiche publique d'une entreprise.
 *
 * @param req - Requête avec le paramètre `:id`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `EntreprisePresenter`.
 * @remarks Ne modifie aucune donnée.
 * @throws {@link ErreurHttp} 400 si l'id n'est pas un entier positif.
 * @throws {@link ErreurHttp} 404 si l'entreprise n'existe pas.
 */
export async function detail(req: Request<ParamsId>, res: Response<EntreprisePresenter>) {
  const entreprise = await trouverEntreprise(lireId(req.params.id));
  if (!entreprise) throw introuvable("Entreprise");
  res.json(plainToInstance(EntreprisePresenterClasse, entreprise, OPTIONS_PRESENTER));
}

/**
 * `POST /api/entreprises` (recruteur) : crée une entreprise.
 *
 * @param req - Corps validé par `CreerEntrepriseValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 201 avec l'`EntreprisePresenter` créé.
 * @remarks Insère une ligne en base. L'entreprise n'est rattachée à aucun recruteur.
 */
export async function creer(req: Requete<ParamsVides, CreerEntrepriseDto>, res: Response<EntreprisePresenter>) {
  const entreprise = await creerEntreprise(req.body);
  res.status(201).json(plainToInstance(EntreprisePresenterClasse, entreprise, OPTIONS_PRESENTER));
}

/**
 * `PATCH /api/entreprises/:id` (recruteur) : modification partielle d'une entreprise.
 *
 * @param req - Paramètre `:id` et corps validé par `ModifierEntrepriseValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec l'`EntreprisePresenter` à jour.
 * @remarks
 * Modifie seulement les champs envoyés. Un corps vide renvoie l'entreprise inchangée.
 * Tout recruteur peut modifier n'importe quelle entreprise (pas de propriétaire).
 * @throws {@link ErreurHttp} 400 si l'id n'est pas un entier positif.
 * @throws {@link ErreurHttp} 404 si l'entreprise n'existe pas.
 */
export async function modifier(req: Requete<ParamsId, ModifierEntrepriseDto>, res: Response<EntreprisePresenter>) {
  const entreprise = await modifierEntreprise(lireId(req.params.id), req.body);
  if (!entreprise) throw introuvable("Entreprise");
  res.json(plainToInstance(EntreprisePresenterClasse, entreprise, OPTIONS_PRESENTER));
}
