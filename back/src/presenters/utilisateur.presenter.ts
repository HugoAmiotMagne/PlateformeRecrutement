import type { UtilisateurPresenter, UtilisateurResumePresenter } from "@plateforme/shared";
import type { UtilisateurEntity } from "../entities/index.js";

/** Entity (base) -> Presenter (réponse API). Le mot de passe n'est jamais recopié. */
export function presentUtilisateur(u: UtilisateurEntity): UtilisateurPresenter {
  return {
    id: u.id,
    email: u.email,
    nom: u.nom,
    prenom: u.prenom,
    role: u.role,
    telephone: u.telephone ?? undefined,
    createdAt: u.created_at.toISOString(),
  };
}

export function presentUtilisateurResume(u: UtilisateurEntity): UtilisateurResumePresenter {
  return { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email };
}
