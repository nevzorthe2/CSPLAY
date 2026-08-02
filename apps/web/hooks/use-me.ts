"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface MeProfile {
  id: string;
  name: string;
  elo: number;
  level: number;
  region: string;
  presenceBadge: number | null;
  tournamentMedals: { id: string; tier: string }[];
}

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => apiClient.get<MeProfile>("/users/me"),
    retry: false,
  });
}
