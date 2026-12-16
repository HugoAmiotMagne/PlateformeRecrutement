import type { EntreprisePresenter, EntrepriseResumePresenter } from "@plateforme/shared";
import type { EntrepriseEntity } from "../entities/index.js";

export function presentEntreprise(e: EntrepriseEntity): EntreprisePresenter {
  return {
    id: e.id,
    nom: e.nom,
    description: e.description ?? undefined,
    siteWeb: e.site_web ?? undefined,
    ville: e.ville,
    logoUrl: e.logo_url ?? undefined,
    createdAt: e.created_at.toISOString(),
  };
}

export function presentEntrepriseResume(e: EntrepriseEntity): EntrepriseResumePresenter {
  return { id: e.id, nom: e.nom, ville: e.ville, logoUrl: e.logo_url ?? undefined };
}
