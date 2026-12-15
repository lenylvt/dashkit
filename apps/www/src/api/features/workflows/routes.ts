import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";

import { requireAdmin, requireUser } from "../../lib/session";
import type { SignedInEnv } from "../../lib/session";
import { validate } from "../../lib/validate";
import { workerExports } from "../../lib/worker-exports";

/** GET /api/workflows/welcome/:id: where a welcome run stands, for admins. */
export const routes = new Hono<SignedInEnv>()
  .use(requireUser)
  .use(requireAdmin)
  .get(
    "/welcome/:id",
    validate("param", z.object({ id: z.string().min(1).max(100) })),
    async (c) => {
      const { id } = c.req.valid("param");
      const instance = await workerExports(c.executionCtx)
        .WelcomeWorkflow.get(id)
        .catch(() => undefined);
      if (instance === undefined) {
        throw new HTTPException(404, { message: "No welcome run has this id." });
      }
      const { status, error } = await instance.status();
      return c.json({ id, status, error: error?.message ?? null });
    },
  );
