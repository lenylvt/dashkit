import { z } from "zod";

/**
 * Work that runs after the response, on the JOBS queue: retried with a growing delay when it
 * throws, parked in the dead letter queue after the last try. `run` must be safe to run twice
 * (Queues deliver at least once).
 */
export type Job<Schema extends z.ZodType> = {
  schema: Schema;
  // A method, so a job with a narrower payload still fits the registry's Job<z.ZodType>.
  run(payload: z.output<Schema>, env: Env): Promise<void>;
};

export function defineJob<Schema extends z.ZodType>(job: Job<Schema>) {
  return job;
}

/** What travels on the queue: the job's name and its payload, checked again on arrival. */
export const jobMessageSchema = z.object({ job: z.string(), payload: z.unknown() });

/** 30s, 1 min, 2 min… up to an hour: a failing service gets time to come back. */
export function retryDelaySeconds(attempts: number) {
  return Math.min(30 * 2 ** Math.max(attempts - 1, 0), 3600);
}

/**
 * Runs each message of a batch with its job: acknowledged when it succeeds, retried later when
 * it throws. A message no job can read is dropped with a log, since retrying cannot fix it.
 */
export async function runJobBatch(
  batch: MessageBatch,
  env: Env,
  jobs: Readonly<Record<string, Job<z.ZodType>>>,
) {
  await Promise.all(
    batch.messages.map(async (message) => {
      const parsed = jobMessageSchema.safeParse(message.body);
      const job = parsed.success ? jobs[parsed.data.job] : undefined;
      const payload = job?.schema.safeParse(parsed.data?.payload);
      if (job === undefined || payload === undefined || !payload.success) {
        console.error(`Dropped message ${message.id}: no job can read it.`, parsed.data?.job);
        message.ack();
        return;
      }
      try {
        await job.run(payload.data, env);
        message.ack();
      } catch (error) {
        console.error(`Job ${parsed.data?.job} failed (attempt ${message.attempts}).`, error);
        message.retry({ delaySeconds: retryDelaySeconds(message.attempts) });
      }
    }),
  );
}
