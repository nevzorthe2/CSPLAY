import { Body, Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { changeNameSchema } from "@csplay/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, type AuthenticatedUser } from "../common/current-user.decorator";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.getProfile(user.id);
  }

  @Get(":id")
  getOne(@Param("id") id: string) {
    return this.usersService.getProfile(id);
  }

  @Patch("me/calibration/skip")
  skipCalibration(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.skipCalibration(user.id);
  }

  @Patch("me/name")
  changeName(@CurrentUser() user: AuthenticatedUser, @Body(new ZodValidationPipe(changeNameSchema)) body: { newName: string }) {
    return this.usersService.changeName(user.id, body.newName);
  }
}
