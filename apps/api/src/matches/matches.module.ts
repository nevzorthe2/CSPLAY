import { Module } from "@nestjs/common";
import { RealtimeModule } from "../realtime/realtime.module";
import { AuthModule } from "../auth/auth.module";
import { MatchesController } from "./matches.controller";
import { MatchesService } from "./matches.service";
import { EloService } from "./elo.service";

@Module({
  imports: [RealtimeModule, AuthModule],
  controllers: [MatchesController],
  providers: [MatchesService, EloService],
  exports: [MatchesService, EloService],
})
export class MatchesModule {}
