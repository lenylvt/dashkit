import { runScheduledTasks } from "../lib/scheduled-task";
import type { WorkerPart } from "../lib/worker-part";
import { TASKS } from "../scheduled/task-registry";

/** Runs the tasks whose schedule fired (src/api/scheduled). */
export const part: WorkerPart = {
  scheduled: (controller, env) => runScheduledTasks(controller, env, TASKS),
};
