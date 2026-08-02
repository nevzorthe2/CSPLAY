import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Worker } from "bullmq";
import { VETO_AUTO_PICK_QUEUE, type VetoAutoPickJobData } from "./veto-auto-pick.queue";
import { VetoService } from "./veto.service";

@Injectable()
export class VetoAutoPickProcessor implements OnModuleInit, OnModuleDestroy {
  private worker?: Worker<VetoAutoPickJobData>;

  constructor(private readonly vetoService: VetoService) {}

  onModuleInit() {
    this.worker = new Worker<VetoAutoPickJobData>(
      VETO_AUTO_PICK_QUEUE,
      async (job) => {
        await this.vetoService.autoPick(job.data.vetoSessionId, job.data.expectedStep);
      },
      { connection: { url: process.env.REDIS_URL ?? "redis://localhost:6379" } as any },
    );
  }

  async onModuleDestroy() {
    await this.worker?.close();
  }
}
