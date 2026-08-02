import { Injectable } from "@nestjs/common";
import { PRESENCE } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";

export interface PresenceResult {
  percent: number;
  /** Badge is only ever surfaced when below the visibility threshold. */
  visible: boolean;
}

@Injectable()
export class PresenceService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * "Presença" = % of lobby join windows in the last PRESENCE.WINDOW_DAYS the
   * player confirmed on time. Technical no-shows count the same as any other
   * miss (product decision) — we don't special-case the reason here.
   */
  async compute(userId: string): Promise<PresenceResult> {
    const since = new Date(Date.now() - PRESENCE.WINDOW_DAYS * 24 * 60 * 60 * 1000);

    const joins = await this.prisma.lobbyJoin.findMany({
      where: {
        userId,
        lobbySession: { createdAt: { gte: since } },
        status: { in: ["CONFIRMED", "MISSED"] },
      },
      select: { status: true },
    });

    if (joins.length === 0) {
      return { percent: 100, visible: false };
    }

    const confirmed = joins.filter((j) => j.status === "CONFIRMED").length;
    const percent = Math.round((confirmed / joins.length) * 100);

    return {
      percent,
      visible: percent < PRESENCE.VISIBILITY_THRESHOLD_PERCENT,
    };
  }
}
