import { sql } from "drizzle-orm";
import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth";

// DashKit's reference resource: `dashkit add resource` writes new ones in its shape.
export const «resource» = sqliteTable(
  "«resource»",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    description: text("description").default("").notNull(),
    status: text("status", { enum: ["active", "paused", "done"] })
      .default("active")
      .notNull(),
    budget: real("budget"),
    // A calendar day ("2026-12-15"), not a moment: no time zone can move it.
    dueDate: text("due_date"),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
    // Deleting only sets this, so Undo can bring the «resource» back.
    deletedAt: integer("deleted_at", { mode: "timestamp_ms" }),
  },
  (table) => [
    index("«resource»_updated_at_idx").on(table.updatedAt),
    index("«resource»_name_idx").on(table.name),
  ],
);
