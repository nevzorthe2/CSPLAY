import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";

/**
 * Gates endpoints that must only ever be called by the trusted game-server
 * integration (lobby join confirmations, match results) — never by a player
 * client. See brief section 6 security note.
 */
@Injectable()
export class GameServerAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = request.body?.serverAuthToken;
    if (!token || token !== process.env.GAME_SERVER_AUTH_TOKEN) {
      throw new UnauthorizedException("Invalid game server auth token");
    }
    return true;
  }
}
