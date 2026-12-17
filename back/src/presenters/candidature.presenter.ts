/**
 * Classe presenter des candidatures (entity snake_case → réponse camelCase).
 * @packageDocumentation
 */
import { Expose, Type } from "class-transformer";
import type {
  CandidaturePresenter,
  OffreResumePresenter,
  StatutCandidature,
  UtilisateurResumePresenter,
} from "@plateforme/shared";
import { OffreResumePresenterClasse } from "./offre.presenter.js";
import { UtilisateurResumePresenterClasse } from "./utilisateur.presenter.js";
import { DateVersIso, NullVersUndefined } from "./transformer.js";

/**
 * Candidature complète : offre visée (avec son entreprise) et candidat.
 *
 * @remarks La lettre de motivation est absente du JSON si le candidat n'en a pas écrit.
 */
export class CandidaturePresenterClasse implements CandidaturePresenter {
  @Expose() id!: number;
  @Expose() @Type(() => OffreResumePresenterClasse) offre!: OffreResumePresenter;
  @Expose() @Type(() => UtilisateurResumePresenterClasse) candidat!: UtilisateurResumePresenter;
  @Expose({ name: "cv_url" }) cvUrl!: string;
  @Expose({ name: "lettre_motivation" }) @NullVersUndefined() lettreMotivation?: string;
  @Expose() statut!: StatutCandidature;
  @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string;
}
