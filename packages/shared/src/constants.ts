/** Business rules shared between the API and the web app. Keep this the single source of truth. */

export const PENALTY = {
  /** First lobby no-show penalty duration. */
  BASE_HOURS: 1,
  /** Duration doubles on each repeat offense inside the recurrence window. */
  MULTIPLIER: 2,
  /** Duration never grows past this — 1h, 2h, 4h, 8h, 16h, 24h (cap). */
  CAP_HOURS: 24,
  /** Rolling window in which repeat offenses count toward escalation. */
  RECURRENCE_WINDOW_DAYS: 7,
} as const;

export const PRESENCE = {
  /** Rolling window over which the "Presença" metric is computed. */
  WINDOW_DAYS: 30,
  /** Badge is only shown (to self and others) when presence falls below this threshold. */
  VISIBILITY_THRESHOLD_PERCENT: 90,
  /** Technical failures (server didn't start, etc.) count the same as a regular no-show. */
  TECHNICAL_FAILURES_COUNT: true,
} as const;

export const ELO = {
  /** Classic Elo, fixed K-factor for all players regardless of match count. */
  K_FACTOR: 32,
  STARTING_RATING: 1000,
} as const;

export const NAME_CHANGE = {
  COOLDOWN_DAYS: 30,
  /** Name history is publicly visible on a player's profile. */
  HISTORY_PUBLIC: true,
} as const;

export const CALIBRATION = {
  MATCHES_REQUIRED: 5,
  SKIPPABLE: true,
} as const;

export const GROUP = {
  MAX_SIZE: 5,
} as const;

export const TOURNAMENT_MEDAL_AND_TROPHY = {
  /** Team tournament win grants BOTH an individual medal per roster player AND a team trophy. */
  AWARDS_BOTH: true,
} as const;

export const FRIENDSHIP = {
  /** Friend requests require explicit acceptance — never a direct add. */
  REQUIRES_EXPLICIT_ACCEPTANCE: true,
} as const;

export const VETO_TURN_SECONDS = 15;

/** Fixed window players have to connect to the game server once the lobby forms. */
export const LOBBY_JOIN_WINDOW_SECONDS = 5 * 60;

export const MAP_POOL = [
  "de_ancient",
  "de_anubis",
  "de_dust2",
  "de_inferno",
  "de_mirage",
  "de_nuke",
  "de_train",
] as const;

export type MapName = (typeof MAP_POOL)[number];
