"use client";

import { use } from "react";
import Link from "next/link";
import { useTeam } from "@/hooks/use-team";

const ROLE_LABEL: Record<string, string> = { OWNER: "Dono", CAPTAIN: "Capitão", MEMBER: "Membro" };

export default function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const team = useTeam(id);

  if (team.isLoading) return <div className="panel animate-pulse text-foreground/50">A carregar equipa...</div>;
  if (!team.data) return <div className="panel text-danger">Equipa não encontrada.</div>;

  const data = team.data;

  return (
    <div className="space-y-6">
      <div className="panel">
        <h1 className="text-2xl font-bold">
          [{data.tag}] {data.name}
        </h1>
        <p className="text-sm text-foreground/50">{data.elo} Elo de equipa</p>
      </div>

      <div className="panel">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/50">Plantel</h2>
        <ul className="space-y-2">
          {data.members.map((m) => (
            <li key={m.userId} className="flex items-center justify-between text-sm">
              <Link href={`/players/${m.userId}`} className="hover:text-accent">
                {m.user.name}
              </Link>
              <span className="text-foreground/50">{ROLE_LABEL[m.role]}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/50">Troféus</h2>
        {data.trophies.length === 0 ? (
          <p className="text-sm text-foreground/50">Ainda sem troféus.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {data.trophies.map((t) => (
              <li key={t.id} className="text-medal-gold">
                🏆 {t.tournamentName} · {new Date(t.awardedAt).toLocaleDateString("pt-PT")}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
