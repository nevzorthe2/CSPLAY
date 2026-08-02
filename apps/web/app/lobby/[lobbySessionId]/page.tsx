import { LobbyBoard } from "@/components/lobby-board";

export default async function LobbyPage({ params }: { params: Promise<{ lobbySessionId: string }> }) {
  const { lobbySessionId } = await params;
  return <LobbyBoard lobbySessionId={lobbySessionId} />;
}
