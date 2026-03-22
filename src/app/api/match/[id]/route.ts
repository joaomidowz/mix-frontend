import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers, steamPlayer, steamMatchVeto } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id: matchId } = await params;

    try {
        const [match, players, vetoHistory] = await Promise.all([
            db.select().from(steamMatches).where(eq(steamMatches.id, matchId)).get(),
            db.select({
                id: steamPlayer.id,
                name: steamPlayer.name,
                avatarUrl: steamPlayer.avatarUrl,
                mmr: steamPlayer.mmr, // ESSENCIAL: O SWR precisa desse campo aqui
                team: steamMatchPlayers.team,
                isCaptain: steamMatchPlayers.isCaptain,
                hasAccepted: steamMatchPlayers.hasAccepted,
                isSubstitute: steamMatchPlayers.isSubstitute,
                replacedPlayerId: steamMatchPlayers.replacedPlayerId,
            })
            .from(steamMatchPlayers)
            .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
                .where(eq(steamMatchPlayers.matchId, matchId)),
            db.select().from(steamMatchVeto)
                .where(eq(steamMatchVeto.matchId, matchId))
                .orderBy(asc(steamMatchVeto.pickOrder))
        ]);

        return NextResponse.json({ match, players, vetoHistory });
    } catch {
        return NextResponse.json({ error: "Erro ao sincronizar lobby" }, { status: 500 });
    }
}
