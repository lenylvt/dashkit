import { drizzle } from "drizzle-orm/d1";

/** The query builder over the D1 binding: tables come from src/shared/db/schema.ts. */
export function createDb(database: D1Database) {
  return drizzle(database);
}

export type Db = ReturnType<typeof createDb>;
