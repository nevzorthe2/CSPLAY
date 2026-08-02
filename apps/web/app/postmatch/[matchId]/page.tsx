import { PostMatchBoard } from "@/components/post-match-board";

export default async function PostMatchPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  return <PostMatchBoard matchId={matchId} />;
}
