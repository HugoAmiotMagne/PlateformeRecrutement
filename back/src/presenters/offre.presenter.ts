/**
 * Classes presenter des offres (entity snake_case → réponse camelCase).
 * @packageDocumentation
 */
import { Expose, Type } from "class-transformer";
import type {
  EntrepriseResumePresenter,
  ModeTravail,
  OffrePresenter,
  OffreResumePresenter,
  TypeContrat,
} from "@plateforme/shared";
import { EntrepriseResumePresenterClasse } from "./entreprise.presenter.js";
import { DateVersIso, NullVersUndefined } from "./transformer.js";

/**
 * Résumé d'une offre, affiché dans une candidature.
 *
 * @remarks `@Type` convertit aussi l'entreprise imbriquée avec sa propre classe presenter.
 */
export class OffreResumePresenterClasse implements OffreResumePresenter {
  @Expose() id!: number;
  @Expose() titre!: string;
  @Expose() @Type(() => EntrepriseResumePresenterClasse) entreprise!: EntrepriseResumePresenter;
}

/**
 * Offre complète, avec le résumé de son entreprise.
 *
 * @remarks Un salaire non renseigné (`NULL`) est absent du JSON.
 */
export class OffrePresenterClasse extends OffreResumePresenterClasse implements OffrePresenter {
  @Expose() description!: string;
  @Expose() ville!: string;
  @Expose({ name: "type_contrat" }) typeContrat!: TypeContrat;
  @Expose({ name: "mode_travail" }) modeTravail!: ModeTravail;
  @Expose({ name: "salaire_min" }) @NullVersUndefined() salaireMin?: number;
  @Expose({ name: "salaire_max" }) @NullVersUndefined() salaireMax?: number;
  @Expose({ name: "est_active" }) estActive!: boolean;
  @Expose({ name: "recruteur_id" }) recruteurId!: number;
  @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string;
}
