import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { gameServerJoinConfirmationSchema } from "@csplay/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GameServerAuthGuard } from "../common/game-server-auth.guard";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { LobbyService } from "./lobby.service";

@Controller("lobby")
export class LobbyController {
  constructor(private readonly lobbyService: LobbyService) {}

  // Must be registered before ":id" — otherwise "by-match" is swallowed as an :id param.
  @Get("by-match/:matchId")
  @UseGuards(JwtAuthGuard)
  getByMatch(@Param("matchId") matchId: string) {
    return this.lobbyService.getByMatchId(matchId);
  }

  @Get(":id")
  @UseGuards(JwtAuthGuard)
  getState(@Param("id") id: string) {
    return this.lobbyService.getState(id);
  }

  /**
   * Called by the trusted game server integration only — see GameServerAuthGuard.
   * Never trust a client-originated "I joined" event.
   */
  @Post("confirm-join")
  @UseGuards(GameServerAuthGuard)
  confirmJoin(@Body(new ZodValidationPipe(gameServerJoinConfirmationSchema)) body: { lobbySessionId: string; steamId: string }) {
    return this.lobbyService.confirmJoin(body.lobbySessionId, body.steamId);
  }
}
