import { auth } from "@/auth/auth";
import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers } from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ match: null });

    const userId = session.user.id;

    try {
        const myMatchData = await db
            .select({
                match: steamMatches,
                playerStatus: steamMatchPlayers
            })
            .from(steamMatchPlayers)
            .innerJoin(steamMatches, eq(steamMatchPlayers.matchId, steamMatches.id))
            .where(and(
                eq(steamMatchPlayers.playerId, userId),
                inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE'])
            ))
            .limit(1)
            .get();

        return NextResponse.json(myMatchData || { match: null });
    } catch (e) {
        return NextResponse.json({ error: "Erro ao verificar partida" }, { status: 500 });
    }
}