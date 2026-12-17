/**
 * Classes presenter des entreprises (entity snake_case → réponse camelCase).
 * @packageDocumentation
 */
import { Expose } from "class-transformer";
import type { EntreprisePresenter, EntrepriseResumePresenter } from "@plateforme/shared";
import { DateVersIso, NullVersUndefined } from "./transformer.js";

/**
 * Résumé d'une entreprise, affiché dans une offre.
 */
export class EntrepriseResumePresenterClasse implements EntrepriseResumePresenter {
  @Expose() id!: number;
  @Expose() nom!: string;
  @Expose() ville!: string;
  @Expose({ name: "logo_url" }) @NullVersUndefined() logoUrl?: string;
}

/**
 * Fiche complète d'une entreprise.
 *
 * @remarks Les colonnes vides (`NULL`) sont absentes du JSON.
 */
export class EntreprisePresenterClasse extends EntrepriseResumePresenterClasse implements EntreprisePresenter {
  @Expose() @NullVersUndefined() description?: string;
  @Expose({ name: "site_web" }) @NullVersUndefined() siteWeb?: string;
  @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string;
}
