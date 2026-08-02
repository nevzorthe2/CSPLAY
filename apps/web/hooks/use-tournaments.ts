"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface TournamentSummary {
  id: string;
  name: string;
  region: string;
  status: "UPCOMING" | "REGISTRATION_OPEN" | "LIVE" | "COMPLETED";
  startsAt: string;
}

export function useTournaments() {
  return useQuery({
    queryKey: ["tournaments"],
    queryFn: () => apiClient.get<TournamentSummary[]>("/tournaments"),
  });
}
