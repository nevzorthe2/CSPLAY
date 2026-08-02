import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { MatchFormat, QueueMode } from "@csplay/shared";
import type { QueueMode as PrismaQueueMode } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { RealtimeGateway } from "../realtime/realtime.gateway";
import { VetoService } from "../veto/veto.service";
import { QueueService } from "./queue.service";

const REQUIRED_PLAYERS: Record<QueueMode, number> = {
  [QueueMode.FIVE_V_FIVE]: 10,
  [QueueMode.TWO_V_TWO]: 4,
  [QueueMode.ONE_V_ONE]: 2,
};

@Injectable()
export class MatchmakingService {
  private readonly logger = new Logger(MatchmakingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly queueService: QueueService,
    private readonly vetoService: VetoService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @Cron("*/5 * * * * *")
  async sweep() {
    const keys = await this.redis.keys("queue:*");
    for (const key of keys) {
      const [, mode, region] = key.split(":");
      await this.tryMatch(mode as QueueMode, region).catch((err) =>
        this.logger.error(`Matchmaking sweep failed for ${key}`, err),
      );
    }
  }

  private async tryMatch(mode: QueueMode, region: string) {
    const pool = await this.queueService.peekPool(mode, region);
    const required = REQUIRED_PLAYERS[mode];
    if (pool.length < required) return;

    const sorted = [...pool].sort((a, b) => a.elo - b.elo);
    const group = sorted.slice(0, required);

    // Snake draft on elo-sorted pairs keeps both teams close in average skill.
    const team1: typeof group = [];
    const team2: typeof group = [];
    let flip = false;
    for (let i = 0; i < group.length; i += 2) {
      const [a, b] = [group[i], group[i + 1]];
      if (!flip) {
        team1.push(a);
        team2.push(b);
      } else {
        team1.push(b);
        team2.push(a);
      }
      flip = !flip;
    }

    for (const entry of group) {
      await this.queueService.removeFromPool(mode, region, entry);
    }

    const match = await this.prisma.match.create({
      data: {
        format: MatchFormat.BO1,
        mode: mode as unknown as PrismaQueueMode,
        region,
        status: "SCHEDULED",
        players: {
          create: [
            ...team1.map((e) => ({ userId: e.userId, team: 1, eloBefore: e.elo })),
            ...team2.map((e) => ({ userId: e.userId, team: 2, eloBefore: e.elo })),
          ],
        },
      },
    });

    await this.prisma.queueTicket.updateMany({
      where: { id: { in: group.map((e) => e.ticketId) } },
      data: { status: "MATCHED", matchedAt: new Date(), resolvedMatchId: match.id },
    });

    await this.vetoService.createSession(match.id, MatchFormat.BO1);

    this.realtime.emitToUsers(
      group.map((e) => e.userId),
      "queue:match_found",
      { matchId: match.id },
    );
  }
}
