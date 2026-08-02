import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { createGroupSchema, respondFriendRequestSchema, sendFriendRequestSchema } from "@csplay/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, type AuthenticatedUser } from "../common/current-user.decorator";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { SocialService } from "./social.service";

@Controller()
@UseGuards(JwtAuthGuard)
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Get("friends")
  listFriends(@CurrentUser() user: AuthenticatedUser) {
    return this.socialService.listFriends(user.id);
  }

  @Post("friends/requests")
  sendRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(sendFriendRequestSchema)) body: { targetUserId: string },
  ) {
    return this.socialService.sendFriendRequest(user.id, body.targetUserId);
  }

  @Post("friends/requests/respond")
  respondRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(respondFriendRequestSchema)) body: { friendshipId: string; accept: boolean },
  ) {
    return this.socialService.respondFriendRequest(user.id, body.friendshipId, body.accept);
  }

  @Post("groups")
  createGroup(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createGroupSchema)) body: { memberIds: string[] },
  ) {
    return this.socialService.createGroup(user.id, body.memberIds);
  }

  @Get("groups/:id")
  getGroup(@Param("id") id: string) {
    return this.socialService.getGroup(id);
  }
}
