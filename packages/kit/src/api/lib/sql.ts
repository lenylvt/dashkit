import { sql } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

// % and _ are wildcards in LIKE: typed by someone searching, they must match themselves.
const escapeLike = (text: string) => text.replaceAll(/[\\%_]/g, (character) => `\\${character}`);

/** The column contains the text, ignoring case (SQLite's LIKE is case-insensitive for ASCII). */
export function contains(column: SQLiteColumn, text: string) {
  return sql`${column} LIKE ${`%${escapeLike(text)}%`} ESCAPE '\\'`;
}
