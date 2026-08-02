"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useSocketEvent } from "./use-socket-event";

export interface LobbyJoinState {
  userId: string;
  status: "PENDING" | "CONFIRMED" | "MISSED";
  user: { id: string; name: string };
}

export interface LobbyState {
  id: string;
  matchId: string;
  status: "AWAITING_JOINS" | "READY" | "CANCELLED";
  joinWindowEndsAt: string;
  serverAddress: string | null;
  joins: LobbyJoinState[];
}

export function useLobby(lobbySessionId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["lobby", lobbySessionId];

  const query = useQuery({
    queryKey,
    queryFn: () => apiClient.get<LobbyState>(`/lobby/${lobbySessionId}`),
    refetchInterval: 5000,
  });

  const onUpdate = (state: LobbyState) => {
    if (state.id === lobbySessionId) queryClient.setQueryData(queryKey, state);
  };
  useSocketEvent<LobbyState>("lobby:ready", onUpdate);
  useSocketEvent<LobbyState>("lobby:updated", onUpdate);
  useSocketEvent<LobbyState>("lobby:all_confirmed", onUpdate);
  useSocketEvent<LobbyState>("lobby:cancelled", onUpdate);

  return query;
}
