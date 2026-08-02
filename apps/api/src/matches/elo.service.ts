import { Injectable } from "@nestjs/common";
import { ELO } from "@csplay/shared";

@Injectable()
export class EloService {
  /**
   * Classic Elo (fixed K-factor, product decision) extended to team play by
   * rating each side on its average Elo. Every player on a side receives the
   * same delta — simple, predictable, easy to explain to the player.
   */
  computeDelta(teamAvgElo: number, opponentAvgElo: number, won: boolean): number {
    const expectedScore = 1 / (1 + 10 ** ((opponentAvgElo - teamAvgElo) / 400));
    const actualScore = won ? 1 : 0;
    return Math.round(ELO.K_FACTOR * (actualScore - expectedScore));
  }
}
