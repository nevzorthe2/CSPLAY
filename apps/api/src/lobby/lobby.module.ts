import { Module } from "@nestjs/common";
import { RealtimeModule } from "../realtime/realtime.module";
import { PenaltiesModule } from "../penalties/penalties.module";
import { AuthModule } from "../auth/auth.module";
import { LobbyController } from "./lobby.controller";
import { LobbyService } from "./lobby.service";
import { LobbyExpireQueue } from "./lobby-expire.queue";
import { LobbyExpireProcessor } from "./lobby-expire.processor";

@Module({
  imports: [RealtimeModule, PenaltiesModule, AuthModule],
  controllers: [LobbyController],
  providers: [LobbyService, LobbyExpireQueue, LobbyExpireProcessor],
  exports: [LobbyService],
})
export class LobbyModule {}
