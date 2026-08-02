import { Module } from "@nestjs/common";
import { RealtimeModule } from "../realtime/realtime.module";
import { PenaltiesModule } from "../penalties/penalties.module";
import { VetoModule } from "../veto/veto.module";
import { AuthModule } from "../auth/auth.module";
import { QueueController } from "./queue.controller";
import { QueueService } from "./queue.service";
import { MatchmakingService } from "./matchmaking.service";

@Module({
  imports: [RealtimeModule, PenaltiesModule, VetoModule, AuthModule],
  controllers: [QueueController],
  providers: [QueueService, MatchmakingService],
  exports: [QueueService],
})
export class QueueModule {}
