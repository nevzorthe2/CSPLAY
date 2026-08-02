import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { submitVetoActionSchema } from "@csplay/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, type AuthenticatedUser } from "../common/current-user.decorator";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { VetoService } from "./veto.service";

@Controller("veto")
@UseGuards(JwtAuthGuard)
export class VetoController {
  constructor(private readonly vetoService: VetoService) {}

  // Must be registered before ":id" — otherwise "by-match" is swallowed as an :id param.
  @Get("by-match/:matchId")
  getByMatch(@Param("matchId") matchId: string) {
    return this.vetoService.getByMatchId(matchId);
  }

  @Get(":id")
  getState(@Param("id") id: string) {
    return this.vetoService.getState(id);
  }

  @Post("actions")
  submitAction(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(submitVetoActionSchema)) body: { vetoSessionId: string; map: string },
  ) {
    return this.vetoService.submitAction(body.vetoSessionId, user.id, body.map);
  }
}
