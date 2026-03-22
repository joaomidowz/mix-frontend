import { eq } from "drizzle-orm";
import { steamMatchPlayers } from "@/db/schema";
import { db } from "@/lib/db";
import { publishToChannel } from "@/lib/realtime-events";

export function notifyQueueUpdated(payload?: unknown) {
    publishToChannel("queue", payload);
    publishToChannel("admin", payload);
}

export function notifyAdminUpdated(payload?: unknown) {
    publishToChannel("admin", payload);
}

export function notifyUserUpdated(userId: string, payload?: unknown) {
    publishToChannel(`user:${userId}`, payload);
}

export async function notifyUsersUpdated(userIds: string[], payload?: unknown) {
    for (const userId of new Set(userIds)) {
        notifyUserUpdated(userId, payload);
    }
}

export async function notifyMatchUpdated(matchId: string, payload?: unknown) {
    publishToChannel(`match:${matchId}`, payload);
    publishToChannel("admin", payload);

    const players = await db.select({
        playerId: steamMatchPlayers.playerId
    })
    .from(steamMatchPlayers)
    .where(eq(steamMatchPlayers.matchId, matchId));

    await notifyUsersUpdated(players.map((player) => player.playerId), payload);
}

export async function notifyMatchAndQueueUpdated(matchId: string, payload?: unknown) {
    notifyQueueUpdated(payload);
    await notifyMatchUpdated(matchId, payload);
}
