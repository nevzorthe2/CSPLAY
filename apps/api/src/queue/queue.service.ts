import { BadRequestException, Injectable } from "@nestjs/common";
import { QueueMode } from "@csplay/shared";
import type { QueueMode as PrismaQueueMode } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { PenaltiesService } from "../penalties/penalties.service";

interface QueueEntry {
  ticketId: string;
  userId: string;
  groupId: string | null;
  elo: number;
  region: string;
  mode: QueueMode;
  joinedAt: number;
}

const poolKey = (mode: QueueMode, region: string) => `queue:${mode}:${region}`;

@Injectable()
export class QueueService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly penalties: PenaltiesService,
  ) {}

  async join(userId: string, mode: QueueMode, region: string, groupId?: string) {
    if (await this.penalties.isQueueBlocked(userId)) {
      const penalty = await this.penalties.getActivePenalty(userId);
      throw new BadRequestException({
        message: "Queue is blocked by an active penalty",
        endsAt: penalty?.endsAt,
      });
    }

    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const ticket = await this.prisma.queueTicket.create({
      // `mode` is @csplay/shared's QueueMode — same string values as Prisma's generated
      // enum, just a structurally distinct TS type.
      data: { userId, mode: mode as unknown as PrismaQueueMode, region, groupId },
    });

    const entry: QueueEntry = {
      ticketId: ticket.id,
      userId,
      groupId: groupId ?? null,
      elo: user.elo,
      region,
      mode,
      joinedAt: Date.now(),
    };

    await this.redis.rpush(poolKey(mode, region), JSON.stringify(entry));
    return ticket;
  }

  async leave(userId: string, ticketId: string) {
    await this.prisma.queueTicket.update({
      where: { id: ticketId },
      data: { status: "CANCELLED" },
    });
    // Removed lazily by the matchmaking sweep (entries are validated against DB status).
    return { ticketId, status: "CANCELLED" };
  }

  /** Pulls every raw entry currently queued for a mode/region pair — used by the matchmaking sweep. */
  async peekPool(mode: QueueMode, region: string): Promise<QueueEntry[]> {
    const raw = await this.redis.lrange(poolKey(mode, region), 0, -1);
    return raw.map((r) => JSON.parse(r) as QueueEntry);
  }

  async removeFromPool(mode: QueueMode, region: string, entry: QueueEntry) {
    await this.redis.lrem(poolKey(mode, region), 1, JSON.stringify(entry));
  }
}
