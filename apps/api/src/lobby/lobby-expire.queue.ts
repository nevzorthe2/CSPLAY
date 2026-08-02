import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { Queue } from "bullmq";
import { LOBBY_JOIN_WINDOW_SECONDS } from "@csplay/shared";

export const LOBBY_EXPIRE_QUEUE = "lobby-expire";

export interface LobbyExpireJobData {
  lobbySessionId: string;
}

@Injectable()
export class LobbyExpireQueue implements OnModuleDestroy {
  readonly queue = new Queue<LobbyExpireJobData>(LOBBY_EXPIRE_QUEUE, {
    connection: { url: process.env.REDIS_URL ?? "redis://localhost:6379" } as any,
  });

  async schedule(lobbySessionId: string) {
    await this.queue.add(
      "expire",
      { lobbySessionId },
      { jobId: lobbySessionId, delay: LOBBY_JOIN_WINDOW_SECONDS * 1000 },
    );
  }

  async cancel(lobbySessionId: string) {
    const job = await this.queue.getJob(lobbySessionId);
    if (job) await job.remove();
  }

  async onModuleDestroy() {
    await this.queue.close();
  }
}
