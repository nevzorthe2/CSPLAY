import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { reportMatchResultSchema } from "@csplay/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GameServerAuthGuard } from "../common/game-server-auth.guard";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { MatchesService } from "./matches.service";

@Controller("matches")
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get(":id")
  @UseGuards(JwtAuthGuard)
  getResult(@Param("id") id: string) {
    return this.matchesService.getResult(id);
  }

  /** Called by the trusted game-server integration only — see GameServerAuthGuard. */
  @Post("report-result")
  @UseGuards(GameServerAuthGuard)
  reportResult(@Body(new ZodValidationPipe(reportMatchResultSchema)) body: any) {
    const { serverAuthToken: _ignored, ...rest } = body;
    return this.matchesService.reportResult(rest);
  }
}
