"use client";

import { useRouter } from "next/navigation";
import { useLobby } from "@/hooks/use-lobby";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { LobbyCountdown } from "./lobby-countdown";

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  PENDING: { label: "A aguardar", className: "text-foreground/50" },
  CONFIRMED: { label: "Entrou", className: "text-positive" },
  MISSED: { label: "Faltou", className: "text-danger" },
};

export function LobbyBoard({ lobbySessionId }: { lobbySessionId: string }) {
  const router = useRouter();
  const lobby = useLobby(lobbySessionId);

  useSocketEvent<{ id: string }>("match:completed", () => {
    if (lobby.data?.matchId) router.push(`/postmatch/${lobby.data.matchId}`);
  });

  if (lobby.isLoading) {
    return <div className="panel animate-pulse text-center text-foreground/50">A preparar o lobby...</div>;
  }
  if (!lobby.data) {
    return <div className="panel text-center text-danger">Não foi possível carregar o lobby.</div>;
  }

  const state = lobby.data;

  return (
    <div className="mx-auto max-w-lg space-y-6 text-center">
      <h1 className="text-xl font-semibold">Lobby</h1>

      {state.status === "AWAITING_JOINS" && (
        <>
          <p className="text-sm text-foreground/60">Liga-te ao servidor antes que a janela feche.</p>
          <LobbyCountdown endsAt={state.joinWindowEndsAt} />
          {state.serverAddress && (
            <div className="panel-raised font-mono text-sm">connect {state.serverAddress}</div>
          )}
        </>
      )}

      {state.status === "READY" && (
        <p className="panel text-positive">Todos entraram — boa sorte!</p>
      )}

      {state.status === "CANCELLED" && (
        <p className="panel text-danger">
          Partida cancelada — nem todos entraram a tempo. Quem faltou recebe uma penalização de fila.
        </p>
      )}

      <div className="panel space-y-2 text-left">
        {state.joins.map((join) => {
          const status = STATUS_LABEL[join.status];
          return (
            <div key={join.userId} className="flex items-center justify-between">
              <span>{join.user.name}</span>
              <span className={`text-sm font-medium ${status.className}`}>{status.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
