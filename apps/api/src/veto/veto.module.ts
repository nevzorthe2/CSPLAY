import { Module } from "@nestjs/common";
import { RealtimeModule } from "../realtime/realtime.module";
import { LobbyModule } from "../lobby/lobby.module";
import { AuthModule } from "../auth/auth.module";
import { VetoController } from "./veto.controller";
import { VetoService } from "./veto.service";
import { VetoAutoPickQueue } from "./veto-auto-pick.queue";
import { VetoAutoPickProcessor } from "./veto-auto-pick.processor";

@Module({
  imports: [RealtimeModule, LobbyModule, AuthModule],
  controllers: [VetoController],
  providers: [VetoService, VetoAutoPickQueue, VetoAutoPickProcessor],
  exports: [VetoService],
})
export class VetoModule {}
