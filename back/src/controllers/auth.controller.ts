/**
 * Inscription et connexion.
 * @packageDocumentation
 */
import type { Response } from "express";
import bcrypt from "bcryptjs";
import { plainToInstance } from "class-transformer";
import type { AuthPresenter, ConnexionDto, InscriptionDto } from "@plateforme/shared";
import type { UtilisateurEntity } from "../entities/index.js";
import { creerToken } from "../middlewares/auth.middleware.js";
import { ErreurHttp } from "../middlewares/erreurs.middleware.js";
import { creerUtilisateur, trouverUtilisateurParEmail } from "../models/utilisateur.model.js";
import { OPTIONS_PRESENTER, UtilisateurPresenterClasse } from "../presenters/index.js";
import type { ParamsVides, Requete } from "./requete.types.js";

/** Coût du hachage bcrypt (2^10 tours). */
const TOURS_BCRYPT = 10;

/**
 * Construit la réponse commune à l'inscription et à la connexion.
 *
 * @param utilisateur - Utilisateur qui vient de s'inscrire ou de se connecter.
 * @returns Un token JWT valable 7 jours et le profil public de l'utilisateur.
 * @remarks Le profil passe par `plainToInstance` : le hash du mot de passe n'est jamais renvoyé.
 */
function reponseAuth(utilisateur: UtilisateurEntity): AuthPresenter {
  return {
    token: creerToken({ id: utilisateur.id, role: utilisateur.role }),
    utilisateur: plainToInstance(UtilisateurPresenterClasse, utilisateur, OPTIONS_PRESENTER),
  };
}

/**
 * `POST /api/auth/inscription` : crée un compte et connecte directement l'utilisateur.
 *
 * @param req - Corps validé par `InscriptionValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 201 avec un `AuthPresenter`.
 * @remarks Crée un utilisateur en base. Le mot de passe est haché avec bcrypt et l'email enregistré en minuscules.
 * @throws Erreur Postgres `utilisateurs_email_key` (409 via `gererErreurs`) si l'email est déjà utilisé.
 */
export async function inscription(req: Requete<ParamsVides, InscriptionDto>, res: Response<AuthPresenter>) {
  const { motDePasse, telephone, ...infos } = req.body;
  const utilisateur = await creerUtilisateur({
    ...infos,
    telephone: telephone ?? null,
    mot_de_passe_hash: await bcrypt.hash(motDePasse, TOURS_BCRYPT),
  });
  res.status(201).json(reponseAuth(utilisateur));
}

/**
 * `POST /api/auth/connexion` : vérifie les identifiants et renvoie un token.
 *
 * @param req - Corps validé par `ConnexionValidator`.
 * @param res - Réponse Express.
 * @returns Rien : répond 200 avec un `AuthPresenter`.
 * @remarks
 * Ne modifie aucune donnée. Le message d'erreur est le même si l'email est inconnu
 * ou si le mot de passe est faux, pour ne pas révéler quels emails sont inscrits.
 * @throws {@link ErreurHttp} 401 si l'email ou le mot de passe est incorrect.
 */
export async function connexion(req: Requete<ParamsVides, ConnexionDto>, res: Response<AuthPresenter>) {
  const utilisateur = await trouverUtilisateurParEmail(req.body.email);
  if (!utilisateur || !(await bcrypt.compare(req.body.motDePasse, utilisateur.mot_de_passe_hash))) {
    throw new ErreurHttp(401, "Email ou mot de passe incorrect");
  }
  res.json(reponseAuth(utilisateur));
}
