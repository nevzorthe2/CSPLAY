"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { ReportReason } from "@csplay/shared";
import { apiClient } from "@/lib/api-client";
import { usePlayer } from "@/hooks/use-player";

const REASON_LABEL: Record<ReportReason, string> = {
  [ReportReason.CHEATING]: "Suspeita de cheating",
  [ReportReason.TOXICITY]: "Comportamento tóxico",
  [ReportReason.GRIEFING]: "Griefing / sabotagem",
  [ReportReason.AFK]: "AFK / abandono",
  [ReportReason.SMURFING]: "Smurfing",
  [ReportReason.OTHER]: "Outro",
};

export default function ReportPlayerPage({
  params,
}: {
  params: Promise<{ matchId: string; playerId: string }>;
}) {
  const { matchId, playerId } = use(params);
  const router = useRouter();
  const player = usePlayer(playerId);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = useMutation({
    mutationFn: () =>
      apiClient.post("/reports", {
        reportedUserId: playerId,
        matchId,
        reason,
        details: details.trim() || undefined,
      }),
    onSuccess: () => setSubmitted(true),
  });

  if (submitted) {
    return (
      <div className="mx-auto max-w-md space-y-6 text-center">
        <div className="panel space-y-3 py-10">
          <p className="text-lg font-semibold text-positive">Denúncia enviada</p>
          <p className="text-sm text-foreground/60">
            A demo da partida foi anexada automaticamente. A denúncia será revista pela moderação.
          </p>
        </div>
        <button className="btn-secondary" onClick={() => router.back()}>
          Voltar
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-xl font-semibold">
        Reportar {player.data ? player.data.name : "jogador"}
      </h1>

      <div className="panel space-y-4">
        <div className="space-y-2">
          {Object.values(ReportReason).map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`w-full rounded-panel px-4 py-2.5 text-left text-sm transition-colors ${
                reason === r ? "bg-accent font-semibold text-background" : "bg-panel-raised hover:bg-white/5"
              }`}
            >
              {REASON_LABEL[r]}
            </button>
          ))}
        </div>

        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Detalhes (opcional)"
          rows={3}
          className="w-full rounded-panel border border-white/10 bg-panel-raised px-4 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        />

        <p className="text-xs text-foreground/40">
          A demo da partida é anexada automaticamente à denúncia.
        </p>

        {submit.isError && <p className="text-sm text-danger">Não foi possível enviar a denúncia.</p>}

        <button className="btn-primary w-full" disabled={!reason || submit.isPending} onClick={() => submit.mutate()}>
          Enviar denúncia
        </button>
      </div>
    </div>
  );
}
