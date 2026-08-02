import { Injectable } from "@nestjs/common";
import { PENALTY } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";

export type NoShowReason = "LOBBY_NO_SHOW" | "LOBBY_NO_SHOW_TECHNICAL";

@Injectable()
export class PenaltiesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Escalating no-show penalty. Applies ONLY to the individual who missed the
   * join window — never to the rest of the team, never to players who joined
   * on time (brief section 4.5).
   *
   * Duration doubles per repeat offense inside RECURRENCE_WINDOW_DAYS,
   * capped at PENALTY.CAP_HOURS once reached (product decision).
   */
  async applyNoShowPenalty(userId: string, reason: NoShowReason) {
    const windowStart = new Date(Date.now() - PENALTY.RECURRENCE_WINDOW_DAYS * 24 * 60 * 60 * 1000);

    const priorStrikes = await this.prisma.queuePenalty.count({
      where: { userId, startsAt: { gte: windowStart } },
    });

    const strikeCount = priorStrikes + 1;
    const uncappedHours = PENALTY.BASE_HOURS * PENALTY.MULTIPLIER ** (strikeCount - 1);
    const durationHours = Math.min(uncappedHours, PENALTY.CAP_HOURS);

    const startsAt = new Date();
    const endsAt = new Date(startsAt.getTime() + durationHours * 60 * 60 * 1000);

    return this.prisma.queuePenalty.create({
      data: { userId, strikeCount, durationHours, reason, startsAt, endsAt },
    });
  }

  async getActivePenalty(userId: string) {
    return this.prisma.queuePenalty.findFirst({
      where: { userId, endsAt: { gt: new Date() } },
      orderBy: { endsAt: "desc" },
    });
  }

  async isQueueBlocked(userId: string): Promise<boolean> {
    return (await this.getActivePenalty(userId)) !== null;
  }
}
