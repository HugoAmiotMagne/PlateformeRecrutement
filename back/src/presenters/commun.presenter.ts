import type { ListePresenter } from "@plateforme/shared";

export const PAR_PAGE_DEFAUT = 20;

export function presentListe<T>(donnees: T[], total: number, page: number, parPage = PAR_PAGE_DEFAUT): ListePresenter<T> {
  return { donnees, total, page, parPage };
}
