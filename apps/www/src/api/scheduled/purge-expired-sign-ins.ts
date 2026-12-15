import { lt } from "drizzle-orm";

import { session, verification } from "@/shared/db/tables/auth";

import { createDb } from "../lib/db";
import type { ScheduledTask } from "../lib/scheduled-task";

/**
 * Deletes expired sessions and sign-in links: Better Auth stops trusting them but leaves the rows,
 * so the tables would only grow.
 */
export const purgeExpiredSignIns: ScheduledTask = {
  name: "purge-expired-sign-ins",
  cron: "0 3 * * *",
  run: async (env, scheduledTime) => {
    const db = createDb(env.DB);
    await db.batch([
      db.delete(session).where(lt(session.expiresAt, scheduledTime)),
      db.delete(verification).where(lt(verification.expiresAt, scheduledTime)),
    ]);
  },
};
