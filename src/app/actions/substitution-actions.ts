'use server'

import { auth } from "@/auth/auth";
import { db } from "@/lib/db";
import { steamMatchPlayers, steamPlayer } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { executeCaptainSubstitution } from "@/lib/substitution-service";

async function getUserMatchRole(matchId: string, userId: string) {
    return db.select({
        team: steamMatchPlayers.team,
        isCaptain: steamMatchPlayers.isCaptain,
        isAdmin: steamPlayer.isAdmin
    })
    .from(steamMatchPlayers)
    .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
    .where(and(
        eq(steamMatchPlayers.matchId, matchId),
        eq(steamMatchPlayers.playerId, userId)
    ))
    .get();
}

export async function requestSubstitutionAction(
    matchId: string,
    replacedPlayerId: string,
    substitutePlayerId?: string,
    reason?: string
) {
    const session = await auth();
    if (!session?.user?.id) {
        return { error: "Não autenticado." };
    }

    const requester = await getUserMatchRole(matchId, session.user.id);

    if (!requester) {
        return { error: "Você não faz parte desta partida." };
    }

    if (!requester.isCaptain && !requester.isAdmin) {
        return { error: "Apenas capitães ou admins podem solicitar substituição." };
    }

    try {
        const result = await executeCaptainSubstitution({
            matchId,
            requestedByPlayerId: session.user.id,
            replacedPlayerId,
            substitutePlayerId,
            reason
        });

        revalidatePath(`/lobby/${matchId}`);
        revalidatePath("/admin-new");
        revalidatePath("/home");

        return { success: true, substitution: result };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Erro ao aplicar substituição.";
        return { error: message };
    }
}
