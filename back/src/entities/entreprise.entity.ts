/** Une ligne de la table `entreprises`. */
export interface EntrepriseEntity {
  id: number;
  nom: string;
  description: string | null;
  site_web: string | null;
  ville: string;
  logo_url: string | null;
  created_at: Date;
}

/** Les colonnes de l'entreprise renvoyées avec une offre (jointure SQL). */
export type EntrepriseResumeEntity = Pick<EntrepriseEntity, "id" | "nom" | "ville" | "logo_url">;
