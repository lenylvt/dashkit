import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";
import { z } from "zod";

import { defineJob, retryDelaySeconds, runJobBatch } from "../lib/jobs";
import { enqueue } from "./enqueue";
import { JOBS } from "./job-registry";

let miniflare: Miniflare;
let env: Env;

beforeAll(async () => {
  // A real queue and mail binding, run by workerd.
  miniflare = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: "export default { fetch: () => new Response(null, { status: 404 }) };",
      compatibilityDate: "2026-11-01",
      queueProducers: { JOBS: "dashkit-jobs" },
      email: { send_email: [{ name: "EMAIL" }] },
      bindings: { APP_NAME: "DashKit", MAIL_FROM: "no-reply@example.com" },
    }),
  );
  env = await miniflare.getBindings<Env>();
});

afterAll(async () => {
  await miniflare.dispose();
});

/** A delivered message as the runtime hands it over, recording what the consumer decided. */
function delivered(body: unknown, attempts = 1) {
  const outcome: { acked: boolean; retryDelay?: number } = { acked: false };
  const message: Message = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    body,
    attempts,
    ack: () => {
      outcome.acked = true;
    },
    retry: (options) => {
      outcome.retryDelay = options?.delaySeconds;
    },
  };
  return { message, outcome };
}

function batchOf(messages: Array<Message>): MessageBatch {
  return {
    queue: "dashkit-jobs",
    messages,
    metadata: { metrics: { backlogCount: messages.length, backlogBytes: 0 } },
    ackAll: () => {},
    retryAll: () => {},
  };
}

const MAIL = {
  to: "grace@example.com",
  subject: "Welcome",
  text: "Hello",
  html: "<p>Hello</p>",
};

test("runs a queued email and acknowledges it", async () => {
  const sent = delivered({ job: "send-mail", payload: MAIL });

  await runJobBatch(batchOf([sent.message]), env, JOBS);

  expect(sent.outcome).toEqual({ acked: true });
});

test("retries a failing job later, longer each time", async () => {
  const failing = defineJob({
    schema: z.object({}),
    run: async () => {
      throw new Error("service down");
    },
  });
  const first = delivered({ job: "flaky", payload: {} }, 1);
  const third = delivered({ job: "flaky", payload: {} }, 3);

  await runJobBatch(batchOf([first.message, third.message]), env, { flaky: failing });

  expect(first.outcome).toEqual({ acked: false, retryDelay: 30 });
  expect(third.outcome).toEqual({ acked: false, retryDelay: 120 });
  expect(retryDelaySeconds(20)).toBe(3600);
});

test("drops a message no job can read instead of retrying it", async () => {
  const unknownJob = delivered({ job: "gone", payload: {} });
  const badPayload = delivered({ job: "send-mail", payload: { to: "nobody" } });

  await runJobBatch(batchOf([unknownJob.message, badPayload.message]), env, JOBS);

  expect(unknownJob.outcome).toEqual({ acked: true });
  expect(badPayload.outcome).toEqual({ acked: true });
});

test("checks the payload when the job is queued", async () => {
  await expect(enqueue(env.JOBS, "send-mail", MAIL)).resolves.toBeUndefined();
  await expect(enqueue(env.JOBS, "send-mail", { ...MAIL, to: "nobody" })).rejects.toThrow();
});
