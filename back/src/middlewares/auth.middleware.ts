import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { ROLES, type Role } from "@plateforme/shared";
import { ErreurHttp } from "./erreurs.middleware.js";

/** Ce que contient le token JWT. */
export interface PayloadToken {
  id: number;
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

export function creerToken(payload: PayloadToken): string {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

function estRole(valeur: unknown): valeur is Role {
  return typeof valeur === "string" && (ROLES as readonly string[]).includes(valeur);
}

/** jwt.verify renvoie `string | JwtPayload` : on vérifie la forme avant de faire confiance. */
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
 * Exige un token valide. Avec des rôles, exige aussi l'un d'eux.
 *   router.post("/", authentifier("recruteur"), creerOffre);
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

/** L'utilisateur connecté (à utiliser après authentifier()). */
export function utilisateurConnecte(req: Request): PayloadToken {
  if (!req.utilisateur) throw new ErreurHttp(401, "Vous devez être connecté");
  return req.utilisateur;
}
