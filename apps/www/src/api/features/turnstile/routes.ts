import { Hono } from "hono";

import type { AppEnv } from "../../lib/app-env";

/** GET /api/turnstile: the public site key the Turnstile component needs. */
export const routes = new Hono<AppEnv>().get("/", (c) =>
  c.json({ siteKey: c.env.TURNSTILE_SITE_KEY }),
);
