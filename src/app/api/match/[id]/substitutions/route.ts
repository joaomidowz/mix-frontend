import { NextResponse } from "next/server";
import { auth } from "@/auth/auth";
import { db } from "@/lib/db";
import { steamMatchPlayers, steamPlayer } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { getMatchSubstitutionHistory, listEligibleSubstitutes } from "@/lib/substitution-service";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { id: matchId } = await params;

    const currentUser = await db.select({
        team: steamMatchPlayers.team,
        isCaptain: steamMatchPlayers.isCaptain,
        isAdmin: steamPlayer.isAdmin
    })
    .from(steamMatchPlayers)
    .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
    .where(and(
        eq(steamMatchPlayers.matchId, matchId),
        eq(steamMatchPlayers.playerId, session.user.id)
    ))
    .get();

    if (!currentUser?.team && !currentUser?.isAdmin) {
        return NextResponse.json({ error: "Sem acesso à partida." }, { status: 403 });
    }

    const history = await getMatchSubstitutionHistory(matchId);

    const playerIds = Array.from(new Set(
        history.flatMap((item) => [
            item.requestedByPlayerId,
            item.replacedPlayerId,
            item.substitutePlayerId
        ])
    ));

    const relatedPlayers = playerIds.length > 0
        ? await db.select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl
        })
        .from(steamPlayer)
        .where(inArray(steamPlayer.id, playerIds))
        : [];

    const playersById = new Map(relatedPlayers.map((player) => [player.id, player]));

    const eligibleSubstitutes = (currentUser.isCaptain || currentUser.isAdmin) && currentUser.team
        ? await listEligibleSubstitutes(matchId, currentUser.team === "TEAM_A" ? "TEAM_A" : "TEAM_B", 12)
        : [];

    return NextResponse.json({
        canManageSubstitutions: Boolean(currentUser.isCaptain || currentUser.isAdmin),
        currentUserTeam: currentUser.team,
        history: history.map((item) => ({
            ...item,
            requestedBy: playersById.get(item.requestedByPlayerId) ?? null,
            replacedPlayer: playersById.get(item.replacedPlayerId) ?? null,
            substitutePlayer: playersById.get(item.substitutePlayerId) ?? null
        })),
        eligibleSubstitutes
    });
}
