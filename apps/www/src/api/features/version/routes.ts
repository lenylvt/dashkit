import { Hono } from "hono";

import type { AppEnv } from "../../lib/app-env";

/**
 * GET /api/version: which deploy answers (id, tag, when it was uploaded), for support and for
 * pages that ask people to reload after a release. Public: it says nothing about the data.
 */
export const routes = new Hono<AppEnv>().get("/", (c) => {
  const { id, tag, timestamp } = c.env.VERSION;
  return c.json({
    id,
    tag: tag === "" ? null : tag,
    deployedAt: timestamp === "" ? null : timestamp,
  });
});
