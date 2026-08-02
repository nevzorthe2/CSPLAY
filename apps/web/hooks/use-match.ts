"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface MatchPlayer {
  userId: string;
  team: number;
  kills: number;
  deaths: number;
  assists: number;
  eloBefore: number;
  eloAfter: number | null;
  user: { id: string; name: string };
}

export interface MatchResult {
  id: string;
  format: "BO1" | "BO3";
  status: "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED";
  mapsPlayed: string[] | null;
  winningTeam: number | null;
  team1Score: number | null;
  team2Score: number | null;
  players: MatchPlayer[];
  demo: { url: string } | null;
}

export function useMatch(matchId: string) {
  return useQuery({
    queryKey: ["match", matchId],
    queryFn: () => apiClient.get<MatchResult>(`/matches/${matchId}`),
  });
}
