import pg from "pg";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://recrutement:recrutement@localhost:5432/recrutement",
});

/** Valeurs acceptées dans une requête paramétrée ($1, $2...). */
export type ValeurSql = string | number | boolean | Date | null;

/** Exécute une requête paramétrée et renvoie les lignes typées. */
export async function requete<T extends object>(sql: string, valeurs: ValeurSql[] = []): Promise<T[]> {
  const resultat = await pool.query(sql, valeurs);
  return resultat.rows as T[];
}

/** Première ligne, ou undefined si aucune. */
export async function requeteUne<T extends object>(sql: string, valeurs: ValeurSql[] = []): Promise<T | undefined> {
  const [ligne] = await requete<T>(sql, valeurs);
  return ligne;
}

/** Pour un INSERT ... RETURNING : la ligne existe forcément. */
export async function inserer<T extends object>(sql: string, valeurs: ValeurSql[]): Promise<T> {
  const ligne = await requeteUne<T>(sql, valeurs);
  if (!ligne) throw new Error("INSERT sans ligne renvoyée");
  return ligne;
}

/**
 * Construit la partie SET d'un UPDATE à partir d'un DTO partiel.
 * Les noms de colonnes viennent de `colonnes` (écrit par nous), jamais de l'utilisateur.
 * Ex : { titre: "Dev", ville: undefined } -> { set: "titre = $1", valeurs: ["Dev"] }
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
