/**
 * Gestion centralisée des erreurs : toutes les erreurs deviennent une réponse JSON `ErreurPresenter`.
 * @packageDocumentation
 */
import type { NextFunction, Request, Response } from "express";
import type { ErreurPresenter } from "@plateforme/shared";

/**
 * Erreur « prévue » : son statut et son message sont renvoyés tels quels au client.
 *
 * @remarks Il suffit de la lancer avec `throw` : Express 5 la transmet à {@link gererErreurs}.
 *
 * @example
 * ```ts
 * if (!offre) throw new ErreurHttp(404, "Offre introuvable");
 * ```
 */
export class ErreurHttp extends Error {
  constructor(
    /** Code HTTP renvoyé */
    public readonly statut: 400 | 401 | 403 | 404 | 409,
    /** Message affiché à l'utilisateur */
    message: string,
  ) {
    super(message);
  }
}

/**
 * Raccourci pour une erreur 404.
 *
 * @param quoi - Nom de la ressource, ex : `"Offre"`.
 * @returns Une {@link ErreurHttp} 404 « Offre introuvable » (à lancer avec `throw`).
 *
 * @example
 * ```ts
 * if (!entreprise) throw introuvable("Entreprise");
 * ```
 */
export const introuvable = (quoi: string) => new ErreurHttp(404, `${quoi} introuvable`);

/** Ce qu'on lit d'une erreur renvoyée par Postgres. */
interface ErreurPostgres {
  code: string;
  constraint?: string;
}

/**
 * @param erreur - Erreur attrapée.
 * @returns `true` si elle vient de Postgres (elle a un `code` texte, ex : `"23505"`).
 */
function estErreurPostgres(erreur: unknown): erreur is ErreurPostgres {
  return typeof erreur === "object" && erreur !== null && "code" in erreur && typeof erreur.code === "string";
}

/**
 * @param erreur - Erreur attrapée.
 * @returns `true` si c'est l'erreur de `express.json()` pour un corps qui n'est pas du JSON valide.
 */
function estErreurJson(erreur: unknown): boolean {
  return typeof erreur === "object" && erreur !== null && "type" in erreur && erreur.type === "entity.parse.failed";
}

type ReponseErreur = { statut: number; message: string };

/** Contraintes du schéma SQL -> message lisible. */
const CONTRAINTES: Record<string, ReponseErreur> = {
  utilisateurs_email_key: { statut: 409, message: "Cet email est déjà utilisé" },
  candidatures_offre_id_candidat_id_key: { statut: 409, message: "Vous avez déjà postulé à cette offre" },
  offres_check: { statut: 400, message: "Le salaire minimum doit être inférieur ou égal au salaire maximum" },
  offres_entreprise_id_fkey: { statut: 400, message: "Cette entreprise n'existe pas" },
};

/** Codes d'erreur Postgres -> réponse par défaut. */
const CODES_POSTGRES: Record<string, ReponseErreur> = {
  "23505": { statut: 409, message: "Cette ressource existe déjà" },
  "23503": { statut: 400, message: "Une ressource liée n'existe pas" },
  "23514": { statut: 400, message: "Données incohérentes" },
};

/**
 * Middleware placé après toutes les routes : répond 404 pour une URL inconnue.
 *
 * @param req - Requête ; sa méthode et son chemin sont repris dans le message.
 * @param res - Réponse Express.
 * @returns Rien : répond 404 avec un `ErreurPresenter`.
 */
export function routeIntrouvable(req: Request, res: Response<ErreurPresenter>): void {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.path}` });
}

/**
 * Dernier middleware : transforme n'importe quelle erreur en réponse JSON `ErreurPresenter`.
 *
 * @param erreur - L'erreur levée, de type `unknown` (n'importe quoi peut être lancé avec `throw`).
 * @param _req - Requête (non utilisée).
 * @param res - Réponse Express.
 * @param _next - Requis par Express pour reconnaître un middleware d'erreur (4 paramètres).
 * @returns Rien : répond toujours, et ne relance jamais l'erreur.
 * @remarks
 * - {@link ErreurHttp} : statut et message conservés.
 * - JSON mal formé : 400.
 * - Contrainte Postgres connue (unicité, clé étrangère, CHECK) : 400 ou 409 avec un message lisible.
 * - Autre : 500 avec un message générique ; le détail n'est écrit que dans les logs du serveur.
 */
export function gererErreurs(erreur: unknown, _req: Request, res: Response<ErreurPresenter>, _next: NextFunction): void {
  if (erreur instanceof ErreurHttp) {
    res.status(erreur.statut).json({ message: erreur.message });
    return;
  }
  if (estErreurJson(erreur)) {
    res.status(400).json({ message: "Le corps de la requête n'est pas un JSON valide" });
    return;
  }
  if (estErreurPostgres(erreur)) {
    const connue = (erreur.constraint && CONTRAINTES[erreur.constraint]) || CODES_POSTGRES[erreur.code];
    if (connue) {
      res.status(connue.statut).json({ message: connue.message });
      return;
    }
  }
  console.error(erreur);
  res.status(500).json({ message: "Erreur interne du serveur" });
}
