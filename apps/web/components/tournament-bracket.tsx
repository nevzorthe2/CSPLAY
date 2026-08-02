"use client";

import { useTournament } from "@/hooks/use-tournament";

const ROUND_LABEL: Record<string, string> = {
  quarterfinal: "Quartos",
  semifinal: "Meias-finais",
  final: "Final",
};

export function TournamentBracket({ tournamentId }: { tournamentId: string }) {
  const { data, isLoading } = useTournament(tournamentId);

  if (isLoading) return <div className="panel animate-pulse text-foreground/50">A carregar torneio...</div>;
  if (!data) return <div className="panel text-danger">Torneio não encontrado.</div>;

  const rounds = [...new Set(data.bracketMatches.map((m) => m.round))];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{data.name}</h1>
        <p className="text-sm text-foreground/50">
          {data.region} · {new Date(data.startsAt).toLocaleString("pt-PT")}
        </p>
      </div>

      {data.rules && <p className="panel text-sm text-foreground/70">{data.rules}</p>}

      {rounds.length === 0 ? (
        <div className="panel text-center text-foreground/60">O bracket ainda não foi gerado.</div>
      ) : (
        <div className="flex gap-6 overflow-x-auto pb-2">
          {rounds.map((round) => (
            <div key={round} className="flex min-w-[180px] flex-col gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-foreground/50">
                {ROUND_LABEL[round] ?? round} · {data.formatByRound[round] ?? "BO1"}
              </h2>
              {data.bracketMatches
                .filter((m) => m.round === round)
                .sort((a, b) => a.slot - b.slot)
                .map((m) => (
                  <div key={m.id} className="panel-raised text-sm">
                    <div className={m.winnerTeamId === m.team1Id ? "font-semibold text-positive" : ""}>
                      {m.team1Id ?? "A definir"}
                    </div>
                    <div className="my-1 text-xs text-foreground/40">vs</div>
                    <div className={m.winnerTeamId === m.team2Id ? "font-semibold text-positive" : ""}>
                      {m.team2Id ?? "A definir"}
                    </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
