import { TournamentBracket } from "@/components/tournament-bracket";

export default async function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TournamentBracket tournamentId={id} />;
}
