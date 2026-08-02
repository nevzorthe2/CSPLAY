import { MatchFormat, VetoActionType } from "@csplay/shared";

export interface VetoStep {
  team: 1 | 2;
  type: VetoActionType;
}

/**
 * Bo1: alternating bans until a single map remains (brief section 3, map-veto.jsx).
 * With a 7-map pool that's 6 bans, 3 per team.
 */
function buildBo1Sequence(startingTeam: 1 | 2): VetoStep[] {
  const other = startingTeam === 1 ? 2 : 1;
  const steps: VetoStep[] = [];
  for (let i = 0; i < 6; i++) {
    steps.push({ team: i % 2 === 0 ? startingTeam : other, type: VetoActionType.BAN });
  }
  return steps;
}

/**
 * Bo3: ban-ban-pick-pick-ban-ban -> decisive map (brief section 3, map-veto-bo3.jsx).
 * The 7th, untouched map becomes the decider automatically — no explicit action for it.
 */
function buildBo3Sequence(startingTeam: 1 | 2): VetoStep[] {
  const other = startingTeam === 1 ? 2 : 1;
  const pattern: VetoActionType[] = [
    VetoActionType.BAN,
    VetoActionType.BAN,
    VetoActionType.PICK,
    VetoActionType.PICK,
    VetoActionType.BAN,
    VetoActionType.BAN,
  ];
  return pattern.map((type, i) => ({ team: i % 2 === 0 ? startingTeam : other, type }));
}

export function buildVetoSequence(format: MatchFormat, startingTeam: 1 | 2 = 1): VetoStep[] {
  return format === MatchFormat.BO1 ? buildBo1Sequence(startingTeam) : buildBo3Sequence(startingTeam);
}
