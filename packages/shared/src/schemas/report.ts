import { z } from "zod";
import { ReportReason } from "../enums";

export const createReportSchema = z.object({
  reportedUserId: z.string().uuid(),
  matchId: z.string().uuid(),
  reason: z.nativeEnum(ReportReason),
  details: z.string().max(2000).optional(),
});
export type CreateReportInput = z.infer<typeof createReportSchema>;
