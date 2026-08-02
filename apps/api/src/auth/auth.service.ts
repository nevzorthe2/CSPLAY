import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import type { SteamProfile } from "./steam.strategy";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async findOrCreateFromSteam(profile: SteamProfile) {
    const existing = await this.prisma.user.findUnique({ where: { steamId: profile.id } });
    if (existing) return existing;

    return this.prisma.user.create({
      data: {
        steamId: profile.id,
        name: profile.displayName || `Player${profile.id.slice(-6)}`,
        region: "EU",
      },
    });
  }

  async issueSessionToken(userId: string, steamId: string) {
    return this.jwt.signAsync({ id: userId, steamId }, { expiresIn: "30d" });
  }
}
