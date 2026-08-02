import { Injectable } from "@nestjs/common";
import type { ReportReason } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(reporterUserId: string, reportedUserId: string, matchId: string, reason: ReportReason, details?: string) {
    const demo = await this.prisma.demo.findUnique({ where: { matchId } });

    const report = await this.prisma.report.create({
      data: {
        reporterUserId,
        reportedUserId,
        matchId,
        reason,
        details,
        demoUrl: demo?.url,
        status: "PENDING",
      },
    });

    // Review outcome is intentionally never surfaced back to the reporter (product decision).
    return { id: report.id, createdAt: report.createdAt };
  }
}
