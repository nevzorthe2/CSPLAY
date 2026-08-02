import { Injectable, NotFoundException } from "@nestjs/common";
import type { ReportMatchResultInput } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeGateway } from "../realtime/realtime.gateway";
import { EloService } from "./elo.service";

@Injectable()
export class MatchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
    private readonly elo: EloService,
  ) {}

  async getResult(matchId: string) {
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: { players: { include: { user: { select: { id: true, name: true } } } }, demo: true },
    });
    if (!match) throw new NotFoundException("Match not found");
    return match;
  }

  /** Result is submitted by the trusted game-server integration, never by a player client. */
  async reportResult(input: Omit<ReportMatchResultInput, "serverAuthToken">) {
    const match = await this.prisma.match.findUniqueOrThrow({
      where: { id: input.matchId },
      include: { players: true },
    });

    const team1Players = match.players.filter((p) => p.team === 1);
    const team2Players = match.players.filter((p) => p.team === 2);
    const avg = (players: typeof team1Players) => players.reduce((s, p) => s + p.eloBefore, 0) / players.length;
    const team1Avg = avg(team1Players);
    const team2Avg = avg(team2Players);

    const team1Delta = this.elo.computeDelta(team1Avg, team2Avg, input.winningTeam === 1);
    const team2Delta = this.elo.computeDelta(team2Avg, team1Avg, input.winningTeam === 2);

    await this.prisma.$transaction(async (tx) => {
      for (const playerResult of input.players) {
        const delta = playerResult.team === 1 ? team1Delta : team2Delta;
        const matchPlayer = match.players.find((p) => p.userId === playerResult.userId);
        if (!matchPlayer) continue;

        const eloAfter = matchPlayer.eloBefore + delta;
        await tx.matchPlayer.update({
          where: { id: matchPlayer.id },
          data: {
            kills: playerResult.kills,
            deaths: playerResult.deaths,
            assists: playerResult.assists,
            eloAfter,
          },
        });
        await tx.user.update({ where: { id: playerResult.userId }, data: { elo: eloAfter } });
      }

      await tx.match.update({
        where: { id: input.matchId },
        data: {
          status: "COMPLETED",
          winningTeam: input.winningTeam,
          team1Score: input.rounds.team1,
          team2Score: input.rounds.team2,
          completedAt: new Date(),
        },
      });

      if (input.demoUrl) {
        await tx.demo.create({ data: { matchId: input.matchId, url: input.demoUrl } });
      }
    });

    const result = await this.getResult(input.matchId);
    this.realtime.emitToUsers(
      match.players.map((p) => p.userId),
      "match:completed",
      result,
    );
    return result;
  }
}
