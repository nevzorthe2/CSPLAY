import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, type AuthenticatedUser } from "../common/current-user.decorator";
import { TournamentsService } from "./tournaments.service";

@Controller("tournaments")
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Get()
  list() {
    return this.tournamentsService.list();
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.tournamentsService.getById(id);
  }

  @Post(":id/register")
  @UseGuards(JwtAuthGuard)
  register(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() body: { teamId?: string },
  ) {
    return this.tournamentsService.register(id, body.teamId, body.teamId ? undefined : user.id);
  }
}
