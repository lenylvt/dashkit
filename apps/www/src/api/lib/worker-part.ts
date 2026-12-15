/**
 * What a file in src/api/worker adds to the Worker besides HTTP: cron runs, queue batches,
 * inbound email. Every part sees every event of its kind, so a queue handler checks
 * `batch.queue` and a scheduled handler checks `controller.cron`.
 */
export type WorkerPart = {
  scheduled?: (controller: ScheduledController, env: Env, ctx: ExecutionContext) => Promise<void>;
  queue?: (batch: MessageBatch, env: Env, ctx: ExecutionContext) => Promise<void>;
  email?: (message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext) => Promise<void>;
};

/** Runs every handler, even when one fails, then fails with all the errors together. */
async function runAll(runs: ReadonlyArray<Promise<void>>) {
  const failures: Array<unknown> = [];
  for (const result of await Promise.allSettled(runs)) {
    if (result.status === "rejected") {
      failures.push(result.reason);
    }
  }
  if (failures.length === 1) {
    throw failures[0];
  }
  if (failures.length > 1) {
    throw new AggregateError(failures, `${failures.length} worker handlers failed`);
  }
}

/**
 * The Worker's handlers for the parts: each kind only when a part handles it, so an event nobody
 * handles fails loudly instead of being acknowledged.
 */
export function composeWorkerParts(parts: ReadonlyArray<WorkerPart>) {
  const scheduled = parts.flatMap((part) => (part.scheduled === undefined ? [] : [part.scheduled]));
  const queue = parts.flatMap((part) => (part.queue === undefined ? [] : [part.queue]));
  const email = parts.flatMap((part) => (part.email === undefined ? [] : [part.email]));
  // An email can be forwarded or rejected once: two handlers would race over it.
  if (email.length > 1) {
    throw new Error("Only one file in src/api/worker may handle email.");
  }
  const handlers: Omit<ExportedHandler<Env>, "fetch"> = {};
  if (scheduled.length > 0) {
    handlers.scheduled = (controller, env, ctx) =>
      runAll(scheduled.map((run) => run(controller, env, ctx)));
  }
  if (queue.length > 0) {
    handlers.queue = (batch, env, ctx) => runAll(queue.map((run) => run(batch, env, ctx)));
  }
  const [receive] = email;
  if (receive !== undefined) {
    handlers.email = (message, env, ctx) => receive(message, env, ctx);
  }
  return handlers;
}
