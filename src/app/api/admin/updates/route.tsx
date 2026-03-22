import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers, steamPlayer, Queue, systemSettings } from "@/db/schema";
import { eq, inArray, desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { pruneExpiredQueueEntries } from "@/lib/queue-maintenance";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        await pruneExpiredQueueEntries();

        // 1. Busca a Fila
        const queue = await db.select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl,
            mmr: steamPlayer.mmr,
            isSub: steamPlayer.isSub,
            joinedAt: Queue.joinedAt
        }).from(Queue).innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id));

        // 2. Busca Partidas Ativas
        const matchesData = await db.select().from(steamMatches)
            .where(inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE', 'SCHEDULED']))
            .orderBy(desc(steamMatches.createdAt));

        const autoQueueSetting = await db.select({ value: systemSettings.value })
            .from(systemSettings)
            .where(eq(systemSettings.key, "auto_queue_enabled"))
            .get();

        const matchIds = matchesData.map(m => m.id);

        // 3. Busca todos os jogadores das partidas ativas de UMA SÓ VEZ (Evita N+1)
        const allMatchPlayers = matchIds.length > 0 
            ? await db.select({
                id: steamPlayer.id,
                name: steamPlayer.name,
                team: steamMatchPlayers.team,
                matchId: steamMatchPlayers.matchId,
                isCaptain: steamMatchPlayers.isCaptain,
                hasAccepted: steamMatchPlayers.hasAccepted
            })
            .from(steamMatchPlayers)
            .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
            .where(inArray(steamMatchPlayers.matchId, matchIds))
            : [];

        // Agrupa os jogadores por partida na memória
        const matches = matchesData.map(match => ({
            ...match,
            players: allMatchPlayers.filter(p => p.matchId === match.id)
        }));

        return NextResponse.json({
            queue,
            matches,
            autoQueueEnabled: autoQueueSetting?.value === "true"
        });
    } catch {
        return NextResponse.json({ error: "Erro na atualização admin" }, { status: 500 });
    }
}
