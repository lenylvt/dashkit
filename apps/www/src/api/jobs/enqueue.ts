import type { z } from "zod";

import { JOBS } from "./job-registry";
import type { JobName } from "./job-registry";

/**
 * Queues a job to run after the response. The payload is checked here, so a wrong one fails in
 * the request that made it rather than later on the queue.
 */
export async function enqueue<Name extends JobName>(
  queue: Queue,
  job: Name,
  payload: z.input<(typeof JOBS)[Name]["schema"]>,
  options: { delaySeconds?: number } = {},
) {
  const checked: unknown = JOBS[job].schema.parse(payload);
  await queue.send({ job, payload: checked }, options);
}
