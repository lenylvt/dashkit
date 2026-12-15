import { defineConfig } from "drizzle-kit";

// One file per feature in src/shared/db/tables/, tables only (queries live in src/api).
// Generate migrations: vp run db:generate. Apply locally: vp run db:migrate:local.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/shared/db/tables",
  out: "./migrations",
});
