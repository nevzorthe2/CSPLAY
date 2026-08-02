"use client";

import { use, useState } from "react";
import { usePlayer } from "@/hooks/use-player";
import { useSendFriendRequest } from "@/hooks/use-social";
import { ProfileCard } from "@/components/profile-card";

export default function PlayerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const profile = usePlayer(id);
  const sendFriendRequest = useSendFriendRequest();
  const [sent, setSent] = useState(false);

  if (profile.isLoading) {
    return <div className="panel animate-pulse text-foreground/50">A carregar perfil...</div>;
  }
  if (!profile.data) {
    return <div className="panel text-danger">Jogador não encontrado.</div>;
  }

  return (
    <ProfileCard
      profile={profile.data}
      isOwnProfile={false}
      actions={
        <button
          className="btn-secondary"
          disabled={sent || sendFriendRequest.isPending}
          onClick={() => sendFriendRequest.mutate(id, { onSuccess: () => setSent(true) })}
        >
          {sent ? "Pedido enviado" : "Adicionar amigo"}
        </button>
      }
    />
  );
}
