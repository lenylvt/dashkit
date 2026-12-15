// Applies migrations/*.sql to the local D1 that `vp dev` uses (.cloudflare/state). cf d1 migrations
// apply --local needs the remote database's ID, which a project has only after its first deploy.
// The bookkeeping table is the one cf and Wrangler write (d1_migrations), so both stay in step.
import { readdir, readFile } from "node:fs/promises";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const MIGRATIONS_DIR = "migrations";
// The local database of the DB binding of the dashkit Worker, as the Cloudflare Vite plugin names it.
const LOCAL_DATABASE_ID = "DB-dashkit";

const miniflare = new Miniflare({
  ...convertV4MiniflareOptions({
    modules: true,
    script: "export default { fetch: () => new Response(null, { status: 404 }) };",
    d1Databases: { DB: LOCAL_DATABASE_ID },
  }),
  // Where the Cloudflare Vite plugin keeps local state, so this is the database vp dev reads.
  resourcePersistencePath: ".cloudflare/state/v3",
});

try {
  const database = await miniflare.getD1Database("DB");
  await database.exec(
    "CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)",
  );
  const applied = await database.prepare("SELECT name FROM d1_migrations").all<{ name: string }>();
  const done = new Set(applied.results.map((row) => row.name));
  const files = (await readdir(MIGRATIONS_DIR)).filter((name) => name.endsWith(".sql")).sort();
  const pending = files.filter((name) => !done.has(name));

  for (const name of pending) {
    const sql = await readFile(`${MIGRATIONS_DIR}/${name}`, "utf8");
    const statements = sql
      .split("--> statement-breakpoint")
      .map((statement) => statement.trim())
      .filter((statement) => statement !== "");
    await database.batch([
      ...statements.map((statement) => database.prepare(statement)),
      database.prepare("INSERT INTO d1_migrations (name) VALUES (?)").bind(name),
    ]);
    console.warn(`Applied ${name}`);
  }
  console.warn(
    pending.length === 0
      ? "Local database is up to date."
      : `${pending.length} migration(s) applied.`,
  );
} finally {
  await miniflare.dispose();
}
