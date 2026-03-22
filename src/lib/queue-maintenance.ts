import { db } from "@/lib/db";
import { Queue } from "@/db/schema";
import { lt } from "drizzle-orm";

const TWO_HOURS_IN_MS = 2 * 60 * 60 * 1000;

export function getQueueExpiryDate(referenceDate = new Date()) {
    return new Date(referenceDate.getTime() - TWO_HOURS_IN_MS);
}

export async function pruneExpiredQueueEntries(referenceDate = new Date()) {
    const expiryDate = getQueueExpiryDate(referenceDate);

    const expiredEntries = await db.select({
        playerId: Queue.playerId
    })
    .from(Queue)
    .where(lt(Queue.joinedAt, expiryDate));

    if (expiredEntries.length === 0) {
        return {
            removedPlayerIds: [] as string[],
            removedCount: 0
        };
    }

    await db.delete(Queue).where(lt(Queue.joinedAt, expiryDate));

    return {
        removedPlayerIds: expiredEntries.map((entry) => entry.playerId),
        removedCount: expiredEntries.length
    };
}
