import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";

import { roomSchema } from "@/shared/realtime";

import { requireUser } from "../../lib/session";
import type { SignedInEnv } from "../../lib/session";
import { validate } from "../../lib/validate";
import { workerExports } from "../../lib/worker-exports";

/**
 * GET /api/realtime/:room opens a WebSocket to the room for a signed-in person. Every signed-in
 * person may join every room: the workspace is shared. Narrow it here when rooms become private.
 */
export const routes = new Hono<SignedInEnv>()
  .use(requireUser)
  .get("/:room", validate("param", z.object({ room: roomSchema })), async (c) => {
    if (c.req.header("upgrade") !== "websocket") {
      throw new HTTPException(426, { message: "Open this address as a WebSocket." });
    }
    // Browsers send cookies with a WebSocket from any site: only our own pages may connect.
    if (c.req.header("origin") !== new URL(c.req.url).origin) {
      throw new HTTPException(403, { message: "Connect from the app itself." });
    }
    const { room } = c.req.valid("param");
    return workerExports(c.executionCtx).RealtimeRoom.getByName(room).fetch(c.req.raw);
  });
