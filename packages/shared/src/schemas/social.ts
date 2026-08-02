import { z } from "zod";

export const sendFriendRequestSchema = z.object({
  targetUserId: z.string().uuid(),
});
export type SendFriendRequestInput = z.infer<typeof sendFriendRequestSchema>;

export const respondFriendRequestSchema = z.object({
  friendshipId: z.string().uuid(),
  accept: z.boolean(),
});
export type RespondFriendRequestInput = z.infer<typeof respondFriendRequestSchema>;

export const createGroupSchema = z.object({
  memberIds: z.array(z.string().uuid()).max(4),
});
export type CreateGroupInput = z.infer<typeof createGroupSchema>;
