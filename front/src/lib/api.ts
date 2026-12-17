/**
 * Client de l'API : une seule fonction fait les appels HTTP, toutes les routes sont listées ici.
 * @packageDocumentation
 */
import type {
  AuthPresenter,
  CandidaturePresenter,
  ConnexionDto,
  CreerCandidatureDto,
  CreerEntrepriseDto,
  CreerOffreDto,
  EntreprisePresenter,
  ErreurPresenter,
  FiltresOffresDto,
  InscriptionDto,
  ModifierOffreDto,
  ModifierStatutCandidatureDto,
  OffrePresenter,
} from "@plateforme/shared";
import { effacerSession, lireSession } from "./session";

/** URL de base de l'API (variable `NEXT_PUBLIC_API_URL`). */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Erreur renvoyée par l'API : un message général et les erreurs par champ (validation).
 *
 * @example
 * ```tsx
 * <Champ name="email" erreurs={erreur?.erreurs.email} />
 * ```
 */
export class ErreurApi extends Error {
  constructor(
    message: string,
    /** Code HTTP (0 si l'API n'a pas pu être jointe) */
    public statut: number,
    /** Messages par champ, ex : `{ email: ["L'email n'est pas valide"] }` */
    public erreurs: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

type Methode = "GET" | "POST" | "PATCH" | "DELETE";

/**
 * Appelle l'API en JSON, avec le token de la session s'il y en a un.
 * Un 401 avec un token déconnecte l'utilisateur (token expiré).
 *
 * @typeParam T - Type de la réponse attendue (un presenter de shared)
 * @param chemin - Chemin de la route, ex : `/api/offres/3`
 * @param methode - Méthode HTTP
 * @param corps - Corps envoyé en JSON (un DTO de shared)
 * @returns La réponse JSON
 * @throws {@link ErreurApi} si l'API est injoignable ou répond une erreur
 */
async function requete<T>(chemin: string, methode: Methode = "GET", corps?: unknown): Promise<T> {
  const token = lireSession()?.token;
  const headers: Record<string, string> = {};
  if (corps !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let reponse: Response;
  try {
    reponse = await fetch(`${API_URL}${chemin}`, {
      method: methode,
      headers,
      body: corps !== undefined ? JSON.stringify(corps) : undefined,
    });
  } catch {
    throw new ErreurApi("Impossible de joindre l'API. Le back est-il lancé ?", 0);
  }

  // Une réponse vide (204) ou du HTML (404 d'Express) ne se lit pas en JSON.
  const json: unknown = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    if (reponse.status === 401 && token) effacerSession(); // token expiré ou invalide
    const erreur = json as Partial<ErreurPresenter> | null;
    throw new ErreurApi(erreur?.message ?? messageParDefaut(reponse.status), reponse.status, erreur?.erreurs);
  }
  return json as T;
}

/**
 * @param statut - Code HTTP
 * @returns Un message lisible, quand l'API n'en a pas fourni
 */
function messageParDefaut(statut: number): string {
  if (statut === 401) return "Vous devez être connecté.";
  if (statut === 403) return "Vous n'avez pas le droit de faire ça.";
  if (statut === 404) return "Introuvable (404).";
  return `Erreur du serveur (${statut}).`;
}

/**
 * Construit une query string en ignorant les valeurs vides (le back refuse `""` pour un enum).
 * @param params - Filtres
 * @returns Ex : `"?ville=Paris&page=2"`, ou `""` si aucun filtre
 */
function queryString(params: object): string {
  const qs = new URLSearchParams();
  for (const [cle, valeur] of Object.entries(params)) {
    if (valeur !== undefined && valeur !== null && valeur !== "") qs.set(cle, String(valeur));
  }
  const texte = qs.toString();
  return texte ? `?${texte}` : "";
}

/**
 * Les URL de lecture, utilisées comme clés par SWR.
 * Les routes marquées (*) ne sont pas encore décrites dans shared : à créer dans le back.
 */
export const chemins = {
  offres: (filtres: FiltresOffresDto = {}) => `/api/offres${queryString(filtres)}`,
  offre: (id: number | string) => `/api/offres/${id}`,
  candidaturesOffre: (id: number | string) => `/api/offres/${id}/candidatures`, // (*) recruteur
  mesOffres: "/api/moi/offres", // (*) recruteur connecté
  mesCandidatures: "/api/moi/candidatures", // (*) candidat connecté
  entreprises: "/api/entreprises", // (*)
};

/**
 * Fonction de chargement passée à `useSWR`.
 * @typeParam T - Type de la réponse
 * @param chemin - Une valeur de {@link chemins}
 * @returns La réponse JSON
 *
 * @example
 * ```ts
 * const { data } = useSWR(chemins.offre(3), lire<OffrePresenter>);
 * ```
 */
export const lire = <T>(chemin: string) => requete<T>(chemin);

/** Les appels qui modifient des données (POST, PATCH). Chacun lève une {@link ErreurApi} en cas d'échec. */
export const api = {
  inscription: (dto: InscriptionDto) => requete<AuthPresenter>("/api/auth/inscription", "POST", dto),
  connexion: (dto: ConnexionDto) => requete<AuthPresenter>("/api/auth/connexion", "POST", dto),

  creerOffre: (dto: CreerOffreDto) => requete<OffrePresenter>("/api/offres", "POST", dto),
  modifierOffre: (id: number, dto: ModifierOffreDto) => requete<OffrePresenter>(`/api/offres/${id}`, "PATCH", dto),

  postuler: (offreId: number, dto: CreerCandidatureDto) =>
    requete<CandidaturePresenter>(`/api/offres/${offreId}/candidatures`, "POST", dto),
  modifierStatut: (id: number, dto: ModifierStatutCandidatureDto) =>
    requete<CandidaturePresenter>(`/api/candidatures/${id}/statut`, "PATCH", dto),

  creerEntreprise: (dto: CreerEntrepriseDto) => requete<EntreprisePresenter>("/api/entreprises", "POST", dto),
};

