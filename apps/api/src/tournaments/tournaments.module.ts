import { Module } from "@nestjs/common";
import { TeamsModule } from "../teams/teams.module";
import { AuthModule } from "../auth/auth.module";
import { TournamentsController } from "./tournaments.controller";
import { TournamentsService } from "./tournaments.service";

@Module({
  imports: [TeamsModule, AuthModule],
  controllers: [TournamentsController],
  providers: [TournamentsService],
  exports: [TournamentsService],
})
export class TournamentsModule {}
