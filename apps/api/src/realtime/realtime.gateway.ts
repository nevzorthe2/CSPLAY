import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { OnGatewayConnection, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import cookie from "cookie";
import type { Server, Socket } from "socket.io";

/**
 * Single realtime hub shared by every domain (queue, veto, lobby, notifications).
 * Clients join a room named after their own userId once authenticated, so any
 * service can push a server-authoritative state change with `emitToUser`.
 */
@Injectable()
@WebSocketGateway({ cors: { origin: process.env.WEB_APP_URL ?? "http://localhost:3000", credentials: true } })
export class RealtimeGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly jwt: JwtService) {}

  async handleConnection(client: Socket) {
    // Reuses the same httpOnly session cookie as the HTTP API — the JWT never
    // needs to be exposed to client-side JS for the socket handshake.
    const rawCookie = client.handshake.headers.cookie;
    const token = rawCookie ? cookie.parse(rawCookie)["csplay_session"] : undefined;
    if (!token) {
      client.disconnect();
      return;
    }
    try {
      const payload = await this.jwt.verifyAsync(token);
      client.join(`user:${payload.id}`);
    } catch {
      client.disconnect();
    }
  }

  emitToUser(userId: string, event: string, payload: unknown) {
    this.server.to(`user:${userId}`).emit(event, payload);
  }

  emitToUsers(userIds: string[], event: string, payload: unknown) {
    for (const userId of userIds) this.emitToUser(userId, event, payload);
  }
}
