import { Injectable, NotFoundException } from "@nestjs/common";
import { LOBBY_JOIN_WINDOW_SECONDS } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeGateway } from "../realtime/realtime.gateway";
import { PenaltiesService } from "../penalties/penalties.service";
import { LobbyExpireQueue } from "./lobby-expire.queue";

@Injectable()
export class LobbyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
    private readonly penalties: PenaltiesService,
    private readonly expireQueue: LobbyExpireQueue,
  ) {}

  async createSession(matchId: string) {
    const match = await this.prisma.match.findUniqueOrThrow({
      where: { id: matchId },
      include: { players: true },
    });

    const session = await this.prisma.lobbySession.create({
      data: {
        matchId,
        joinWindowEndsAt: new Date(Date.now() + LOBBY_JOIN_WINDOW_SECONDS * 1000),
        joins: {
          create: match.players.map((p) => ({ userId: p.userId })),
        },
      },
    });

    await this.expireQueue.schedule(session.id);
    await this.notifyState(session.id, "lobby:ready");
    return session;
  }

  async getState(lobbySessionId: string) {
    const session = await this.prisma.lobbySession.findUnique({
      where: { id: lobbySessionId },
      include: { joins: { include: { user: { select: { id: true, name: true } } } } },
    });
    if (!session) throw new NotFoundException("Lobby session not found");
    return session;
  }

  async getByMatchId(matchId: string) {
    const session = await this.prisma.lobbySession.findUnique({ where: { matchId } });
    if (!session) throw new NotFoundException("Lobby session not found for this match");
    return this.getState(session.id);
  }

  /**
   * Called only from the game-server-authenticated controller path — a client
   * can never self-report a join (brief section 6 security note).
   */
  async confirmJoin(lobbySessionId: string, steamId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { steamId } });
    await this.prisma.lobbyJoin.update({
      where: { lobbySessionId_userId: { lobbySessionId, userId: user.id } },
      data: { status: "CONFIRMED", confirmedAt: new Date() },
    });

    const session = await this.getState(lobbySessionId);
    const allConfirmed = session.joins.every((j) => j.status === "CONFIRMED");
    if (allConfirmed) {
      await this.expireQueue.cancel(lobbySessionId);
      await this.prisma.lobbySession.update({
        where: { id: lobbySessionId },
        data: { status: "READY", resolvedAt: new Date() },
      });
      await this.notifyState(lobbySessionId, "lobby:all_confirmed");
    } else {
      await this.notifyState(lobbySessionId, "lobby:updated");
    }
  }

  /** Invoked by the BullMQ processor once the join window elapses. */
  async expireWindow(lobbySessionId: string) {
    const session = await this.prisma.lobbySession.findUnique({ where: { id: lobbySessionId } });
    if (!session || session.status !== "AWAITING_JOINS") return;

    const pending = await this.prisma.lobbyJoin.findMany({
      where: { lobbySessionId, status: "PENDING" },
    });

    for (const join of pending) {
      await this.prisma.lobbyJoin.update({
        where: { id: join.id },
        data: { status: "MISSED" },
      });
      // Penalty applies only to the player who missed the window — never the rest of the team.
      await this.penalties.applyNoShowPenalty(join.userId, "LOBBY_NO_SHOW");
    }

    await this.prisma.lobbySession.update({
      where: { id: lobbySessionId },
      data: { status: pending.length > 0 ? "CANCELLED" : "READY", resolvedAt: new Date() },
    });

    await this.notifyState(lobbySessionId, pending.length > 0 ? "lobby:cancelled" : "lobby:all_confirmed");
  }

  private async notifyState(lobbySessionId: string, event: string) {
    const session = await this.getState(lobbySessionId);
    this.realtime.emitToUsers(
      session.joins.map((j) => j.userId),
      event,
      session,
    );
  }
}
