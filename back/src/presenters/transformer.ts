/**
 * Réglages et décorateurs class-transformer communs à tous les presenters.
 * @packageDocumentation
 */
import "reflect-metadata"; // nécessaire pour @Type (objets imbriqués)
import { Transform, type ClassTransformOptions } from "class-transformer";

/**
 * Options à passer à `plainToInstance` dans les controllers.
 *
 * @remarks
 * `excludeExtraneousValues` ne recopie que les champs marqués `@Expose` :
 * une colonne sensible (ex : `mot_de_passe_hash`) ne peut donc jamais fuiter.
 *
 * @example
 * ```ts
 * res.json(plainToInstance(OffrePresenterClasse, offre, OPTIONS_PRESENTER));
 * ```
 */
export const OPTIONS_PRESENTER: ClassTransformOptions = { excludeExtraneousValues: true };

/**
 * Décorateur : remplace `null` (colonne vide dans Postgres) par `undefined`.
 *
 * @returns Le décorateur `@Transform` correspondant.
 * @remarks Un champ `undefined` n'apparaît pas dans le JSON envoyé au front.
 *
 * @example
 * ```ts
 * @Expose({ name: "logo_url" }) @NullVersUndefined() logoUrl?: string;
 * ```
 */
export const NullVersUndefined = () => Transform(({ value }) => value ?? undefined);

/**
 * Décorateur : convertit une `Date` (Postgres) en chaîne ISO 8601 (JSON).
 *
 * @returns Le décorateur `@Transform` correspondant.
 * @remarks Une valeur qui n'est pas une `Date` est laissée telle quelle.
 *
 * @example
 * ```ts
 * @Expose({ name: "created_at" }) @DateVersIso() createdAt!: string; // "2026-12-17T09:30:00.000Z"
 * ```
 */
export const DateVersIso = () => Transform(({ value }) => (value instanceof Date ? value.toISOString() : value));
