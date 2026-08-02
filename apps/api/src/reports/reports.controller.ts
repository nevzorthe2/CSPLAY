import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { createReportSchema } from "@csplay/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, type AuthenticatedUser } from "../common/current-user.decorator";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { ReportsService } from "./reports.service";

@Controller("reports")
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createReportSchema))
    body: { reportedUserId: string; matchId: string; reason: any; details?: string },
  ) {
    return this.reportsService.create(user.id, body.reportedUserId, body.matchId, body.reason, body.details);
  }
}
