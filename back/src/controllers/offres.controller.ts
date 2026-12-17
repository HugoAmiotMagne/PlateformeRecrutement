import type { Request, Response } from "express";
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
import { PAR_PAGE_DEFAUT, presentCandidature, presentListe, presentOffre } from "../presenters/index.js";
import { lireId, type ParamsId, type ParamsVides, type Requete } from "./requete.types.js";

/** L'offre existe et appartient au recruteur connecté, sinon 404 / 403. */
async function offreDuRecruteur(req: Request<ParamsId>): Promise<OffreDetailEntity> {
  const offre = await trouverOffre(lireId(req.params.id));
  if (!offre) throw introuvable("Offre");
  if (offre.recruteur_id !== utilisateurConnecte(req).id) throw new ErreurHttp(403, "Cette offre ne vous appartient pas");
  return offre;
}

/** GET /api/offres?recherche=&ville=&typeContrat=&modeTravail=&page= */
export async function listerOffres(
  req: Requete<ParamsVides, unknown, FiltresOffresDto>,
  res: Response<ListePresenter<OffrePresenter>>,
) {
  const page = req.query.page ?? 1;
  const { offres, total } = await rechercherOffres(req.query, page, PAR_PAGE_DEFAUT);
  res.json(presentListe(offres.map(presentOffre), total, page));
}

/** GET /api/offres/:id */
export async function detailOffre(req: Request<ParamsId>, res: Response<OffrePresenter>) {
  const offre = await trouverOffre(lireId(req.params.id));
  if (!offre) throw introuvable("Offre");
  res.json(presentOffre(offre));
}

/** POST /api/offres (recruteur) */
export async function publierOffre(req: Requete<ParamsVides, CreerOffreDto>, res: Response<OffrePresenter>) {
  if (!(await trouverEntreprise(req.body.entrepriseId))) throw new ErreurHttp(400, "Cette entreprise n'existe pas");
  const offre = await creerOffre(req.body, utilisateurConnecte(req).id);
  if (!offre) throw introuvable("Offre");
  res.status(201).json(presentOffre(offre));
}

/** PATCH /api/offres/:id (recruteur propriétaire) */
export async function mettreAJourOffre(req: Requete<ParamsId, ModifierOffreDto>, res: Response<OffrePresenter>) {
  const { id } = await offreDuRecruteur(req);
  const offre = await modifierOffre(id, req.body);
  if (!offre) throw introuvable("Offre");
  res.json(presentOffre(offre));
}

/** GET /api/moi/offres (recruteur) : toutes ses offres, actives ou non. */
export async function mesOffres(req: Request, res: Response<OffrePresenter[]>) {
  const offres = await listerOffresDuRecruteur(utilisateurConnecte(req).id);
  res.json(offres.map(presentOffre));
}

/** GET /api/offres/:id/candidatures (recruteur propriétaire) */
export async function candidaturesDeLOffre(req: Request<ParamsId>, res: Response<CandidaturePresenter[]>) {
  const { id } = await offreDuRecruteur(req);
  const candidatures = await listerCandidaturesDeLOffre(id);
  res.json(candidatures.map(presentCandidature));
}

/** POST /api/offres/:id/candidatures (candidat) */
export async function postuler(req: Requete<ParamsId, CreerCandidatureDto>, res: Response<CandidaturePresenter>) {
  const offre = await trouverOffre(lireId(req.params.id));
  if (!offre) throw introuvable("Offre");
  if (!offre.est_active) throw new ErreurHttp(400, "Cette offre n'accepte plus de candidatures");

  const candidature = await creerCandidature(offre.id, utilisateurConnecte(req).id, req.body);
  if (!candidature) throw introuvable("Candidature");
  res.status(201).json(presentCandidature(candidature));
}
