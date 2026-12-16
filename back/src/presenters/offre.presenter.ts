import type { OffrePresenter, OffreResumePresenter } from "@plateforme/shared";
import type { EntrepriseEntity, OffreEntity } from "../entities/index.js";
import { presentEntrepriseResume } from "./entreprise.presenter.js";

/** Une offre a besoin de son entreprise (récupérée avec un JOIN ou une 2e requête). */
export function presentOffre(o: OffreEntity, entreprise: EntrepriseEntity): OffrePresenter {
  return {
    id: o.id,
    titre: o.titre,
    description: o.description,
    ville: o.ville,
    typeContrat: o.type_contrat,
    modeTravail: o.mode_travail,
    salaireMin: o.salaire_min ?? undefined,
    salaireMax: o.salaire_max ?? undefined,
    estActive: o.est_active,
    entreprise: presentEntrepriseResume(entreprise),
    recruteurId: o.recruteur_id,
    createdAt: o.created_at.toISOString(),
  };
}

export function presentOffreResume(o: OffreEntity, entreprise: EntrepriseEntity): OffreResumePresenter {
  return { id: o.id, titre: o.titre, entreprise: presentEntrepriseResume(entreprise) };
}
