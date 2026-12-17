/**
 * Authentification par token JWT et contrôle des rôles.
 * @packageDocumentation
 */
import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { ROLES, type Role } from "@plateforme/shared";
import { ErreurHttp } from "./erreurs.middleware.js";

/** Ce que contient le token JWT. */
export interface PayloadToken {
  /** Id de l'utilisateur connecté */
  id: number;
  /** Rôle, pour vérifier les droits sans relire la base */
  role: Role;
}

// Ajoute `req.utilisateur` au type Request d'Express (fusion de déclarations).
declare global {
  namespace Express {
    interface Request {
      utilisateur?: PayloadToken;
    }
  }
}

const SECRET = process.env.JWT_SECRET ?? "secret-de-developpement-a-changer";

/**
 * Signe un token JWT.
 *
 * @param payload - Id et rôle de l'utilisateur.
 * @returns Le token, à envoyer ensuite dans l'en-tête `Authorization: Bearer <token>`.
 * @remarks Valable 7 jours, signé avec `JWT_SECRET`. Le rôle est figé dans le token jusqu'à son expiration.
 */
export function creerToken(payload: PayloadToken): string {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

/**
 * Vérifie qu'une valeur est un rôle connu.
 *
 * @param valeur - Valeur lue dans le token.
 * @returns `true` si c'est l'un des {@link ROLES}.
 */
function estRole(valeur: unknown): valeur is Role {
  return typeof valeur === "string" && (ROLES as readonly string[]).includes(valeur);
}

/**
 * Vérifie que le contenu d'un token a la forme d'un {@link PayloadToken}.
 *
 * @param valeur - Résultat de `jwt.verify` (`string | JwtPayload`).
 * @returns `true` si `id` est un nombre et `role` un rôle connu.
 */
function estPayloadToken(valeur: unknown): valeur is PayloadToken {
  return (
    typeof valeur === "object" &&
    valeur !== null &&
    "id" in valeur &&
    typeof valeur.id === "number" &&
    "role" in valeur &&
    estRole(valeur.role)
  );
}

/**
 * Crée un middleware qui exige un token valide et, si des rôles sont donnés, l'un de ces rôles.
 *
 * @param roles - Rôles autorisés ; aucun rôle = tout utilisateur connecté.
 * @returns Le middleware Express.
 * @remarks En cas de succès, range l'utilisateur dans `req.utilisateur`. La base n'est pas relue.
 * @throws {@link ErreurHttp} 401 sans token, ou avec un token invalide ou expiré.
 * @throws {@link ErreurHttp} 403 si le rôle du token n'est pas autorisé.
 *
 * @example
 * ```ts
 * router.post("/offres", authentifier("recruteur"), publierOffre);
 * ```
 */
export function authentifier(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    const entete = req.headers.authorization;
    const token = entete?.startsWith("Bearer ") ? entete.slice("Bearer ".length) : undefined;
    if (!token) throw new ErreurHttp(401, "Vous devez être connecté");

    let payload: unknown;
    try {
      payload = jwt.verify(token, SECRET);
    } catch {
      throw new ErreurHttp(401, "Session expirée, reconnectez-vous");
    }
    if (!estPayloadToken(payload)) throw new ErreurHttp(401, "Token invalide");
    if (roles.length > 0 && !roles.includes(payload.role)) {
      throw new ErreurHttp(403, `Réservé aux comptes : ${roles.join(", ")}`);
    }

    req.utilisateur = { id: payload.id, role: payload.role };
    next();
  };
}

/**
 * Récupère l'utilisateur connecté dans un controller placé après {@link authentifier}.
 *
 * @param req - Requête Express.
 * @returns Id et rôle de l'utilisateur.
 * @remarks Ne modifie rien.
 * @throws {@link ErreurHttp} 401 si la route n'est pas protégée par `authentifier()`.
 */
export function utilisateurConnecte(req: Request): PayloadToken {
  if (!req.utilisateur) throw new ErreurHttp(401, "Vous devez être connecté");
  return req.utilisateur;
}
