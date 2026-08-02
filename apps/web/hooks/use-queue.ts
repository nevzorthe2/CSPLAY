"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { QueueMode } from "@csplay/shared";
import { apiClient } from "@/lib/api-client";
import { useSocketEvent } from "./use-socket-event";

interface QueueTicket {
  id: string;
}

export function useQueue() {
  const router = useRouter();

  const join = useMutation({
    mutationFn: (params: { mode: QueueMode; region: string; groupId?: string }) =>
      apiClient.post<QueueTicket>("/queue", params),
  });

  const leave = useMutation({
    mutationFn: (ticketId: string) => apiClient.delete(`/queue/${ticketId}`),
  });

  useSocketEvent<{ matchId: string }>("queue:match_found", (payload) => {
    router.push(`/veto/${payload.matchId}`);
  });

  return { join, leave };
}
