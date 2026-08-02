import { Body, Controller, Delete, Param, Post, UseGuards } from "@nestjs/common";
import { joinQueueSchema } from "@csplay/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, type AuthenticatedUser } from "../common/current-user.decorator";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { QueueService } from "./queue.service";

@Controller("queue")
@UseGuards(JwtAuthGuard)
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Post()
  join(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(joinQueueSchema)) body: { mode: any; region: string; groupId?: string },
  ) {
    return this.queueService.join(user.id, body.mode, body.region, body.groupId);
  }

  @Delete(":ticketId")
  leave(@CurrentUser() user: AuthenticatedUser, @Param("ticketId") ticketId: string) {
    return this.queueService.leave(user.id, ticketId);
  }
}
