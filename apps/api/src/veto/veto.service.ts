import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { MAP_POOL, MatchFormat, VetoActionType, VetoSessionStatus, type MapName } from "@csplay/shared";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeGateway } from "../realtime/realtime.gateway";
import { LobbyService } from "../lobby/lobby.service";
import { buildVetoSequence } from "./veto-sequence.util";
import { VetoAutoPickQueue } from "./veto-auto-pick.queue";

@Injectable()
export class VetoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
    private readonly autoPickQueue: VetoAutoPickQueue,
    private readonly lobbyService: LobbyService,
  ) {}

  async createSession(matchId: string, format: MatchFormat) {
    const startingTeam = Math.random() < 0.5 ? 1 : 2;
    const sequence = buildVetoSequence(format, startingTeam);

    const session = await this.prisma.vetoSession.create({
      data: {
        matchId,
        format,
        status: VetoSessionStatus.IN_PROGRESS,
        turnOrder: sequence as unknown as object,
        currentStep: 0,
        turnDeadlineAt: new Date(Date.now() + 15_000),
      },
    });

    await this.autoPickQueue.scheduleForStep(session.id, 0);
    await this.notifyState(session.id);
    return session;
  }

  private async usedMaps(vetoSessionId: string): Promise<string[]> {
    const actions = await this.prisma.vetoAction.findMany({ where: { vetoSessionId } });
    return actions.map((a) => a.map);
  }

  private availableMaps(used: string[]): MapName[] {
    return MAP_POOL.filter((m) => !used.includes(m));
  }

  async getByMatchId(matchId: string) {
    const session = await this.prisma.vetoSession.findUnique({ where: { matchId } });
    if (!session) throw new NotFoundException("Veto session not found for this match");
    return this.getState(session.id);
  }

  async getState(vetoSessionId: string) {
    const session = await this.prisma.vetoSession.findUnique({
      where: { id: vetoSessionId },
      include: { actions: { orderBy: { step: "asc" } } },
    });
    if (!session) throw new NotFoundException("Veto session not found");
    return {
      ...session,
      availableMaps: this.availableMaps(session.actions.map((a) => a.map)),
    };
  }

  async submitAction(vetoSessionId: string, userId: string, map: string) {
    return this.applyStep(vetoSessionId, map, userId, false);
  }

  /** Invoked by the BullMQ processor when a turn's deadline elapses untouched. */
  async autoPick(vetoSessionId: string, expectedStep: number) {
    const session = await this.prisma.vetoSession.findUnique({ where: { id: vetoSessionId } });
    if (!session || session.status !== VetoSessionStatus.IN_PROGRESS) return;
    if (session.currentStep !== expectedStep) return; // a manual action already advanced the session

    const used = await this.usedMaps(vetoSessionId);
    const available = this.availableMaps(used);
    const randomMap = available[Math.floor(Math.random() * available.length)];
    await this.applyStep(vetoSessionId, randomMap, null, true);
  }

  private async assertTurn(vetoSessionId: string, userId: string) {
    const session = await this.prisma.vetoSession.findUnique({ where: { id: vetoSessionId } });
    if (!session) throw new NotFoundException("Veto session not found");
    if (session.status !== VetoSessionStatus.IN_PROGRESS) {
      throw new BadRequestException("Veto session is not in progress");
    }

    const match = await this.prisma.match.findUniqueOrThrow({
      where: { id: session.matchId },
      include: { players: true },
    });
    const player = match.players.find((p) => p.userId === userId);
    if (!player) throw new BadRequestException("You are not a participant in this match");

    const sequence = session.turnOrder as unknown as { team: 1 | 2; type: VetoActionType }[];
    const step = sequence[session.currentStep];
    if (!step) throw new BadRequestException("Veto sequence already complete");
    if (step.team !== player.team) throw new BadRequestException("It is not your team's turn");

    return { session, step };
  }

  private async applyStep(vetoSessionId: string, map: string, userId: string | null, isAutoPick: boolean) {
    const session = await this.prisma.vetoSession.findUniqueOrThrow({ where: { id: vetoSessionId } });
    const sequence = session.turnOrder as unknown as { team: 1 | 2; type: VetoActionType }[];
    const step = sequence[session.currentStep];
    if (!step) throw new BadRequestException("Veto sequence already complete");

    if (!isAutoPick && userId) {
      await this.assertTurn(vetoSessionId, userId);
    }

    const used = await this.usedMaps(vetoSessionId);
    if (used.includes(map)) throw new BadRequestException("Map already used in this veto");

    await this.prisma.vetoAction.create({
      data: {
        vetoSessionId,
        step: session.currentStep,
        team: step.team,
        type: step.type,
        map,
        isAutoPick,
        actedByUserId: userId,
      },
    });

    const nextStep = session.currentStep + 1;
    const isLastStep = nextStep >= sequence.length;

    if (isLastStep) {
      await this.finalize(vetoSessionId);
    } else {
      await this.prisma.vetoSession.update({
        where: { id: vetoSessionId },
        data: { currentStep: nextStep, turnDeadlineAt: new Date(Date.now() + 15_000) },
      });
      await this.autoPickQueue.scheduleForStep(vetoSessionId, nextStep);
      await this.notifyState(vetoSessionId);
    }
  }

  private async finalize(vetoSessionId: string) {
    const session = await this.prisma.vetoSession.findUniqueOrThrow({ where: { id: vetoSessionId } });
    const used = await this.usedMaps(vetoSessionId);
    const remaining = this.availableMaps(used);

    const actions = await this.prisma.vetoAction.findMany({
      where: { vetoSessionId },
      orderBy: { step: "asc" },
    });
    const picks = actions.filter((a) => a.type === VetoActionType.PICK).map((a) => a.map);

    // Bo1: the single map left after all bans. Bo3: explicit picks + the untouched decider map.
    const finalMaps = session.format === MatchFormat.BO1 ? remaining : [...picks, ...remaining];

    await this.autoPickQueue.cancel(vetoSessionId);
    await this.prisma.vetoSession.update({
      where: { id: vetoSessionId },
      data: { status: VetoSessionStatus.COMPLETED, completedAt: new Date() },
    });
    await this.prisma.match.update({
      where: { id: session.matchId },
      data: { mapsPlayed: finalMaps },
    });
    await this.notifyState(vetoSessionId, true);
    await this.lobbyService.createSession(session.matchId);
  }

  private async notifyState(vetoSessionId: string, completed = false) {
    const state = await this.getState(vetoSessionId);
    const match = await this.prisma.match.findUniqueOrThrow({
      where: { id: state.matchId },
      include: { players: true },
    });
    const userIds = match.players.map((p) => p.userId);
    this.realtime.emitToUsers(userIds, completed ? "veto:completed" : "veto:updated", state);
  }
}
