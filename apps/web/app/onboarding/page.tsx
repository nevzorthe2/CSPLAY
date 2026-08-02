"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { CALIBRATION } from "@csplay/shared";
import { useMe } from "@/hooks/use-me";
import { apiClient } from "@/lib/api-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export default function OnboardingPage() {
  const router = useRouter();
  const me = useMe();

  const skipCalibration = useMutation({
    mutationFn: () => apiClient.patch("/users/me/calibration/skip"),
    onSuccess: () => router.push("/play"),
  });

  // Not yet authenticated — hero action is the Steam login.
  if (me.isError || (!me.isLoading && !me.data)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-24 text-center">
        <h1 className="text-2xl font-bold">
          Bem-vindo ao CS<span className="text-accent">PLAY</span>
        </h1>
        <p className="text-sm text-foreground/60">
          Matchmaking competitivo para CS2. Entra com a tua conta Steam para começar.
        </p>
        <a href={`${API_URL}/auth/steam`} className="btn-primary w-full">
          Entrar com Steam
        </a>
      </div>
    );
  }

  if (me.isLoading) {
    return <div className="panel animate-pulse text-center text-foreground/50">A carregar...</div>;
  }

  // Authenticated — hero action is calibration.
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-24 text-center">
      <h1 className="text-2xl font-bold">Calibração</h1>
      <p className="text-sm text-foreground/60">
        Joga {CALIBRATION.MATCHES_REQUIRED} partidas de calibração para afinar o teu Elo inicial. Podes saltar
        este passo e começar já com o Elo padrão.
      </p>
      <button onClick={() => router.push("/play")} className="btn-primary w-full">
        Começar calibração
      </button>
      <button
        onClick={() => skipCalibration.mutate()}
        disabled={skipCalibration.isPending}
        className="text-sm text-foreground/50 underline-offset-4 hover:text-foreground hover:underline"
      >
        Saltar calibração
      </button>
    </div>
  );
}
