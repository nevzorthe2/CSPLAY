"use client";

import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useFriends, useRespondFriendRequest } from "@/hooks/use-social";
import { useMe } from "@/hooks/use-me";

export default function FriendsPage() {
  const me = useMe();
  const friends = useFriends();
  const respond = useRespondFriendRequest();
  const queryClient = useQueryClient();

  if (friends.isLoading || me.isLoading) {
    return <div className="panel animate-pulse text-foreground/50">A carregar amigos...</div>;
  }

  const myId = me.data?.id;
  const accepted = friends.data?.filter((f) => f.status === "ACCEPTED") ?? [];
  const pendingForMe = friends.data?.filter((f) => f.status === "PENDING" && f.addressee.id === myId) ?? [];

  const onRespond = (friendshipId: string, accept: boolean) =>
    respond.mutate(
      { friendshipId, accept },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["friends"] }) },
    );

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Amigos</h1>

      {pendingForMe.length > 0 && (
        <div className="panel space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-foreground/50">Pedidos pendentes</h2>
          {pendingForMe.map((f) => (
            <div key={f.id} className="flex items-center justify-between text-sm">
              <span>{f.requester.name}</span>
              <div className="flex gap-2">
                <button className="btn-primary px-4 py-1.5 text-sm" onClick={() => onRespond(f.id, true)}>
                  Aceitar
                </button>
                <button className="btn-secondary px-4 py-1.5 text-sm" onClick={() => onRespond(f.id, false)}>
                  Recusar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {accepted.length === 0 ? (
        <div className="panel space-y-3 text-center text-foreground/60">
          <p>Ainda não tens amigos adicionados.</p>
          <p className="text-sm">Visita o perfil de um jogador depois de uma partida para o adicionar.</p>
        </div>
      ) : (
        <div className="panel space-y-2">
          {accepted.map((f) => {
            const other = f.requester.id === myId ? f.addressee : f.requester;
            return (
              <Link
                key={f.id}
                href={`/players/${other.id}`}
                className="flex items-center justify-between rounded-panel px-3 py-2 text-sm transition-colors hover:bg-panel-raised"
              >
                <span>{other.name}</span>
                <span className="text-foreground/50">{other.elo} Elo</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
