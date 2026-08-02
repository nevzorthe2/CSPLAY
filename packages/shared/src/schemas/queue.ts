import { z } from "zod";
import { QueueMode } from "../enums";

export const joinQueueSchema = z.object({
  mode: z.nativeEnum(QueueMode),
  groupId: z.string().uuid().optional(),
  region: z.string().min(2).max(8),
});
export type JoinQueueInput = z.infer<typeof joinQueueSchema>;

export const leaveQueueSchema = z.object({
  ticketId: z.string().uuid(),
});
export type LeaveQueueInput = z.infer<typeof leaveQueueSchema>;
