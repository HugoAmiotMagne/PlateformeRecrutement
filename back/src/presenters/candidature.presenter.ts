import type { CandidaturePresenter } from "@plateforme/shared";
import type { CandidatureEntity, EntrepriseEntity, OffreEntity, UtilisateurEntity } from "../entities/index.js";
import { presentOffreResume } from "./offre.presenter.js";
import { presentUtilisateurResume } from "./utilisateur.presenter.js";

export function presentCandidature(
  c: CandidatureEntity,
  offre: OffreEntity,
  entreprise: EntrepriseEntity,
  candidat: UtilisateurEntity,
): CandidaturePresenter {
  return {
    id: c.id,
    offre: presentOffreResume(offre, entreprise),
    candidat: presentUtilisateurResume(candidat),
    cvUrl: c.cv_url,
    lettreMotivation: c.lettre_motivation ?? undefined,
    statut: c.statut,
    createdAt: c.created_at.toISOString(),
  };
}
