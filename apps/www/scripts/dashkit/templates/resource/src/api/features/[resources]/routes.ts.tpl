import { Hono } from "hono";

import { createDb } from "@/api/lib/db";
import { limitWrites } from "@/api/lib/rate-limit";
import { requireUser } from "@/api/lib/session";
import type { SignedInEnv } from "@/api/lib/session";
import { validate } from "@/api/lib/validate";
import { «resource»InputSchema, «resource»ListQuerySchema, «resource»PatchSchema } from "@/shared/«resources»";

import {
  create«Resource»,
  delete«Resource»,
  get«Resource»,
  list«Resources»,
  restore«Resource»,
  summarize«Resources»,
  update«Resource»,
} from "./service";

/** The workspace's «resources»: anyone signed in reads and changes them. */
export const routes = new Hono<SignedInEnv>()
  .use(requireUser)
  .use(limitWrites<SignedInEnv>((c) => c.get("user").id))
  .get("/", validate("query", «resource»ListQuerySchema), async (c) =>
    c.json(await list«Resources»(createDb(c.env.DB), c.req.valid("query"))),
  )
  // Before /:id, which would take "summary" for an id.
  .get("/summary", async (c) => c.json(await summarize«Resources»(createDb(c.env.DB))))
  .get("/:id", async (c) => c.json(await get«Resource»(createDb(c.env.DB), c.req.param("id"))))
  .post("/", validate("json", «resource»InputSchema), async (c) =>
    c.json(await create«Resource»(createDb(c.env.DB), c.req.valid("json"), c.get("user").id), 201),
  )
  .patch("/:id", validate("json", «resource»PatchSchema), async (c) =>
    c.json(await update«Resource»(createDb(c.env.DB), c.req.param("id"), c.req.valid("json"))),
  )
  .delete("/:id", async (c) => {
    await delete«Resource»(createDb(c.env.DB), c.req.param("id"));
    return c.body(null, 204);
  })
  .post("/:id/restore", async (c) =>
    c.json(await restore«Resource»(createDb(c.env.DB), c.req.param("id"))),
  );
