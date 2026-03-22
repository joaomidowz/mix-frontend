'use server'

import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers, steamMatchVeto, steamPlayer, systemSettings, ipServer } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth/auth";
import { CS2_MAPS } from "@/lib/constants";
import { notifyMatchUpdated } from "@/lib/realtime-notify";

export async function getAutoQueueStatus() {
    try {
        const setting = await db.select()
            .from(systemSettings)
            .where(eq(systemSettings.key, 'auto_queue_enabled'))
            .get();
            
        // Retorna true se for string 'true', caso contrário false
        return setting?.value === 'true';
    } catch {
        return false; // Padrão desligado se der erro
    }
}

export async function acceptMatchAction(matchId: string) {
    const session = await auth();
    if (!session?.user?.id) return;

    await db.update(steamMatchPlayers)
        .set({ hasAccepted: true })
        .where(and(eq(steamMatchPlayers.matchId, matchId), eq(steamMatchPlayers.playerId, session.user.id)));

    const allPlayers = await db.select().from(steamMatchPlayers).where(eq(steamMatchPlayers.matchId, matchId));

    // Se todos aceitarem, a partida entra em fase de VETO
    if (allPlayers.every(p => p.hasAccepted)) {
        await db.update(steamMatches).set({ status: 'VETO' }).where(eq(steamMatches.id, matchId));
    }

    revalidatePath(`/lobby/${matchId}`);
    revalidatePath("/"); // Atualiza o status no dashboard global
    await notifyMatchUpdated(matchId, { type: "match:accept", matchId, userId: session.user.id });
}

export async function banMapAction(matchId: string, mapId: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Não autenticado." };

    try {
        // 1. Busca Partida e Jogador
        const match = await db.select().from(steamMatches).where(eq(steamMatches.id, matchId)).get();
        if (!match || match.status !== 'VETO') return { error: "Partida não está em fase de veto." };

        // 2. Busca o Jogador (com permissão de Admin)
        const player = await db.select({
            team: steamMatchPlayers.team,
            isCaptain: steamMatchPlayers.isCaptain,
            isAdmin: steamPlayer.isAdmin
        })
            .from(steamMatchPlayers)
            .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
            .where(and(eq(steamMatchPlayers.matchId, matchId), eq(steamMatchPlayers.playerId, session.user.id)))
            .get();

        if (!player) return { error: "Jogador não encontrado na partida." };

        // 3. Lógica de Turno Simplificada (TEAM_A sempre começa se não houver definição)
        const history = await db.select().from(steamMatchVeto).where(eq(steamMatchVeto.matchId, matchId));
        const currentTurnTeam = history.length % 2 === 0 ? 'TEAM_A' : 'TEAM_B';

        // 4. Verificação de Permissão Robusta
        // Aceita se for Admin OU (se for o turno do time dele E ele for capitão)
        const isTurn = player.team === currentTurnTeam;
        const isCaptain = Boolean(player.isCaptain);
        const isAdmin = Boolean(player.isAdmin);

        if (!isAdmin) {
            if (!isTurn) return { error: `Aguarde, agora é a vez do ${currentTurnTeam === 'TEAM_A' ? 'Time A' : 'Time B'}.` };
            if (!isCaptain) return { error: "Apenas o Capitão pode banir mapas." };
        }

        // 5. Executa o Banimento
        await db.insert(steamMatchVeto).values({
            matchId,
            mapName: mapId,
            team: currentTurnTeam,
            action: 'BAN',
            pickOrder: history.length + 1
        });

        // 6. Verifica se acabou
        const updatedHistory = await db.select().from(steamMatchVeto).where(eq(steamMatchVeto.matchId, matchId));
        const mapsToBan = CS2_MAPS.length - 1; // Sobra 1 mapa

        if (updatedHistory.length >= mapsToBan) {
            const bannedIds = updatedHistory.map((historyEntry) => historyEntry.mapName);
            const winnerMap = CS2_MAPS.find(m => !bannedIds.includes(m.id));

            if (winnerMap) {
                await db.update(steamMatches)
                    .set({ map: winnerMap.id, status: 'LIVE' })
                    .where(eq(steamMatches.id, matchId));
            }
        }

        revalidatePath(`/lobby/${matchId}`);
        await notifyMatchUpdated(matchId, { type: "match:veto", matchId, mapId });
        return { success: true };

    } catch (e) {
        console.error("Erro no banimento:", e);
        return { error: "Erro interno ao banir mapa." };
    }
}

export async function getIp(): Promise<{ ip: string | null; password: string | null }> {
    try {
        const activeServer = await db.select()
            .from(ipServer)
            .where(eq(ipServer.isActive, true))
            .limit(1)
            .get();

        if (activeServer) {
            return {
                ip: activeServer.ipAddress,
                password: activeServer.password
            };
        }

        return { ip: null, password: null };
    } catch (e) {
        console.error("Erro ao buscar config do server:", e);
        return { ip: null, password: null };
    }
}
