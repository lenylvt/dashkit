import { runJobBatch } from "../lib/jobs";
import type { WorkerPart } from "../lib/worker-part";
import { JOBS } from "../jobs/job-registry";

/** Consumes the jobs queue ("<project>-jobs" in cloudflare.config.ts). */
export const part: WorkerPart = {
  queue: async (batch, env) => {
    if (batch.queue.endsWith("-jobs")) {
      await runJobBatch(batch, env, JOBS);
    }
  },
};
