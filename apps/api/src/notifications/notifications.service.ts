import { Injectable } from "@nestjs/common";
import type { NotificationType } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeGateway } from "../realtime/realtime.gateway";

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async send(userId: string, type: NotificationType, payload: Record<string, unknown> = {}) {
    const notification = await this.prisma.notification.create({
      data: { userId, type, payload: payload as object },
    });
    this.realtime.emitToUser(userId, "notification:new", notification);
    return notification;
  }

  async list(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }

  async markRead(userId: string, notificationId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { readAt: new Date() },
    });
  }
}
