/**
 * Types et utilitaires communs aux controllers.
 * @packageDocumentation
 */
import type { Request } from "express";
import { ErreurHttp } from "../middlewares/erreurs.middleware.js";

/** Paramètre d'URL `:id`. */
export type ParamsId = { id: string };

/**
 * Requête Express typée.
 *
 * @typeParam Params - Paramètres d'URL, ex : {@link ParamsId}.
 * @typeParam Corps - Corps de la requête (un DTO de shared).
 * @typeParam Query - Query string.
 * @remarks Le typage ne vérifie rien à l'exécution : c'est `valider()` qui garantit que le corps respecte le DTO.
 *
 * @example
 * ```ts
 * async function publierOffre(req: Requete<ParamsVides, CreerOffreDto>, res: Response<OffrePresenter>) {}
 * ```
 */
export type Requete<Params = Record<string, string>, Corps = unknown, Query = Record<string, string>> = Request<
  Params,
  unknown,
  Corps,
  Query
>;

/**
 * Convertit le paramètre d'URL `:id` en nombre.
 *
 * @param valeur - Texte de l'URL, ex : `"12"`.
 * @returns L'id, un entier supérieur ou égal à 1.
 * @remarks Fonction pure. `"1.5"`, `"0"`, `"-3"` et `"abc"` sont refusés.
 * @throws {@link ErreurHttp} 400 si ce n'est pas un entier positif.
 *
 * @example
 * ```ts
 * lireId("12");  // 12
 * lireId("abc"); // ErreurHttp 400 « Identifiant invalide »
 * ```
 */
export function lireId(valeur: string): number {
  const id = Number(valeur);
  if (!Number.isInteger(id) || id < 1) throw new ErreurHttp(400, "Identifiant invalide");
  return id;
}

/** Route sans paramètre d'URL. */
export type ParamsVides = Record<string, never>;
