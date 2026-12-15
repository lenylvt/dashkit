import { expect, test } from "vite-plus/test";

import { parseConfigSections, triggerKey } from "./config-sections";

const CONFIG = `export default defineConfig({
  worker: {
    name: "dashkit",
    env: {
      // The product's name.
      APP_NAME: bindings.text("DashKit"),
      // dashkit:bindings:start (written by dashkit add)
      // Background jobs.
      // Retried on failure.
      JOBS: bindings.queue({ name: "dashkit-jobs" }),
      // dashkit:bindings:end
    },
    triggers: [
      // Consumes the jobs queue.
      {
        type: "queue",
        name: "dashkit-jobs",
        deadLetterQueue: "dashkit-jobs-failed",
      },
      // Nightly clean-up.
      { type: "scheduled", schedule: "0 3 * * *" },
    ],
    exports: {
      // One object per room.
      Realtime: { type: "durable-object", storage: "sqlite" },
    },
    assets: {
      runWorkerFirst: ["/api/*"],
    },
  },
});
`;

test("reads bindings, triggers and exports with their comments", () => {
  const { env, triggers, exports } = parseConfigSections(CONFIG);

  expect(env.get("JOBS")).toEqual({
    comment: "Background jobs.\nRetried on failure.",
    code: 'bindings.queue({ name: "dashkit-jobs" })',
  });
  expect(env.get("APP_NAME")?.comment).toBe("The product's name.");
  expect([...triggers.keys()]).toEqual(["queue:jobs", "scheduled:0 3 * * *"]);
  expect(triggers.get("queue:jobs")).toEqual({
    comment: "Consumes the jobs queue.",
    code: '{\n  type: "queue",\n  name: "dashkit-jobs",\n  deadLetterQueue: "dashkit-jobs-failed",\n}',
  });
  expect(exports.get("Realtime")).toEqual({
    comment: "One object per room.",
    code: '{ type: "durable-object", storage: "sqlite" }',
  });
});

test("names an email trigger by its first address", () => {
  expect(triggerKey('{ type: "email", addresses: ["support@example.com"] }')).toBe(
    "email:support@example.com",
  );
});
