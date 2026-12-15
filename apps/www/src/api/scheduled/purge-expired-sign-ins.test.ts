import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";

import { session, user, verification } from "@/shared/db/tables/auth";

import { runScheduledTasks } from "../lib/scheduled-task";
import { signIn } from "../lib/sign-in.test-utils";
import { createTestEnv } from "../lib/test-env.test-utils";
import { TASKS } from "./task-registry";

let testEnv: Awaited<ReturnType<typeof createTestEnv>>;

beforeAll(async () => {
  testEnv = await createTestEnv();
});

afterAll(async () => {
  await testEnv.dispose();
});

const DAY = 24 * 60 * 60 * 1000;

test("deletes expired sessions and links, keeps the live ones", async () => {
  await signIn(testEnv, "ada@example.com");
  const db = drizzle(testEnv.env.DB);
  const [owner] = await db.select().from(user).where(eq(user.email, "ada@example.com"));
  if (owner === undefined) {
    throw new Error("Signing in made no account");
  }
  const past = new Date(Date.now() - DAY);
  await db.insert(session).values({
    id: "expired-session",
    token: "expired-token",
    userId: owner.id,
    expiresAt: past,
    updatedAt: past,
  });
  await db.insert(verification).values({
    id: "expired-link",
    identifier: "magic-link:old",
    value: "{}",
    expiresAt: past,
  });

  await runScheduledTasks({ cron: "0 3 * * *", scheduledTime: Date.now() }, testEnv.env, TASKS);

  const sessions = await db.select({ id: session.id }).from(session);
  const links = await db.select({ id: verification.id }).from(verification);
  expect(sessions.map(({ id }) => id)).not.toContain("expired-session");
  expect(sessions).toHaveLength(1);
  expect(links.map(({ id }) => id)).not.toContain("expired-link");
});

test("fails on a schedule no task runs on", async () => {
  await expect(
    runScheduledTasks({ cron: "*/5 * * * *", scheduledTime: Date.now() }, testEnv.env, TASKS),
  ).rejects.toThrow('No scheduled task runs on "*/5 * * * *".');
});
