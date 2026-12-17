import type { NextFunction, Request, Response } from "express";
import type { ErreurPresenter } from "@plateforme/shared";

/** Erreur "prévue" : le statut et le message sont renvoyés tels quels au client. */
export class ErreurHttp extends Error {
  constructor(
    public readonly statut: 400 | 401 | 403 | 404 | 409,
    message: string,
  ) {
    super(message);
  }
}

export const introuvable = (quoi: string) => new ErreurHttp(404, `${quoi} introuvable`);

/** Ce qu'on lit d'une erreur renvoyée par Postgres. */
interface ErreurPostgres {
  code: string;
  constraint?: string;
}

function estErreurPostgres(erreur: unknown): erreur is ErreurPostgres {
  return typeof erreur === "object" && erreur !== null && "code" in erreur && typeof erreur.code === "string";
}

/** Erreur de express.json() quand le corps n'est pas du JSON valide. */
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

export function routeIntrouvable(req: Request, res: Response<ErreurPresenter>): void {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.path}` });
}

/** Dernier middleware : transforme toute erreur en réponse JSON { message }. */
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
