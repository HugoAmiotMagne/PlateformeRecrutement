/**
 * Presenters communs à plusieurs ressources.
 * @packageDocumentation
 */
import type { ListePresenter } from "@plateforme/shared";

/** Nombre d'éléments par page dans les listes paginées. */
export const PAR_PAGE_DEFAUT = 20;

/**
 * Emballe une page de résultats dans le format paginé commun.
 *
 * @typeParam T - Type des éléments, déjà convertis en presenters.
 * @param donnees - Éléments de la page.
 * @param total - Nombre total d'éléments, toutes pages confondues.
 * @param page - Numéro de la page, à partir de 1.
 * @param parPage - Taille d'une page ({@link PAR_PAGE_DEFAUT} par défaut).
 * @returns Un `ListePresenter<T>`.
 * @remarks Ne modifie aucune donnée. Une page au-delà de la dernière donne `donnees: []`, avec le vrai `total`.
 *
 * @example
 * ```ts
 * presentListe([offreA, offreB], 42, 3); // { donnees: [...], total: 42, page: 3, parPage: 20 }
 * ```
 */
export function presentListe<T>(donnees: T[], total: number, page: number, parPage = PAR_PAGE_DEFAUT): ListePresenter<T> {
  return { donnees, total, page, parPage };
}
