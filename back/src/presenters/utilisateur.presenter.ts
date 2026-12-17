/**
 * Classes presenter des utilisateurs (entity snake_case → réponse camelCase).
 * @packageDocumentation
 */
import { Expose } from "class-transformer";
import type { Role, UtilisateurPresenter, UtilisateurResumePresenter } from "@plateforme/shared";
import { DateVersIso, NullVersUndefined } from "./transformer.js";

/**
 * Résumé d'un utilisateur, affiché à l'intérieur d'un autre objet (ex : le candidat d'une candidature).
 */
export class UtilisateurResumePresenterClasse implements UtilisateurResumePresenter {
  @Expose() id!: number;
  @Expose() nom!: string;
  @Expose() prenom!: string;
  @Expose() email!: string;
}

/**
 * Profil complet d'un utilisateur.
 *
 * @remarks `mot_de_passe_hash` n'a pas de `@Expose` : il n'est jamais recopié dans la réponse.
 */
export class UtilisateurPresenterClasse extends UtilisateurResumePresenterClasse implements UtilisateurPresenter {
  @Expose() role!: Role;
  @Expose() @NullVersUndefined() telephone?: string;
  @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string;
}
