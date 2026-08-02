import { z } from "zod";

/**
 * Result payload submitted by the trusted game-server integration, not by players.
 */
export const reportMatchResultSchema = z.object({
  matchId: z.string().uuid(),
  serverAuthToken: z.string(),
  winningTeam: z.union([z.literal(1), z.literal(2)]),
  rounds: z.object({ team1: z.number().int().min(0), team2: z.number().int().min(0) }),
  players: z.array(
    z.object({
      userId: z.string().uuid(),
      team: z.union([z.literal(1), z.literal(2)]),
      kills: z.number().int().min(0),
      deaths: z.number().int().min(0),
      assists: z.number().int().min(0),
    }),
  ),
  demoUrl: z.string().url().optional(),
});
export type ReportMatchResultInput = z.infer<typeof reportMatchResultSchema>;
