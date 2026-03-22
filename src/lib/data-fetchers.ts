import { fetchBackendJsonOrDefault } from "@/lib/backend-api";
import {
  MatchWithPlayers,
  QueueData,
  SteamLeaderboardPlayer,
} from "@/app/types/index";

function parseBackendDate(value: unknown) {
  if (value == null) return null;
  if (typeof value === "number") {
    return new Date(value * 1000);
  }
  if (typeof value === "string" && /^\d+$/.test(value)) {
    return new Date(Number(value) * 1000);
  }
  return new Date(value as string);
}

function normalizeMatch<T extends MatchWithPlayers>(match: T): T {
  return {
    ...match,
    createdAt: parseBackendDate(match.createdAt),
    finishedAt: parseBackendDate(match.finishedAt),
  };
}

export async function getQueueData(): Promise<QueueData[]> {
  const response = await fetchBackendJsonOrDefault<{ data: QueueData[]; count: number }>(
    "/queue",
    { data: [], count: 0 },
  );

  return response.data.map((player) => ({
    ...player,
    joinedAt: parseBackendDate(player.joinedAt),
  }));
}

export async function getAllPlayers(): Promise<SteamLeaderboardPlayer[]> {
  return fetchBackendJsonOrDefault<SteamLeaderboardPlayer[]>("/players/leaderboard", []);
}

export async function getGlobalHistory(limit = 30): Promise<MatchWithPlayers[]> {
  const matches = await fetchBackendJsonOrDefault<MatchWithPlayers[]>(
    `/matches/history?limit=${limit}`,
    [],
  );

  return matches.map(normalizeMatch);
}

export async function getPlayerProfile(playerId: string) {
  return fetchBackendJsonOrDefault<SteamLeaderboardPlayer & {
    isAdmin?: boolean;
    isSub?: boolean;
  } | null>(`/players/${playerId}`, null);
}

export async function getPlayerHistoryWithResult(playerId: string): Promise<MatchWithPlayers[]> {
  const matches = await fetchBackendJsonOrDefault<MatchWithPlayers[]>(
    `/players/${playerId}/history`,
    [],
  );

  return matches.map(normalizeMatch);
}
