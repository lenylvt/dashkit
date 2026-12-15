import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { realtimeEventSchema } from "@/shared/realtime";

/** `live` once the room answers; `offline` while it waits to try again. */
export type RealtimeStatus = "connecting" | "live" | "offline";

// Under the 100s an idle WebSocket may live behind Cloudflare's proxy.
const KEEP_ALIVE_MS = 30_000;
const MAX_RETRY_MS = 30_000;

/** An event from the room, or undefined for a keep-alive answer or anything unexpected. */
function readEvent(data: unknown) {
  if (typeof data !== "string" || data === "pong") {
    return undefined;
  }
  try {
    const value: unknown = JSON.parse(data);
    const event = realtimeEventSchema.safeParse(value);
    return event.success ? event.data : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Keeps the page connected to a room: when someone else changes data, the queries the server names
 * refetch, so every open page shows the same truth. Reconnects with a growing delay (1s to 30s).
 */
export function useRealtime(room: string) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<RealtimeStatus>("connecting");
  const [presence, setPresence] = useState(0);

  useEffect(() => {
    let socket: WebSocket | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let keepAlive: ReturnType<typeof setInterval> | undefined;
    let attempt = 0;
    let isStopped = false;

    const connect = () => {
      const url = new URL(`/api/realtime/${encodeURIComponent(room)}`, window.location.href);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
      const current = new WebSocket(url.href);
      socket = current;
      setStatus("connecting");
      current.addEventListener("open", () => {
        attempt = 0;
        setStatus("live");
        keepAlive = setInterval(() => current.send("ping"), KEEP_ALIVE_MS);
      });
      current.addEventListener("message", (message: MessageEvent<unknown>) => {
        const event = readEvent(message.data);
        if (event?.type === "presence") {
          setPresence(event.count);
        } else if (event?.type === "invalidate") {
          void queryClient.invalidateQueries({ queryKey: event.queryKey });
        }
      });
      current.addEventListener("close", () => {
        clearInterval(keepAlive);
        if (isStopped) {
          return;
        }
        setStatus("offline");
        retryTimer = setTimeout(connect, Math.min(1000 * 2 ** attempt, MAX_RETRY_MS));
        attempt += 1;
      });
    };

    connect();
    return () => {
      isStopped = true;
      clearTimeout(retryTimer);
      clearInterval(keepAlive);
      socket?.close(1000, "Page left");
    };
  }, [room, queryClient]);

  return { status, presence };
}
