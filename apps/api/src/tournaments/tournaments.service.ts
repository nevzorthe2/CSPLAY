import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { MatchFormat } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";
import { TeamsService } from "../teams/teams.service";

/** Rounds named from the final backwards so `roundsFromFinal(0)` is always "final". */
const DECISIVE_ROUNDS = new Set(["semifinal", "final"]);

@Injectable()
export class TournamentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly teams: TeamsService,
  ) {}

  async create(name: string, region: string, startsAt: Date, formatByRound: Record<string, MatchFormat>, rules?: string) {
    return this.prisma.tournament.create({
      data: { name, region, startsAt, formatByRound, rules, status: "UPCOMING" },
    });
  }

  async list() {
    return this.prisma.tournament.findMany({ orderBy: { startsAt: "asc" } });
  }

  async getById(id: string) {
    const tournament = await this.prisma.tournament.findUnique({
      where: { id },
      include: { bracketMatches: { orderBy: [{ round: "asc" }, { slot: "asc" }] }, registrations: true },
    });
    if (!tournament) throw new NotFoundException("Tournament not found");
    return tournament;
  }

  async register(tournamentId: string, teamId?: string, userId?: string) {
    if (!teamId && !userId) throw new BadRequestException("Must register a team or a solo player");
    return this.prisma.tournamentRegistration.create({
      data: { tournamentId, teamId, userId },
    });
  }

  /**
   * Best of 3 in decisive stages (semis/final), format otherwise defined per
   * tournament (product decision, brief section 4.1). `formatByRound` on the
   * Tournament record is the source of truth; this helper is only a sane
   * default for tournaments that don't set one explicitly.
   */
  formatForRound(round: string): MatchFormat {
    return DECISIVE_ROUNDS.has(round) ? MatchFormat.BO3 : MatchFormat.BO1;
  }

  /** Called once a bracket match's underlying Match resolves. */
  async resolveBracketMatch(bracketMatchId: string, winnerTeamId: string) {
    const bracketMatch = await this.prisma.bracketMatch.update({
      where: { id: bracketMatchId },
      data: { status: "COMPLETED", winnerTeamId },
      include: { tournament: true },
    });

    if (bracketMatch.round === "final") {
      await this.teams.awardTournamentWin(winnerTeamId, bracketMatch.tournamentId, bracketMatch.tournament.name);
      await this.prisma.tournament.update({
        where: { id: bracketMatch.tournamentId },
        data: { status: "COMPLETED" },
      });
    }

    return bracketMatch;
  }
}
