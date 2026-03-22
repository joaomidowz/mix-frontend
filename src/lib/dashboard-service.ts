import { fetchBackendJsonOrDefault } from "@/lib/backend-api";

interface QueueEntry {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  mmr: number | null;
  joinedAt: string;
  isSub: boolean;
}

interface QueueResponse {
  data: QueueEntry[];
  count: number;
}

interface PublicMatch {
  id: string;
  status: string | null;
}

export async function getSystemStats() {
  const [queue, matches] = await Promise.all([
    fetchBackendJsonOrDefault<QueueResponse>("/queue", { data: [], count: 0 }),
    fetchBackendJsonOrDefault<PublicMatch[]>("/matches/public", []),
  ]);

  return {
    queueCount: queue.count,
    activeMatches: matches.filter((match) => match.status === "LIVE" || match.status === "VETO").length,
    isVargasQueuing: false,
    isVargasInGame: false,
    onlinePlayers: queue.count,
  };
}
