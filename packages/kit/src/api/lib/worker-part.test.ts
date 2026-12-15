import { expect, test } from "vite-plus/test";

import { composeWorkerParts } from "./worker-part";
import type { WorkerPart } from "./worker-part";

const controller: ScheduledController = { cron: "0 3 * * *", scheduledTime: 0, noRetry: () => {} };
// The handlers here never touch env or ctx; the runtime passes its own.
const env: Env = Object.create(null);
const ctx: ExecutionContext = Object.create(null);

test("only adds the kinds a part handles", () => {
  const handlers = composeWorkerParts([{ scheduled: async () => {} }]);

  expect(Object.keys(handlers)).toEqual(["scheduled"]);
});

test("runs every part, then reports each failure", async () => {
  const ran: Array<string> = [];
  const parts: Array<WorkerPart> = [
    {
      scheduled: async () => {
        ran.push("first");
        throw new Error("first failed");
      },
    },
    {
      scheduled: async () => {
        ran.push("second");
      },
    },
    {
      scheduled: async () => {
        throw new Error("third failed");
      },
    },
  ];

  const run = composeWorkerParts(parts).scheduled?.(controller, env, ctx);

  await expect(run).rejects.toThrow("2 worker handlers failed");
  expect(ran).toEqual(["first", "second"]);
});

test("passes a single failure through as it is", async () => {
  const run = composeWorkerParts([
    {
      scheduled: async () => {
        throw new Error("no database");
      },
    },
  ]).scheduled?.(controller, env, ctx);

  await expect(run).rejects.toThrow("no database");
});

test("refuses two email handlers", () => {
  expect(() => composeWorkerParts([{ email: async () => {} }, { email: async () => {} }])).toThrow(
    "Only one file",
  );
});
