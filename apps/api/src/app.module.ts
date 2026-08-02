import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ScheduleModule } from "@nestjs/schedule";
import { PrismaModule } from "./prisma/prisma.module";
import { RedisModule } from "./redis/redis.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { QueueModule } from "./queue/queue.module";
import { VetoModule } from "./veto/veto.module";
import { LobbyModule } from "./lobby/lobby.module";
import { PenaltiesModule } from "./penalties/penalties.module";
import { MatchesModule } from "./matches/matches.module";
import { TournamentsModule } from "./tournaments/tournaments.module";
import { TeamsModule } from "./teams/teams.module";
import { SocialModule } from "./social/social.module";
import { ReportsModule } from "./reports/reports.module";
import { NotificationsModule } from "./notifications/notifications.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    RedisModule,
    AuthModule,
    UsersModule,
    QueueModule,
    VetoModule,
    LobbyModule,
    PenaltiesModule,
    MatchesModule,
    TournamentsModule,
    TeamsModule,
    SocialModule,
    ReportsModule,
    NotificationsModule,
  ],
})
export class AppModule {}
