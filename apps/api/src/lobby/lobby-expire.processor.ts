import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Worker } from "bullmq";
import { LOBBY_EXPIRE_QUEUE, type LobbyExpireJobData } from "./lobby-expire.queue";
import { LobbyService } from "./lobby.service";

@Injectable()
export class LobbyExpireProcessor implements OnModuleInit, OnModuleDestroy {
  private worker?: Worker<LobbyExpireJobData>;

  constructor(private readonly lobbyService: LobbyService) {}

  onModuleInit() {
    this.worker = new Worker<LobbyExpireJobData>(
      LOBBY_EXPIRE_QUEUE,
      async (job) => {
        await this.lobbyService.expireWindow(job.data.lobbySessionId);
      },
      { connection: { url: process.env.REDIS_URL ?? "redis://localhost:6379" } as any },
    );
  }

  async onModuleDestroy() {
    await this.worker?.close();
  }
}
