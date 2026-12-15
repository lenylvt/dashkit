import type { ScheduledTask } from "../lib/scheduled-task";
import { purgeExpiredSignIns } from "./purge-expired-sign-ins";

/**
 * Every scheduled task. Add one: write it in its own file, name it here, and declare its schedule
 * in the triggers of cloudflare.config.ts (`{ type: "scheduled", schedule: "…" }`) if it is new.
 */
export const TASKS: ReadonlyArray<ScheduledTask> = [purgeExpiredSignIns];
