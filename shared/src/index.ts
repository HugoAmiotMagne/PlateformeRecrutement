/**
 * Contrat partagé entre le back et le front : enums, DTO (corps reçus par l'API) et presenters (réponses de l'API).
 * @packageDocumentation
 */
export * from "./enums.js";

// Presenters = ce que l'API RENVOIE
export type * from "./presenters/utilisateur.presenter.js";
export type * from "./presenters/entreprise.presenter.js";
export type * from "./presenters/offre.presenter.js";
export type * from "./presenters/candidature.presenter.js";
export type * from "./presenters/commun.presenter.js";

// DTO = ce que l'API REÇOIT
export type * from "./dtos/auth.dto.js";
export type * from "./dtos/entreprise.dto.js";
export type * from "./dtos/offre.dto.js";
export type * from "./dtos/candidature.dto.js";
