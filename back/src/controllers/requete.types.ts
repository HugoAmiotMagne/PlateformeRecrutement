import type { Request } from "express";
import { ErreurHttp } from "../middlewares/erreurs.middleware.js";

/** Paramètre d'URL `:id`. */
export type ParamsId = { id: string };

/** Requête typée : paramètres d'URL, corps (DTO) et query string. */
export type Requete<Params = Record<string, string>, Corps = unknown, Query = Record<string, string>> = Request<
  Params,
  unknown,
  Corps,
  Query
>;

/** "12" -> 12, sinon erreur 400. */
export function lireId(valeur: string): number {
  const id = Number(valeur);
  if (!Number.isInteger(id) || id < 1) throw new ErreurHttp(400, "Identifiant invalide");
  return id;
}

/** Route sans paramètre d'URL. */
export type ParamsVides = Record<string, never>;
