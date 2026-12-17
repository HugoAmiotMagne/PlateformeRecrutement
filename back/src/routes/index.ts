import { Router } from "express";
import { connexion, inscription } from "../controllers/auth.controller.js";
import { changerStatut, mesCandidatures } from "../controllers/candidatures.controller.js";
import * as entreprises from "../controllers/entreprises.controller.js";
import {
  candidaturesDeLOffre,
  detailOffre,
  listerOffres,
  mesOffres,
  mettreAJourOffre,
  postuler,
  publierOffre,
} from "../controllers/offres.controller.js";
import { authentifier } from "../middlewares/auth.middleware.js";
import { valider } from "../middlewares/valider.middleware.js";
import {
  ConnexionValidator,
  CreerCandidatureValidator,
  CreerEntrepriseValidator,
  CreerOffreValidator,
  FiltresOffresValidator,
  InscriptionValidator,
  ModifierEntrepriseValidator,
  ModifierOffreValidator,
  ModifierStatutCandidatureValidator,
} from "../validators/index.js";

/**
 * Toutes les routes de l'API, montées sur `/api` dans `index.ts`.
 * Ordre des middlewares : authentification → validation → controller.
 */
export const routes = Router();

// Authentification
routes.post("/auth/inscription", valider(InscriptionValidator), inscription);
routes.post("/auth/connexion", valider(ConnexionValidator), connexion);

// Offres
routes.get("/offres", valider(FiltresOffresValidator, "query"), listerOffres);
routes.get("/offres/:id", detailOffre);
routes.post("/offres", authentifier("recruteur"), valider(CreerOffreValidator), publierOffre);
routes.patch("/offres/:id", authentifier("recruteur"), valider(ModifierOffreValidator), mettreAJourOffre);

// Candidatures
routes.get("/offres/:id/candidatures", authentifier("recruteur"), candidaturesDeLOffre);
routes.post("/offres/:id/candidatures", authentifier("candidat"), valider(CreerCandidatureValidator), postuler);
routes.patch(
  "/candidatures/:id/statut",
  authentifier("recruteur"),
  valider(ModifierStatutCandidatureValidator),
  changerStatut,
);

// Entreprises
routes.get("/entreprises", entreprises.lister);
routes.get("/entreprises/:id", entreprises.detail);
routes.post("/entreprises", authentifier("recruteur"), valider(CreerEntrepriseValidator), entreprises.creer);
routes.patch("/entreprises/:id", authentifier("recruteur"), valider(ModifierEntrepriseValidator), entreprises.modifier);

// Espace personnel de l'utilisateur connecté
routes.get("/moi/offres", authentifier("recruteur"), mesOffres);
routes.get("/moi/candidatures", authentifier("candidat"), mesCandidatures);
