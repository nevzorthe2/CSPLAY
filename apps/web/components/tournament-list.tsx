"use client";

import Link from "next/link";
import { useTournaments } from "@/hooks/use-tournaments";

const STATUS_LABEL: Record<string, string> = {
  LIVE: "Ao vivo",
  REGISTRATION_OPEN: "Inscrições abertas",
  UPCOMING: "Em breve",
  COMPLETED: "Terminado",
};

export function TournamentList() {
  const { data, isLoading } = useTournaments();

  if (isLoading) {
    return <div className="panel animate-pulse text-sm text-foreground/50">A carregar torneios...</div>;
  }

  if (!data || data.length === 0) {
    return (
      <div className="panel text-sm text-foreground/60">
        Sem torneios agendados de momento.
      </div>
    );
  }

  return (
    <div className="panel space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground/50">Torneios</h2>
      <ul className="space-y-2">
        {data.slice(0, 5).map((t) => (
          <li key={t.id}>
            <Link
              href={`/tournaments/${t.id}`}
              className="flex items-center justify-between rounded-panel bg-panel-raised px-4 py-3 transition-colors hover:bg-white/5"
            >
              <span className="font-medium">{t.name}</span>
              <span
                className={
                  t.status === "LIVE"
                    ? "text-xs font-semibold text-live"
                    : "text-xs text-foreground/50"
                }
              >
                {STATUS_LABEL[t.status]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
