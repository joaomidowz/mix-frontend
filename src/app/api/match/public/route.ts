import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers, steamPlayer } from "@/db/schema";
import { eq, inArray, desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // 1. Busca as partidas com status ativos
        const matchesData = await db
            .select()
            .from(steamMatches)
            .where(inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE', 'SCHEDULED']))
            .orderBy(desc(steamMatches.createdAt));

        if (matchesData.length === 0) {
            return NextResponse.json([]);
        }

        const matchIds = matchesData.map(m => m.id);

        // 2. Busca todos os jogadores de todas as partidas ativas em uma ÚNICA consulta
        // Fazemos o JOIN com steamPlayer para pegar Nome e AvatarUrl
        const allMatchPlayers = await db
            .select({
                id: steamPlayer.id,
                name: steamPlayer.name,
                avatarUrl: steamPlayer.avatarUrl,
                mmr: steamPlayer.mmr,
                team: steamMatchPlayers.team,
                matchId: steamMatchPlayers.matchId,
                isCaptain: steamMatchPlayers.isCaptain
            })
            .from(steamMatchPlayers)
            .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
            .where(inArray(steamMatchPlayers.matchId, matchIds));

        // 3. Mapeia os jogadores para dentro de suas respectivas partidas na memória
        const matchesWithPlayers = matchesData.map(match => ({
            ...match,
            // Filtra os jogadores que pertencem a este ID de partida específico
            players: allMatchPlayers.filter(p => p.matchId === match.id)
        }));

        return NextResponse.json(matchesWithPlayers);
    } catch (e) {
        console.error("Erro na API de partidas públicas:", e);
        return NextResponse.json({ error: "Erro ao buscar partidas" }, { status: 500 });
    }
}