"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface Friendship {
  id: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "BLOCKED";
  requester: { id: string; name: string; elo: number };
  addressee: { id: string; name: string; elo: number };
}

export function useFriends() {
  return useQuery({
    queryKey: ["friends"],
    queryFn: () => apiClient.get<Friendship[]>("/friends"),
  });
}

export function useSendFriendRequest() {
  return useMutation({
    mutationFn: (targetUserId: string) => apiClient.post("/friends/requests", { targetUserId }),
  });
}

export function useRespondFriendRequest() {
  return useMutation({
    mutationFn: ({ friendshipId, accept }: { friendshipId: string; accept: boolean }) =>
      apiClient.post("/friends/requests/respond", { friendshipId, accept }),
  });
}
