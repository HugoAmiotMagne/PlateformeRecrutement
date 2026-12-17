import "reflect-metadata"; // nécessaire pour @Type (objets imbriqués)
import { plainToInstance, Transform, type ClassConstructor } from "class-transformer";

/**
 * Entity (ligne SQL) -> Presenter (réponse API) avec class-transformer.
 * excludeExtraneousValues : seuls les champs marqués @Expose sont recopiés,
 * donc une colonne sensible (ex : mot_de_passe_hash) ne peut jamais fuiter.
 */
export function versPresenter<T>(classe: ClassConstructor<T>, donnees: object): T {
  return plainToInstance(classe, donnees, { excludeExtraneousValues: true });
}

/** Postgres renvoie `null` pour une colonne vide, l'API renvoie un champ absent. */
export const NullVersUndefined = () => Transform(({ value }) => value ?? undefined);

/** Date (Postgres) -> chaîne ISO (JSON). */
export const DateVersIso = () => Transform(({ value }) => (value instanceof Date ? value.toISOString() : value));
