"use client";

import Link from "next/link";
import { useTournaments } from "@/hooks/use-tournaments";

const STATUS_LABEL: Record<string, string> = {
  LIVE: "Ao vivo",
  REGISTRATION_OPEN: "Inscrições abertas",
  UPCOMING: "Em breve",
  COMPLETED: "Terminado",
};

export default function TournamentsPage() {
  const { data, isLoading } = useTournaments();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Torneios</h1>

      {isLoading && <div className="panel animate-pulse text-foreground/50">A carregar...</div>}

      {!isLoading && (!data || data.length === 0) && (
        <div className="panel text-center text-foreground/60">
          <p>Sem torneios agendados de momento.</p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {data?.map((t) => (
          <Link
            key={t.id}
            href={`/tournaments/${t.id}`}
            className="panel flex flex-col gap-2 transition-colors hover:bg-panel-raised"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold">{t.name}</span>
              <span className={t.status === "LIVE" ? "text-xs font-semibold text-live" : "text-xs text-foreground/50"}>
                {STATUS_LABEL[t.status]}
              </span>
            </div>
            <span className="text-sm text-foreground/50">
              {t.region} · {new Date(t.startsAt).toLocaleString("pt-PT")}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
