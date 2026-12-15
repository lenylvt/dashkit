import { afterAll, beforeAll, expect, test } from "vite-plus/test";
import { z } from "zod";

import app from "../../index";
import { signIn } from "../../lib/sign-in.test-utils";
import { createTestEnv } from "../../lib/test-env.test-utils";
import { bundleWorkerModule } from "../../lib/worker-module.test-utils";
import { startWelcome } from "../../lib/workflows";

type WelcomeWorkflows = Cloudflare.Exports["WelcomeWorkflow"];

let testEnv: Awaited<ReturnType<typeof createTestEnv>>;
let welcome: WelcomeWorkflows;
let adminCookie: string;

beforeAll(async () => {
  // The real WelcomeWorkflow, bundled and run by workerd's local Workflows engine.
  testEnv = await createTestEnv({
    script: await bundleWorkerModule("api/classes/welcome-workflow.ts"),
    workflows: { WELCOME: { name: "dashkit-welcome", className: "WelcomeWorkflow" } },
  });
  ({ WELCOME: welcome } = await testEnv.miniflare.getBindings<{ WELCOME: WelcomeWorkflows }>());
  // The owner's account is the first one and becomes the admin.
  adminCookie = await signIn(testEnv, "ada@example.com");
});

afterAll(async () => {
  await testEnv.dispose();
});

function statusOf(id: string, cookie = adminCookie) {
  return app.request(`/api/workflows/welcome/${id}`, { headers: { cookie } }, testEnv.env, {
    waitUntil: () => {},
    passThroughOnException: () => {},
    props: {},
    exports: { WelcomeWorkflow: welcome },
  });
}

// The local engine reports a sleeping run as "running" and lists the outputs of the steps done.
const localStatusSchema = z.object({
  status: z.string(),
  __LOCAL_DEV_STEP_OUTPUTS: z.array(z.unknown()).default([]),
});

/** Asks for the status until the check passes: each ask is a round trip to workerd. */
async function statusWhen(
  id: string,
  check: (status: z.infer<typeof localStatusSchema>) => boolean,
) {
  for (let ask = 0; ask < 2000; ask += 1) {
    const status = localStatusSchema.parse(await (await welcome.get(id)).status());
    if (check(status)) {
      return status;
    }
  }
  throw new Error(`The run ${id} never got there`);
}

test("sends the first email, then sleeps until the next day", async () => {
  const id = await startWelcome(welcome, {
    id: "grace",
    email: "grace@example.com",
    name: "Grace",
  });

  const status = await statusWhen(id, (run) => run.__LOCAL_DEV_STEP_OUTPUTS.length > 0);
  expect(status.status).toBe("running");
  expect(status.__LOCAL_DEV_STEP_OUTPUTS).toHaveLength(1);
  const response = await statusOf(id);
  expect(await response.json()).toEqual({ id, status: "running", error: null });
});

test("starts once per account", async () => {
  await startWelcome(welcome, { id: "alan", email: "alan@example.com", name: "Alan" });

  await expect(
    startWelcome(welcome, { id: "alan", email: "alan@example.com", name: "Alan" }),
  ).rejects.toThrow();
});

test("fails a run started without a valid email", async () => {
  const instance = await welcome.create({ id: "broken", params: { email: "nobody", name: "X" } });

  const status = await statusWhen(instance.id, (run) => run.status === "errored");
  expect(status.__LOCAL_DEV_STEP_OUTPUTS).toEqual([]);
});

test("answers 404 for an unknown run and 403 for someone who is not an admin", async () => {
  expect((await statusOf("welcome-nobody")).status).toBe(404);
  await testEnv.request("/api/auth/admin/create-user", {
    method: "POST",
    cookie: adminCookie,
    body: JSON.stringify({ email: "member@example.com", name: "Member", role: "user" }),
  });
  const memberCookie = await signIn(testEnv, "member@example.com");
  expect((await statusOf("welcome-grace", memberCookie)).status).toBe(403);
});
