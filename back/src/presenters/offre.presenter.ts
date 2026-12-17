import { Expose, Type } from "class-transformer";
import type {
  EntrepriseResumePresenter,
  ModeTravail,
  OffrePresenter,
  OffreResumePresenter,
  TypeContrat,
} from "@plateforme/shared";
import type { OffreDetailEntity } from "../entities/index.js";
import { EntrepriseResumePresenterClasse } from "./entreprise.presenter.js";
import { DateVersIso, NullVersUndefined, versPresenter } from "./transformer.js";

export class OffreResumePresenterClasse implements OffreResumePresenter {
  @Expose() id!: number;
  @Expose() titre!: string;
  @Expose() @Type(() => EntrepriseResumePresenterClasse) entreprise!: EntrepriseResumePresenter;
}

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

export function presentOffre(o: OffreDetailEntity): OffrePresenter {
  return versPresenter(OffrePresenterClasse, o);
}

export function presentOffreResume(o: OffreDetailEntity): OffreResumePresenter {
  return versPresenter(OffreResumePresenterClasse, o);
}
