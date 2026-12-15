import { Hono } from "hono";

import type { AppEnv } from "@/api/lib/app-env";
import { createDb } from "@/api/lib/db";

import { isWorkspaceEmpty } from "./service";

/** What the sign-in page needs before anyone is signed in. */
export const setupRoutes = new Hono<AppEnv>().get("/", async (c) => {
  return c.json({ isWorkspaceEmpty: await isWorkspaceEmpty(createDb(c.env.DB)) });
});
