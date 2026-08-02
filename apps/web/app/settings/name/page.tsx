"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { NAME_CHANGE } from "@csplay/shared";
import { apiClient, ApiError } from "@/lib/api-client";
import { useMe } from "@/hooks/use-me";

export default function NameChangePage() {
  const router = useRouter();
  const me = useMe();
  const [newName, setNewName] = useState("");

  const changeName = useMutation({
    mutationFn: () => apiClient.patch("/users/me/name", { newName }),
    onSuccess: () => router.push("/profile"),
  });

  const cooldownEndsAt =
    changeName.error instanceof ApiError
      ? (changeName.error.body as { message?: { cooldownEndsAt?: string } } | null)?.message?.cooldownEndsAt
      : undefined;

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-xl font-semibold">Mudar nome</h1>

      <div className="panel space-y-4">
        <p className="text-sm text-foreground/60">
          A mudança de nome é gratuita, limitada a uma vez a cada {NAME_CHANGE.COOLDOWN_DAYS} dias. Os nomes
          anteriores ficam visíveis no teu perfil.
        </p>

        <div>
          <label htmlFor="newName" className="mb-1 block text-xs font-medium text-foreground/50">
            Novo nome
          </label>
          <input
            id="newName"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={me.data?.name ?? ""}
            className="w-full rounded-panel border border-white/10 bg-panel-raised px-4 py-2.5 text-foreground outline-none focus:border-accent"
          />
        </div>

        {changeName.isError && (
          <p className="text-sm text-danger">
            {cooldownEndsAt
              ? `Em cooldown — podes mudar o nome a partir de ${new Date(cooldownEndsAt).toLocaleDateString("pt-PT")}.`
              : "Não foi possível mudar o nome. Verifica se está disponível e cumpre as regras."}
          </p>
        )}

        <button
          className="btn-primary w-full"
          disabled={newName.trim().length < 3 || changeName.isPending}
          onClick={() => changeName.mutate()}
        >
          Confirmar mudança
        </button>
      </div>
    </div>
  );
}
