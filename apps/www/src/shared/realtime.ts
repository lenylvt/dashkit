import { z } from "zod";

/** A room's name: letters, digits, dashes and colons (`workspace`, `project:42`). */
export const roomSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9:-]+$/);

/**
 * What a room sends to everyone in it: `invalidate` makes each open page refetch a query (the
 * server's truth after someone else's change), `presence` says how many people are in the room.
 */
export const realtimeEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("invalidate"), queryKey: z.array(z.string()).min(1) }),
  z.object({ type: z.literal("presence"), count: z.number().int().nonnegative() }),
]);

export type RealtimeEvent = z.infer<typeof realtimeEventSchema>;
