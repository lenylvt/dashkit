import { Hono } from "hono";

import { semanticSearchQuerySchema } from "@/shared/semantic-search";

import { searchDocuments } from "../../lib/semantic-search";
import { requireUser } from "../../lib/session";
import type { SignedInEnv } from "../../lib/session";
import { validate } from "../../lib/validate";

/** GET /api/semantic-search: documents found by meaning rather than by their exact words. */
export const routes = new Hono<SignedInEnv>()
  .use(requireUser)
  .get("/", validate("query", semanticSearchQuerySchema), async (c) => {
    const { q, limit } = c.req.valid("query");
    return c.json({ matches: await searchDocuments(c.env, q, limit) });
  });
