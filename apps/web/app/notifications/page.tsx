"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useSocketEvent } from "@/hooks/use-socket-event";

interface Notification {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

const TYPE_LABEL: Record<string, string> = {
  QUEUE_MATCH_FOUND: "Partida encontrada",
  VETO_YOUR_TURN: "É a tua vez no veto",
  LOBBY_READY: "O lobby está pronto",
  LOBBY_PENALTY_APPLIED: "Penalização de fila aplicada",
  MATCH_RESULT: "Resultado de partida",
  FRIEND_REQUEST_RECEIVED: "Novo pedido de amizade",
  FRIEND_REQUEST_ACCEPTED: "Pedido de amizade aceite",
  TOURNAMENT_STARTING: "Torneio a começar",
  TEAM_INVITE: "Convite de equipa",
};

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const notifications = useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiClient.get<Notification[]>("/notifications"),
  });

  useSocketEvent("notification:new", () => {
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  });

  const markRead = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  if (notifications.isLoading) {
    return <div className="panel animate-pulse text-foreground/50">A carregar notificações...</div>;
  }

  const items = notifications.data ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Notificações</h1>

      {items.length === 0 ? (
        <div className="panel text-center text-foreground/60">Sem notificações por agora.</div>
      ) : (
        <div className="panel space-y-1">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.readAt && markRead.mutate(n.id)}
              className={`flex w-full items-center justify-between rounded-panel px-3 py-2 text-left text-sm transition-colors hover:bg-panel-raised ${
                n.readAt ? "text-foreground/40" : "text-foreground"
              }`}
            >
              <span>{TYPE_LABEL[n.type] ?? n.type}</span>
              <span className="text-xs text-foreground/40">
                {new Date(n.createdAt).toLocaleString("pt-PT")}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
