import { VetoBoard } from "@/components/veto-board";

export default async function VetoPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  return <VetoBoard matchId={matchId} />;
}
