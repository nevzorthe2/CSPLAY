import Link from "next/link";
import type { PlayerProfile } from "@/hooks/use-player";

const MEDAL_COLOR: Record<string, string> = {
  GOLD: "text-medal-gold",
  SILVER: "text-medal-silver",
  BRONZE: "text-medal-bronze",
};

export function ProfileCard({
  profile,
  isOwnProfile,
  actions,
}: {
  profile: PlayerProfile;
  isOwnProfile: boolean;
  actions?: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="panel flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{profile.name}</h1>
          <p className="text-sm text-foreground/50">
            Nível {profile.level} · {profile.region} · {profile.elo} Elo
          </p>
          {profile.presenceBadge !== null && (
            <p className="mt-2 inline-block rounded-panel bg-danger/10 px-3 py-1 text-xs text-danger">
              Presença: {profile.presenceBadge}% nas últimas partidas
            </p>
          )}
        </div>
        {isOwnProfile ? (
          <Link href="/settings/name" className="btn-secondary">
            Definições
          </Link>
        ) : (
          actions
        )}
      </div>

      {profile.teamMemberships.length > 0 && (
        <div className="panel">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/50">Equipas</h2>
          <ul className="space-y-1 text-sm">
            {profile.teamMemberships.map((m) => (
              <li key={m.team.id}>
                <Link href={`/teams/${m.team.id}`} className="hover:text-accent">
                  [{m.team.tag}] {m.team.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {profile.tournamentMedals.length > 0 && (
        <div className="panel">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/50">Medalhas</h2>
          <div className="flex flex-wrap gap-2">
            {profile.tournamentMedals.map((medal) => (
              <span key={medal.id} className={`text-2xl ${MEDAL_COLOR[medal.tier]}`} title={medal.tier}>
                ●
              </span>
            ))}
          </div>
        </div>
      )}

      {profile.nameHistory.length > 0 && (
        <div className="panel">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/50">Nomes anteriores</h2>
          <ul className="space-y-1 text-sm text-foreground/60">
            {profile.nameHistory.map((entry, i) => (
              <li key={i}>
                {entry.oldName} · {new Date(entry.changedAt).toLocaleDateString("pt-PT")}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
