"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface BracketMatch {
  id: string;
  round: string;
  slot: number;
  status: "PENDING" | "LIVE" | "COMPLETED";
  team1Id: string | null;
  team2Id: string | null;
  winnerTeamId: string | null;
}

export interface TournamentDetail {
  id: string;
  name: string;
  region: string;
  status: string;
  startsAt: string;
  rules: string | null;
  formatByRound: Record<string, "BO1" | "BO3">;
  bracketMatches: BracketMatch[];
}

export function useTournament(id: string) {
  return useQuery({
    queryKey: ["tournament", id],
    queryFn: () => apiClient.get<TournamentDetail>(`/tournaments/${id}`),
  });
}
