import { z } from "zod";

/**
 * Server-side webhook from the game server confirming a player actually connected.
 * The client never gets to self-report a join — see brief section 6 security note.
 */
export const gameServerJoinConfirmationSchema = z.object({
  lobbySessionId: z.string().uuid(),
  steamId: z.string(),
  serverAuthToken: z.string(),
});
export type GameServerJoinConfirmationInput = z.infer<typeof gameServerJoinConfirmationSchema>;
