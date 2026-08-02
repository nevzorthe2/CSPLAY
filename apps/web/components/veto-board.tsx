"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useVeto } from "@/hooks/use-veto";
import { useMatch } from "@/hooks/use-match";
import { useMe } from "@/hooks/use-me";
import { apiClient } from "@/lib/api-client";
import { VetoCountdown } from "./veto-countdown";

function mapLabel(map: string) {
  return map.replace(/^de_/, "").replace(/^\w/, (c) => c.toUpperCase());
}

const ACTION_LABEL: Record<string, string> = { BAN: "Banido", PICK: "Escolhido" };

export function VetoBoard({ matchId }: { matchId: string }) {
  const router = useRouter();
  const veto = useVeto(matchId);
  const match = useMatch(matchId);
  const me = useMe();

  useEffect(() => {
    if (veto.data?.status !== "COMPLETED") return;
    apiClient
      .get<{ id: string }>(`/lobby/by-match/${matchId}`)
      .then((session) => router.push(`/lobby/${session.id}`))
      .catch(() => undefined);
  }, [veto.data?.status, matchId, router]);

  if (veto.isLoading || match.isLoading) {
    return <div className="panel animate-pulse text-center text-foreground/50">A preparar o veto de mapas...</div>;
  }
  if (!veto.data || !match.data) {
    return <div className="panel text-center text-danger">Não foi possível carregar o veto.</div>;
  }

  const state = veto.data;
  const myTeam = match.data.players.find((p) => p.userId === me.data?.id)?.team;
  const currentTurn = state.turnOrder[state.currentStep];
  const isMyTurn = state.status === "IN_PROGRESS" && currentTurn?.team === myTeam;

  return (
    <div className="mx-auto max-w-2xl space-y-6 text-center">
      <div>
        <h1 className="text-xl font-semibold">
          Veto de mapas — {state.format === "BO1" ? "Melhor de 1" : "Melhor de 3"}
        </h1>
        {state.status === "IN_PROGRESS" && currentTurn && (
          <p className="mt-1 text-sm text-foreground/60">
            {isMyTurn ? (
              <span className="font-semibold text-accent">É a tua vez de {currentTurn.type === "BAN" ? "banir" : "escolher"}</span>
            ) : (
              `À espera da equipa adversária (${currentTurn.type === "BAN" ? "banir" : "escolher"})`
            )}
          </p>
        )}
        {state.status === "COMPLETED" && <p className="mt-1 text-sm text-positive">Veto concluído — a preparar o lobby...</p>}
      </div>

      <div className="flex justify-center">
        <VetoCountdown deadline={state.status === "IN_PROGRESS" ? state.turnDeadlineAt : null} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {state.availableMaps.map((map) => (
          <button
            key={map}
            disabled={!isMyTurn || veto.submitAction.isPending}
            onClick={() => veto.submitAction.mutate(map)}
            className={`panel flex h-24 items-center justify-center text-lg font-medium transition-transform ${
              isMyTurn ? "cursor-pointer hover:scale-[1.02] hover:bg-panel-raised" : "cursor-default opacity-60"
            }`}
          >
            {mapLabel(map)}
          </button>
        ))}
      </div>

      {state.actions.length > 0 && (
        <div className="panel text-left">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/50">Histórico</h2>
          <ul className="space-y-1 text-sm">
            {state.actions.map((action, i) => (
              <li key={i} className="flex justify-between text-foreground/70">
                <span>
                  Equipa {action.team} — {ACTION_LABEL[action.type]} {mapLabel(action.map)}
                </span>
                {action.isAutoPick && <span className="text-xs text-danger">auto (tempo esgotado)</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
