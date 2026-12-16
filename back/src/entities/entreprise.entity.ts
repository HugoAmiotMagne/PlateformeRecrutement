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
