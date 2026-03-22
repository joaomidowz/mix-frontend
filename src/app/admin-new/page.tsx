import { auth } from "@/auth/auth";
import { db } from "@/lib/db";
import { Queue, steamPlayer, steamMatches, steamMatchPlayers } from "@/db/schema";
import { eq, inArray, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { LobbyPlayer, MatchWithPlayers } from "@/app/types/index";
import { getAllPlayers, getGlobalHistory } from "@/lib/data-fetchers";
import { getAutoQueueStatus } from "@/app/actions/lobby-actions";
import { getAllServersAction } from "@/app/actions/admin-actions";
import { AdminNewClient } from "@/components/admin/admin-new-client";

export const dynamic = 'force-dynamic';

export default async function AdminNewPage() {
    const session = await auth();
    const servers = await getAllServersAction();
    if (!session?.user?.id) redirect("/");

    const adminUser = await db.select().from(steamPlayer).where(eq(steamPlayer.id, session.user.id)).get();
    if (!adminUser?.isAdmin) redirect("/");

    // 2. Busca de Dados Unificada (Adicionei o getAutoQueueStatus aqui)
    const [history, allPlayers, queueDataRaw, isAutoQueueEnabled] = await Promise.all([
        getGlobalHistory(30),
        getAllPlayers(),
        db.select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl,
            mmr: steamPlayer.mmr,
            isSub: steamPlayer.isSub,
            joinedAt: Queue.joinedAt,
            lastPlayed: steamPlayer.lastPlayed
        }).from(Queue).innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id)),
        getAutoQueueStatus() // <--- BUSCA O STATUS (True/False)
    ]);

    // 3. Busca Partidas Ativas/Agendadas
    const allMatchesData = await db
        .select()
        .from(steamMatches)
        .where(inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE', 'SCHEDULED']))
        .orderBy(desc(steamMatches.createdAt));

    // 4. Popula Jogadores com Correção de Tipos
    const allMatches: MatchWithPlayers[] = await Promise.all(allMatchesData.map(async (match) => {
        const players = await db.select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl,
            mmr: steamPlayer.mmr,
            team: steamMatchPlayers.team,
            isCaptain: steamMatchPlayers.isCaptain,
            hasAccepted: steamMatchPlayers.hasAccepted,
            isAdmin: steamPlayer.isAdmin
        })
        .from(steamMatchPlayers)
        .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
        .where(eq(steamMatchPlayers.matchId, match.id));

        return {
            ...match,
            status: match.status || "SCHEDULED",
            mode: match.mode || "RANDOM", 
            players: players.map(p => ({
                ...p,
                hasAccepted: p.hasAccepted ?? false, 
                isCaptain: p.isCaptain ?? false
            }))
        } as MatchWithPlayers;
    }));

    return (
        <AdminNewClient
            currentAdminId={session.user.id}
            operatorName={session.user.name}
            history={history}
            players={allPlayers}
            servers={servers}
            initialData={{
                queue: queueDataRaw as LobbyPlayer[],
                matches: allMatches,
                autoQueueEnabled: isAutoQueueEnabled
            }}
        />
    );
}
