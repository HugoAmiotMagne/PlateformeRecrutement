/** Une entreprise telle que l'API la renvoie. */
export interface EntreprisePresenter {
  id: number;
  nom: string;
  description?: string;
  siteWeb?: string;
  ville: string;
  logoUrl?: string;
  createdAt: string;
}

/** Version courte, pour l'afficher dans une offre. */
export type EntrepriseResumePresenter = Pick<EntreprisePresenter, "id" | "nom" | "ville" | "logoUrl">;
