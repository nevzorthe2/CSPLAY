import { QueueHero } from "@/components/queue-hero";
import { TournamentList } from "@/components/tournament-list";

export default function PlayPage() {
  return (
    <div className="space-y-6">
      <QueueHero />
      <TournamentList />
    </div>
  );
}
