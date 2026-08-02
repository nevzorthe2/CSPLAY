"use client";

import { useMatch } from "@/hooks/use-match";
import { useMe } from "@/hooks/use-me";

function mapLabel(map: string) {
  return map.replace(/^de_/, "").replace(/^\w/, (c) => c.toUpperCase());
}

export function PostMatchBoard({ matchId }: { matchId: string }) {
  const match = useMatch(matchId);
  const me = useMe();

  if (match.isLoading) {
    return <div className="panel animate-pulse text-center text-foreground/50">A carregar resultado...</div>;
  }
  if (!match.data || match.data.status !== "COMPLETED") {
    return <div className="panel text-center text-foreground/60">A partida ainda não terminou.</div>;
  }

  const result = match.data;
  const myPlayer = result.players.find((p) => p.userId === me.data?.id);
  const won = myPlayer && result.winningTeam === myPlayer.team;

  const team1 = result.players.filter((p) => p.team === 1);
  const team2 = result.players.filter((p) => p.team === 2);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <h1 className={`text-2xl font-bold ${won ? "text-positive" : "text-danger"}`}>
          {won ? "Vitória" : "Derrota"}
        </h1>
        <p className="mt-1 text-foreground/60">
          {result.team1Score} — {result.team2Score}
          {result.mapsPlayed && result.mapsPlayed.length > 0 && (
            <span> · {result.mapsPlayed.map(mapLabel).join(", ")}</span>
          )}
        </p>
      </div>

      {[team1, team2].map((team, i) => (
        <div key={i} className="panel">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground/50">
            Equipa {i + 1} {result.winningTeam === i + 1 && <span className="text-positive">— vencedora</span>}
          </h2>
          <table className="w-full text-left text-sm">
            <thead className="text-foreground/40">
              <tr>
                <th className="pb-2 font-normal">Jogador</th>
                <th className="pb-2 text-right font-normal">K</th>
                <th className="pb-2 text-right font-normal">D</th>
                <th className="pb-2 text-right font-normal">A</th>
                <th className="pb-2 text-right font-normal">Elo</th>
              </tr>
            </thead>
            <tbody>
              {team.map((p) => {
                const delta = p.eloAfter !== null ? p.eloAfter - p.eloBefore : null;
                return (
                  <tr key={p.userId} className={p.userId === me.data?.id ? "font-semibold" : ""}>
                    <td className="py-1">{p.user.name}</td>
                    <td className="py-1 text-right">{p.kills}</td>
                    <td className="py-1 text-right">{p.deaths}</td>
                    <td className="py-1 text-right">{p.assists}</td>
                    <td className={`py-1 text-right ${delta !== null && delta >= 0 ? "text-positive" : "text-danger"}`}>
                      {delta !== null ? (delta >= 0 ? `+${delta}` : delta) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}

      {result.demo?.url && (
        <a href={result.demo.url} className="btn-secondary mx-auto w-fit">
          Descarregar demo
        </a>
      )}
    </div>
  );
}
