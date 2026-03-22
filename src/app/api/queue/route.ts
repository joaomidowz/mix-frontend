import { db } from "@/lib/db";
import { Queue, steamPlayer } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { pruneExpiredQueueEntries } from "@/lib/queue-maintenance";

export const dynamic = 'force-dynamic'; // Garante que os dados sejam sempre frescos

export async function GET() {
    try {
        await pruneExpiredQueueEntries();

        const queueData = await db
            .select({
                id: steamPlayer.id,
                name: steamPlayer.name,
                avatarUrl: steamPlayer.avatarUrl,
                mmr: steamPlayer.mmr,
                currentStreak: steamPlayer.currentStreak,
                joinedAt: Queue.joinedAt
            })
            .from(Queue)
            .innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id))
            .orderBy(asc(Queue.joinedAt));

        return NextResponse.json(queueData);
    } catch {
        return NextResponse.json({ error: "Erro ao buscar fila" }, { status: 500 });
    }
}
