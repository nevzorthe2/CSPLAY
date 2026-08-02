import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, type AuthenticatedUser } from "../common/current-user.decorator";
import { TeamsService } from "./teams.service";

@Controller("teams")
@UseGuards(JwtAuthGuard)
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() body: { name: string; tag: string }) {
    return this.teamsService.create(user.id, body.name, body.tag);
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.teamsService.getById(id);
  }

  @Post(":id/members")
  addMember(@Param("id") id: string, @Body() body: { userId: string }) {
    return this.teamsService.addMember(id, body.userId);
  }
}
