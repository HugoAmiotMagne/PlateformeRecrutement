import { Expose } from "class-transformer";
import type { Role, UtilisateurPresenter, UtilisateurResumePresenter } from "@plateforme/shared";
import type { UtilisateurEntity } from "../entities/index.js";
import { DateVersIso, NullVersUndefined, versPresenter } from "./transformer.js";

export class UtilisateurResumePresenterClasse implements UtilisateurResumePresenter {
  @Expose() id!: number;
  @Expose() nom!: string;
  @Expose() prenom!: string;
  @Expose() email!: string;
}

/** mot_de_passe_hash n'a pas de @Expose : il n'est jamais recopié. */
export class UtilisateurPresenterClasse extends UtilisateurResumePresenterClasse implements UtilisateurPresenter {
  @Expose() role!: Role;
  @Expose() @NullVersUndefined() telephone?: string;
  @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string;
}

export function presentUtilisateur(u: UtilisateurEntity): UtilisateurPresenter {
  return versPresenter(UtilisateurPresenterClasse, u);
}

export function presentUtilisateurResume(u: UtilisateurEntity): UtilisateurResumePresenter {
  return versPresenter(UtilisateurResumePresenterClasse, u);
}
