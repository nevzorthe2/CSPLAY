"use client";

import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useSocketEvent } from "./use-socket-event";

export interface VetoStep {
  team: 1 | 2;
  type: "BAN" | "PICK";
}

export interface VetoAction extends VetoStep {
  map: string;
  isAutoPick: boolean;
}

export interface VetoState {
  id: string;
  matchId: string;
  format: "BO1" | "BO3";
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
  turnOrder: VetoStep[];
  currentStep: number;
  turnDeadlineAt: string | null;
  actions: VetoAction[];
  availableMaps: string[];
}

export function useVeto(matchId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["veto", matchId];

  const query = useQuery({
    queryKey,
    queryFn: () => apiClient.get<VetoState>(`/veto/by-match/${matchId}`),
    refetchInterval: 5000,
  });

  useSocketEvent<VetoState>("veto:updated", (state) => {
    if (state.matchId === matchId) queryClient.setQueryData(queryKey, state);
  });
  useSocketEvent<VetoState>("veto:completed", (state) => {
    if (state.matchId === matchId) queryClient.setQueryData(queryKey, state);
  });

  const submitAction = useMutation({
    mutationFn: (map: string) => {
      const vetoSessionId = query.data?.id;
      if (!vetoSessionId) throw new Error("Veto session not loaded yet");
      return apiClient.post("/veto/actions", { vetoSessionId, map });
    },
  });

  return { ...query, submitAction };
}
