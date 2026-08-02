"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface TeamDetail {
  id: string;
  name: string;
  tag: string;
  elo: number;
  members: { userId: string; role: "OWNER" | "CAPTAIN" | "MEMBER"; user: { id: string; name: string; elo: number } }[];
  trophies: { id: string; tournamentName: string; awardedAt: string }[];
}

export function useTeam(id: string) {
  return useQuery({
    queryKey: ["team", id],
    queryFn: () => apiClient.get<TeamDetail>(`/teams/${id}`),
  });
}
