import type { RealtimeEvent } from "@/shared/realtime";

/** The rooms namespace: workerExports(c.executionCtx).RealtimeRoom in a route. */
type Rooms = Cloudflare.Exports["RealtimeRoom"];

/**
 * Tells every page in a room that something changed, after the write succeeded:
 * `publish(workerExports(c.executionCtx).RealtimeRoom, "workspace", { type: "invalidate", queryKey: ["projects"] })`.
 */
export async function publish(rooms: Rooms, room: string, event: RealtimeEvent) {
  await rooms.getByName(room).broadcast(event);
}
