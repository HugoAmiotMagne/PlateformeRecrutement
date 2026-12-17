import type { Response } from "express";
import bcrypt from "bcryptjs";
import type { AuthPresenter, ConnexionDto, InscriptionDto } from "@plateforme/shared";
import type { UtilisateurEntity } from "../entities/index.js";
import { creerToken } from "../middlewares/auth.middleware.js";
import { ErreurHttp } from "../middlewares/erreurs.middleware.js";
import { creerUtilisateur, trouverUtilisateurParEmail } from "../models/utilisateur.model.js";
import { presentUtilisateur } from "../presenters/index.js";
import type { ParamsVides, Requete } from "./requete.types.js";

const TOURS_BCRYPT = 10;

function reponseAuth(utilisateur: UtilisateurEntity): AuthPresenter {
  return {
    token: creerToken({ id: utilisateur.id, role: utilisateur.role }),
    utilisateur: presentUtilisateur(utilisateur),
  };
}

/** POST /api/auth/inscription */
export async function inscription(req: Requete<ParamsVides, InscriptionDto>, res: Response<AuthPresenter>) {
  const { motDePasse, telephone, ...infos } = req.body;
  const utilisateur = await creerUtilisateur({
    ...infos,
    telephone: telephone ?? null,
    mot_de_passe_hash: await bcrypt.hash(motDePasse, TOURS_BCRYPT),
  });
  res.status(201).json(reponseAuth(utilisateur));
}

/** POST /api/auth/connexion */
export async function connexion(req: Requete<ParamsVides, ConnexionDto>, res: Response<AuthPresenter>) {
  const utilisateur = await trouverUtilisateurParEmail(req.body.email);
  // Même message dans les deux cas : on ne révèle pas si l'email existe.
  if (!utilisateur || !(await bcrypt.compare(req.body.motDePasse, utilisateur.mot_de_passe_hash))) {
    throw new ErreurHttp(401, "Email ou mot de passe incorrect");
  }
  res.json(reponseAuth(utilisateur));
}
