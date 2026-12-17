import { Expose } from "class-transformer";
import type { EntreprisePresenter, EntrepriseResumePresenter } from "@plateforme/shared";
import type { EntrepriseEntity } from "../entities/index.js";
import { DateVersIso, NullVersUndefined, versPresenter } from "./transformer.js";

export class EntrepriseResumePresenterClasse implements EntrepriseResumePresenter {
  @Expose() id!: number;
  @Expose() nom!: string;
  @Expose() ville!: string;
  @Expose({ name: "logo_url" }) @NullVersUndefined() logoUrl?: string;
}

export class EntreprisePresenterClasse extends EntrepriseResumePresenterClasse implements EntreprisePresenter {
  @Expose() @NullVersUndefined() description?: string;
  @Expose({ name: "site_web" }) @NullVersUndefined() siteWeb?: string;
  @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string;
}

export function presentEntreprise(e: EntrepriseEntity): EntreprisePresenter {
  return versPresenter(EntreprisePresenterClasse, e);
}

export function presentEntrepriseResume(e: EntrepriseEntity): EntrepriseResumePresenter {
  return versPresenter(EntrepriseResumePresenterClasse, e);
}
