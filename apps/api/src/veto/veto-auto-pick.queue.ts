import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { Queue } from "bullmq";
import { VETO_TURN_SECONDS } from "@csplay/shared";

export const VETO_AUTO_PICK_QUEUE = "veto-auto-pick";

export interface VetoAutoPickJobData {
  vetoSessionId: string;
  expectedStep: number;
}

@Injectable()
export class VetoAutoPickQueue implements OnModuleDestroy {
  readonly queue = new Queue<VetoAutoPickJobData>(VETO_AUTO_PICK_QUEUE, {
    connection: { url: process.env.REDIS_URL ?? "redis://localhost:6379" } as any,
  });

  async scheduleForStep(vetoSessionId: string, expectedStep: number) {
    // Only one pending timeout per session — replace whatever was scheduled for the previous step.
    await this.cancel(vetoSessionId);
    await this.queue.add(
      "auto-pick",
      { vetoSessionId, expectedStep },
      { jobId: vetoSessionId, delay: VETO_TURN_SECONDS * 1000 },
    );
  }

  async cancel(vetoSessionId: string) {
    const job = await this.queue.getJob(vetoSessionId);
    if (job) await job.remove();
  }

  async onModuleDestroy() {
    await this.queue.close();
  }
}
