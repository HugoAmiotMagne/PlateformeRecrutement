/**
 * Session de l'utilisateur (token et profil), stockée dans `localStorage`.
 * @packageDocumentation
 */
import { useSyncExternalStore } from "react";
import type { AuthPresenter } from "@plateforme/shared";

/**
 * La session (token + utilisateur) est gardée dans localStorage.
 * useSession() renvoie :
 *   - undefined : pas encore lue (rendu serveur, ou avant l'hydratation)
 *   - null      : personne n'est connecté
 *   - la session sinon
 */
export type Session = AuthPresenter;

const CLE = "session";
const abonnes = new Set<() => void>();
let cache: { brut: string | null; valeur: Session | null } = { brut: null, valeur: null };

/**
 * Lit la session sans passer par React (utilisée par le client API).
 * Renvoie le même objet tant que `localStorage` ne change pas, comme l'exige `useSyncExternalStore`.
 * @returns La session, ou `null` (déconnecté, ou rendu côté serveur)
 */
export function lireSession(): Session | null {
  if (typeof window === "undefined") return null;
  const brut = localStorage.getItem(CLE);
  if (brut !== cache.brut) {
    let valeur: Session | null = null;
    try {
      valeur = brut ? (JSON.parse(brut) as Session) : null;
    } catch {
      valeur = null;
    }
    cache = { brut, valeur }; // même objet tant que rien ne change (exigé par useSyncExternalStore)
  }
  return cache.valeur;
}

function prevenir() {
  abonnes.forEach((f) => f());
}

/**
 * Enregistre la session après une connexion ou une inscription, et prévient les composants abonnés.
 * @param session - Réponse de l'API (`AuthPresenter`)
 */
export function enregistrerSession(session: Session) {
  localStorage.setItem(CLE, JSON.stringify(session));
  prevenir();
}

/** Déconnecte l'utilisateur et prévient les composants abonnés. */
export function effacerSession() {
  localStorage.removeItem(CLE);
  prevenir();
}

function abonner(f: () => void) {
  abonnes.add(f);
  window.addEventListener("storage", f); // connexion/déconnexion dans un autre onglet
  return () => {
    abonnes.delete(f);
    window.removeEventListener("storage", f);
  };
}

/**
 * Hook React de la session, mis à jour à chaque connexion ou déconnexion (même depuis un autre onglet).
 * @returns `undefined` tant qu'elle n'est pas lue, `null` si personne n'est connecté, sinon la session
 */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore(abonner, lireSession, () => undefined);
}
