import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { GROUP, NotificationType } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";
import { NotificationsService } from "../notifications/notifications.service";

@Injectable()
export class SocialService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Friend requests always require explicit acceptance — never a direct add (product decision). */
  async sendFriendRequest(requesterId: string, addresseeId: string) {
    if (requesterId === addresseeId) throw new BadRequestException("Cannot friend yourself");

    const friendship = await this.prisma.friendship.create({
      data: { requesterId, addresseeId, status: "PENDING" },
    });
    await this.notifications.send(addresseeId, NotificationType.FRIEND_REQUEST_RECEIVED, {
      requesterId,
      friendshipId: friendship.id,
    });
    return friendship;
  }

  async respondFriendRequest(userId: string, friendshipId: string, accept: boolean) {
    const friendship = await this.prisma.friendship.findUniqueOrThrow({ where: { id: friendshipId } });
    if (friendship.addresseeId !== userId) {
      throw new ForbiddenException("Only the addressee can respond to this request");
    }

    const updated = await this.prisma.friendship.update({
      where: { id: friendshipId },
      data: { status: accept ? "ACCEPTED" : "DECLINED", respondedAt: new Date() },
    });

    if (accept) {
      await this.notifications.send(friendship.requesterId, NotificationType.FRIEND_REQUEST_ACCEPTED, {
        addresseeId: userId,
      });
    }
    return updated;
  }

  async listFriends(userId: string) {
    return this.prisma.friendship.findMany({
      where: {
        status: "ACCEPTED",
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
      include: {
        requester: { select: { id: true, name: true, elo: true } },
        addressee: { select: { id: true, name: true, elo: true } },
      },
    });
  }

  /** Pre-queue party, capped at GROUP.MAX_SIZE. */
  async createGroup(leaderId: string, memberIds: string[]) {
    const uniqueMembers = new Set([leaderId, ...memberIds]);
    if (uniqueMembers.size > GROUP.MAX_SIZE) {
      throw new BadRequestException(`Groups are capped at ${GROUP.MAX_SIZE} players`);
    }

    return this.prisma.group.create({
      data: {
        leaderId,
        members: { create: [...uniqueMembers].map((userId) => ({ userId })) },
      },
      include: { members: { include: { user: { select: { id: true, name: true } } } } },
    });
  }

  async getGroup(groupId: string) {
    const group = await this.prisma.group.findUnique({
      where: { id: groupId },
      include: { members: { include: { user: { select: { id: true, name: true } } } } },
    });
    if (!group) throw new NotFoundException("Group not found");
    return group;
  }
}
