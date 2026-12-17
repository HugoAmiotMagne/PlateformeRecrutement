/**
 * Accès à PostgreSQL : pool de connexions et petites fonctions de requête typées.
 * @packageDocumentation
 */
import pg from "pg";

/** Pool de connexions partagé par toute l'API (variable d'environnement `DATABASE_URL`). */
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://recrutement:recrutement@localhost:5432/recrutement",
});

/** Valeurs acceptées dans une requête paramétrée ($1, $2...). */
export type ValeurSql = string | number | boolean | Date | null;

/**
 * Exécute une requête paramétrée et renvoie les lignes typées.
 *
 * @typeParam T - Forme d'une ligne du résultat (en général une entity).
 * @param sql - Requête SQL avec des paramètres `$1`, `$2`...
 * @param valeurs - Valeurs des paramètres, dans l'ordre.
 * @returns Toutes les lignes renvoyées (tableau vide si aucune).
 * @remarks Le type `T` n'est pas vérifié à l'exécution : il doit correspondre aux colonnes du `SELECT`.
 * @throws Erreur Postgres si la requête échoue (contrainte, syntaxe, base injoignable).
 *
 * @example
 * ```ts
 * const offres = await requete<OffreEntity>("SELECT * FROM offres WHERE ville = $1", ["Paris"]);
 * ```
 */
export async function requete<T extends object>(sql: string, valeurs: ValeurSql[] = []): Promise<T[]> {
  const resultat = await pool.query(sql, valeurs);
  return resultat.rows as T[];
}

/**
 * Exécute une requête et renvoie seulement sa première ligne.
 *
 * @typeParam T - Forme de la ligne.
 * @param sql - Requête SQL paramétrée.
 * @param valeurs - Valeurs des paramètres.
 * @returns La première ligne, ou `undefined` si la requête n'en renvoie aucune.
 * @remarks Les lignes suivantes sont ignorées : ajouter `LIMIT 1` si plusieurs sont possibles.
 * @throws Erreur Postgres si la requête échoue.
 */
export async function requeteUne<T extends object>(sql: string, valeurs: ValeurSql[] = []): Promise<T | undefined> {
  const [ligne] = await requete<T>(sql, valeurs);
  return ligne;
}

/**
 * Exécute un `INSERT ... RETURNING` et renvoie la ligne créée.
 *
 * @typeParam T - Forme de la ligne renvoyée par `RETURNING`.
 * @param sql - Requête `INSERT` avec une clause `RETURNING`.
 * @param valeurs - Valeurs des paramètres.
 * @returns La ligne insérée.
 * @remarks Insère une ligne en base.
 * @throws Erreur Postgres si une contrainte est violée (unicité, clé étrangère, CHECK).
 * @throws Error si Postgres ne renvoie aucune ligne (clause `RETURNING` oubliée).
 */
export async function inserer<T extends object>(sql: string, valeurs: ValeurSql[]): Promise<T> {
  const ligne = await requeteUne<T>(sql, valeurs);
  if (!ligne) throw new Error("INSERT sans ligne renvoyée");
  return ligne;
}

/**
 * Construit la partie `SET` d'un `UPDATE` à partir d'un DTO partiel (PATCH).
 *
 * @typeParam D - Type du DTO de modification.
 * @param dto - Champs à modifier.
 * @param colonnes - Correspondance champ du DTO → colonne SQL.
 * @returns La clause `set` (chaîne vide si rien à modifier) et les valeurs, numérotées à partir de `$1`.
 * @remarks
 * Fonction pure, n'exécute aucune requête. Les champs `undefined` sont ignorés, mais `null` est gardé
 * (il vide la colonne). Les noms de colonnes viennent de `colonnes`, écrit dans le code, jamais de
 * l'utilisateur : pas d'injection SQL possible.
 *
 * @example
 * ```ts
 * construireMiseAJour({ titre: "Dev", ville: undefined }, { titre: "titre", ville: "ville" });
 * // -> { set: "titre = $1", valeurs: ["Dev"] }
 * ```
 */
export function construireMiseAJour<D extends object>(
  dto: D,
  colonnes: Record<keyof D, string>,
): { set: string; valeurs: ValeurSql[] } {
  const parties: string[] = [];
  const valeurs: ValeurSql[] = [];
  for (const cle of Object.keys(colonnes) as (keyof D)[]) {
    const valeur: unknown = dto[cle];
    if (valeur === undefined) continue;
    valeurs.push(valeur as ValeurSql);
    parties.push(`${colonnes[cle]} = $${valeurs.length}`);
  }
  return { set: parties.join(", "), valeurs };
}
