import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { NAME_CHANGE } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";
import { PresenceService } from "./presence.service";

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly presence: PresenceService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        tournamentMedals: true,
        teamMemberships: { include: { team: true } },
        nameHistory: NAME_CHANGE.HISTORY_PUBLIC ? { orderBy: { changedAt: "desc" } } : false,
      },
    });
    if (!user) throw new NotFoundException("User not found");

    const presence = await this.presence.compute(userId);

    return {
      ...user,
      presenceBadge: presence.visible ? presence.percent : null,
    };
  }

  /** Calibration (5 matches) is explicitly skippable per onboarding decision. */
  async skipCalibration(userId: string) {
    return this.prisma.user.update({ where: { id: userId }, data: { isCalibrated: true } });
  }

  async changeName(userId: string, newName: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });

    if (user.lastNameChangeAt) {
      const cooldownEndsAt = new Date(
        user.lastNameChangeAt.getTime() + NAME_CHANGE.COOLDOWN_DAYS * 24 * 60 * 60 * 1000,
      );
      if (cooldownEndsAt > new Date()) {
        throw new BadRequestException({
          message: "Name change is on cooldown",
          cooldownEndsAt,
        });
      }
    }

    const nameTaken = await this.prisma.user.findUnique({ where: { name: newName } });
    if (nameTaken) {
      throw new BadRequestException("Name already taken");
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.nameHistoryEntry.create({
        data: { userId, oldName: user.name },
      });
      return tx.user.update({
        where: { id: userId },
        data: { name: newName, lastNameChangeAt: new Date() },
      });
    });
  }
}
