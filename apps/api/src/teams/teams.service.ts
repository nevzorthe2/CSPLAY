import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ELO } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class TeamsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerUserId: string, name: string, tag: string) {
    return this.prisma.team.create({
      data: {
        name,
        tag,
        elo: ELO.STARTING_RATING,
        members: { create: { userId: ownerUserId, role: "OWNER" } },
      },
    });
  }

  async getById(teamId: string) {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: { include: { user: { select: { id: true, name: true, elo: true } } } },
        trophies: true,
      },
    });
    if (!team) throw new NotFoundException("Team not found");
    return team;
  }

  async addMember(teamId: string, userId: string) {
    const existing = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (existing) throw new BadRequestException("Already a member of this team");

    return this.prisma.teamMember.create({ data: { teamId, userId, role: "MEMBER" } });
  }

  /**
   * Both an individual medal per roster player AND a team trophy are awarded
   * on a team tournament win (product decision, brief section 5.2).
   */
  async awardTournamentWin(teamId: string, tournamentId: string, tournamentName: string) {
    const team = await this.getById(teamId);

    await this.prisma.teamTrophy.create({
      data: { teamId, tournamentId, tournamentName },
    });

    await this.prisma.$transaction(
      team.members.map((member) =>
        this.prisma.tournamentMedal.create({
          data: { tournamentId, userId: member.userId, tier: "GOLD" },
        }),
      ),
    );
  }
}
