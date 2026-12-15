import { afterAll, beforeAll, expect, test } from "vite-plus/test";

import { realtimeEventSchema } from "@/shared/realtime";
import type { RealtimeEvent } from "@/shared/realtime";

import app from "../../index";
import { publish } from "../../lib/realtime";
import { signIn } from "../../lib/sign-in.test-utils";
import { createTestEnv } from "../../lib/test-env.test-utils";
import { bundleWorkerModule } from "../../lib/worker-module.test-utils";

let testEnv: Awaited<ReturnType<typeof createTestEnv>>;
let rooms: Cloudflare.Exports["RealtimeRoom"];
let cookie: string;

beforeAll(async () => {
  // The real RealtimeRoom class, bundled and run by workerd.
  testEnv = await createTestEnv({
    script: await bundleWorkerModule("api/classes/realtime-room.ts"),
    durableObjects: { ROOMS: "RealtimeRoom" },
  });
  ({ ROOMS: rooms } = await testEnv.miniflare.getBindings<{
    ROOMS: Cloudflare.Exports["RealtimeRoom"];
  }>());
  cookie = await signIn(testEnv, "ada@example.com");
});

afterAll(async () => {
  await testEnv.dispose();
});

/** Opens a room the way the browser does: an upgrade from the app's own origin, signed in. */
function connect(room: string, headers: Record<string, string> = {}) {
  return app.request(
    `/api/realtime/${room}`,
    { headers: { upgrade: "websocket", origin: "http://localhost", cookie, ...headers } },
    testEnv.env,
    {
      waitUntil: () => {},
      passThroughOnException: () => {},
      props: {},
      exports: { RealtimeRoom: rooms },
    },
  );
}

/** The events a socket receives from now on. */
function listen(socket: WebSocket) {
  const events: Array<RealtimeEvent> = [];
  const waiters: Array<() => void> = [];
  socket.addEventListener("message", (message) => {
    if (typeof message.data === "string") {
      events.push(realtimeEventSchema.parse(JSON.parse(message.data)));
      for (const wake of waiters.splice(0)) {
        wake();
      }
    }
  });
  /** Resolves once an event matching the check has arrived. */
  const next = async (check: (event: RealtimeEvent) => boolean): Promise<RealtimeEvent> => {
    const found = events.find(check);
    if (found !== undefined) {
      return found;
    }
    await new Promise<void>((resolve) => {
      waiters.push(resolve);
    });
    return next(check);
  };
  return { events, next };
}

test("connects a signed-in page and counts who is in the room", async () => {
  const first = await connect("project:1");
  expect(first.status).toBe(101);
  const firstSocket = first.webSocket;
  if (firstSocket === null) {
    throw new Error("No WebSocket in the response");
  }
  firstSocket.accept();
  const firstEvents = listen(firstSocket);

  const second = await connect("project:1");
  second.webSocket?.accept();

  await firstEvents.next((event) => event.type === "presence" && event.count === 2);
  expect(await rooms.getByName("project:1").presence()).toBe(2);
});

test("sends what the server publishes to everyone in the room", async () => {
  const response = await connect("workspace");
  const socket = response.webSocket;
  if (socket === null) {
    throw new Error("No WebSocket in the response");
  }
  socket.accept();
  const events = listen(socket);

  await publish(rooms, "workspace", { type: "invalidate", queryKey: ["projects"] });

  expect(await events.next((event) => event.type === "invalidate")).toEqual({
    type: "invalidate",
    queryKey: ["projects"],
  });
});

test("refuses another site, a plain request and a bad room name", async () => {
  expect((await connect("workspace", { origin: "https://evil.example" })).status).toBe(403);
  expect((await connect("workspace", { upgrade: "" })).status).toBe(426);
  expect((await connect("Not A Room")).status).toBe(400);
});

test("refuses a visitor who is not signed in", async () => {
  expect((await connect("workspace", { cookie: "" })).status).toBe(401);
});
