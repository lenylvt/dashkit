import { Hono } from "hono";

import { createDb } from "@/api/lib/db";
import { limitWrites } from "@/api/lib/rate-limit";
import { requireUser } from "@/api/lib/session";
import type { SignedInEnv } from "@/api/lib/session";
import { validate } from "@/api/lib/validate";
import { projectInputSchema, projectListQuerySchema, projectPatchSchema } from "@/shared/projects";

import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  restoreProject,
  summarizeProjects,
  updateProject,
} from "./service";

/** The workspace's projects: anyone signed in reads and changes them. */
export const routes = new Hono<SignedInEnv>()
  .use(requireUser)
  .use(limitWrites<SignedInEnv>((c) => c.get("user").id))
  .get("/", validate("query", projectListQuerySchema), async (c) =>
    c.json(await listProjects(createDb(c.env.DB), c.req.valid("query"))),
  )
  // Before /:id, which would take "summary" for an id.
  .get("/summary", async (c) => c.json(await summarizeProjects(createDb(c.env.DB))))
  .get("/:id", async (c) => c.json(await getProject(createDb(c.env.DB), c.req.param("id"))))
  .post("/", validate("json", projectInputSchema), async (c) =>
    c.json(await createProject(createDb(c.env.DB), c.req.valid("json"), c.get("user").id), 201),
  )
  .patch("/:id", validate("json", projectPatchSchema), async (c) =>
    c.json(await updateProject(createDb(c.env.DB), c.req.param("id"), c.req.valid("json"))),
  )
  .delete("/:id", async (c) => {
    await deleteProject(createDb(c.env.DB), c.req.param("id"));
    return c.body(null, 204);
  })
  .post("/:id/restore", async (c) =>
    c.json(await restoreProject(createDb(c.env.DB), c.req.param("id"))),
  );
