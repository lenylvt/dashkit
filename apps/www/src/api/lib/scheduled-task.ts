/**
 * Work that runs on a cron schedule. `cron` must equal a schedule declared in the triggers of
 * cloudflare.config.ts, character for character: that is how a run finds its tasks.
 */
export type ScheduledTask = {
  name: string;
  cron: string;
  run(env: Env, scheduledTime: Date): Promise<void>;
};

/**
 * Runs the tasks of a cron run, each even when another fails. A schedule with no task is a typo
 * between the config and the task, so it fails loudly instead of doing nothing.
 */
export async function runScheduledTasks(
  controller: Pick<ScheduledController, "cron" | "scheduledTime">,
  env: Env,
  tasks: ReadonlyArray<ScheduledTask>,
) {
  const due = tasks.filter((task) => task.cron === controller.cron);
  if (due.length === 0) {
    throw new Error(`No scheduled task runs on "${controller.cron}".`);
  }
  const scheduledTime = new Date(controller.scheduledTime);
  const results = await Promise.allSettled(due.map((task) => task.run(env, scheduledTime)));
  const failed = due.filter((_task, index) => results[index]?.status === "rejected");
  for (const [index, result] of results.entries()) {
    if (result.status === "rejected") {
      console.error(`Scheduled task ${due[index]?.name} failed.`, result.reason);
    }
  }
  if (failed.length > 0) {
    throw new Error(`Scheduled tasks failed: ${failed.map((task) => task.name).join(", ")}.`);
  }
}
