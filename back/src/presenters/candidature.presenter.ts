import { Expose, Type } from "class-transformer";
import type {
  CandidaturePresenter,
  OffreResumePresenter,
  StatutCandidature,
  UtilisateurResumePresenter,
} from "@plateforme/shared";
import type { CandidatureDetailEntity } from "../entities/index.js";
import { OffreResumePresenterClasse } from "./offre.presenter.js";
import { UtilisateurResumePresenterClasse } from "./utilisateur.presenter.js";
import { DateVersIso, NullVersUndefined, versPresenter } from "./transformer.js";

export class CandidaturePresenterClasse implements CandidaturePresenter {
  @Expose() id!: number;
  @Expose() @Type(() => OffreResumePresenterClasse) offre!: OffreResumePresenter;
  @Expose() @Type(() => UtilisateurResumePresenterClasse) candidat!: UtilisateurResumePresenter;
  @Expose({ name: "cv_url" }) cvUrl!: string;
  @Expose({ name: "lettre_motivation" }) @NullVersUndefined() lettreMotivation?: string;
  @Expose() statut!: StatutCandidature;
  @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string;
}

/** L'entreprise est rangée dans l'offre, comme dans OffreResumePresenter. */
export function presentCandidature(c: CandidatureDetailEntity): CandidaturePresenter {
  return versPresenter(CandidaturePresenterClasse, { ...c, offre: { ...c.offre, entreprise: c.entreprise } });
}
