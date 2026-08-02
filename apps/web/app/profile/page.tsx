"use client";

import { useMe } from "@/hooks/use-me";
import { usePlayer } from "@/hooks/use-player";
import { ProfileCard } from "@/components/profile-card";

export default function OwnProfilePage() {
  const me = useMe();
  const profile = usePlayer(me.data?.id ?? "");

  if (me.isLoading || profile.isLoading) {
    return <div className="panel animate-pulse text-foreground/50">A carregar perfil...</div>;
  }
  if (!profile.data) {
    return <div className="panel text-danger">Não foi possível carregar o teu perfil.</div>;
  }

  return <ProfileCard profile={profile.data} isOwnProfile />;
}
