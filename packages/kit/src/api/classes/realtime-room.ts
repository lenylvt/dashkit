import { DurableObject } from "cloudflare:workers";

import { realtimeEventSchema } from "@/shared/realtime";
import type { RealtimeEvent } from "@/shared/realtime";

/**
 * One room of live updates: the open pages connected to it by WebSocket. Hibernation keeps an
 * idle room free (no duration billed while nobody talks); one object per room name.
 */
export class RealtimeRoom extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Answers the clients' keep-alive without waking the object.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  override async fetch(request: Request) {
    if (request.headers.get("upgrade") !== "websocket") {
      return new Response("Expected a WebSocket upgrade.", { status: 426 });
    }
    const [client, server] = Object.values(new WebSocketPair());
    if (client === undefined || server === undefined) {
      throw new Error("WebSocketPair gave no sockets");
    }
    this.ctx.acceptWebSocket(server);
    this.sendPresence();
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Sends an event to everyone in the room; publish() calls it over RPC. */
  broadcast(event: RealtimeEvent) {
    this.send(JSON.stringify(realtimeEventSchema.parse(event)));
  }

  /** How many pages are connected. */
  presence() {
    return this.openSockets().length;
  }

  override webSocketClose(socket: WebSocket, code: number) {
    socket.close(code, "Closed by the page");
    this.sendPresence(socket);
  }

  override webSocketError(socket: WebSocket) {
    this.sendPresence(socket);
  }

  private openSockets(leaving?: WebSocket) {
    return this.ctx
      .getWebSockets()
      .filter((socket) => socket !== leaving && socket.readyState === WebSocket.OPEN);
  }

  private sendPresence(leaving?: WebSocket) {
    const event: RealtimeEvent = { type: "presence", count: this.openSockets(leaving).length };
    this.send(JSON.stringify(event), leaving);
  }

  private send(message: string, leaving?: WebSocket) {
    for (const socket of this.openSockets(leaving)) {
      // A page that vanished mid-send closes on its own; the others still get the message.
      try {
        socket.send(message);
      } catch {
        socket.close(1011, "Send failed");
      }
    }
  }
}
