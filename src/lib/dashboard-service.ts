import { db } from "@/lib/db";
import { Queue, steamMatches, steamMatchPlayers, steamPlayer } from "@/db/schema";
import { and, count, eq, inArray, or } from "drizzle-orm";

const MONITORED_QUEUE_PLAYER_IDS = [
  "76561198030569789", // Vargas
  "76561198375549127", // Teste temporario
] as const;

export async function isMonitoredPlayerQueuing() {
  const monitoredPlayer = await db
    .select({ playerId: Queue.playerId })
    .from(Queue)
    .where(inArray(Queue.playerId, [...MONITORED_QUEUE_PLAYER_IDS]))
    .limit(1)
    .get();

  return Boolean(monitoredPlayer);
}

export async function isMonitoredPlayerInActiveMatch() {
  const monitoredPlayerInMatch = await db
    .select({ playerId: steamMatchPlayers.playerId })
    .from(steamMatchPlayers)
    .innerJoin(steamMatches, eq(steamMatchPlayers.matchId, steamMatches.id))
    .where(and(
      inArray(steamMatchPlayers.playerId, [...MONITORED_QUEUE_PLAYER_IDS]),
      inArray(steamMatches.status, ["ACCEPTING", "VETO", "LIVE"])
    ))
    .limit(1)
    .get();

  return Boolean(monitoredPlayerInMatch);
}

export async function getSystemStats() {
  const [queueCount] = await db.select({ count: count() }).from(Queue);
  
  // Conta partidas que estão em VETO ou LIVE
  const [activeMatchesCount] = await db
    .select({ count: count() })
    .from(steamMatches)
    .where(or(eq(steamMatches.status, 'LIVE'), eq(steamMatches.status, 'VETO')));

  const [isVargasQueuing, isVargasInGame] = await Promise.all([
    isMonitoredPlayerQueuing(),
    isMonitoredPlayerInActiveMatch()
  ]);

  return {
    queueCount: queueCount.count,
    activeMatches: activeMatchesCount.count,
    isVargasQueuing,
    isVargasInGame,
    onlinePlayers: 42 // Placeholder ou count de sessões ativas se tiver
  };
}
