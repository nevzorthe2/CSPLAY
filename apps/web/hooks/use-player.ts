"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface PlayerProfile {
  id: string;
  name: string;
  elo: number;
  level: number;
  region: string;
  vacBanned: boolean;
  presenceBadge: number | null;
  tournamentMedals: { id: string; tier: string }[];
  teamMemberships: { team: { id: string; name: string; tag: string } }[];
  nameHistory: { oldName: string; changedAt: string }[];
}

export function usePlayer(id: string) {
  return useQuery({
    queryKey: ["player", id],
    queryFn: () => apiClient.get<PlayerProfile>(`/users/${id}`),
  });
}
