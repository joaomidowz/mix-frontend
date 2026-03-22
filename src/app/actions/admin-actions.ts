'use server'

import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers, steamPlayer, steamMatchVeto, Queue, systemSettings, ipServer } from "@/db/schema";
import { eq, asc, desc, notInArray, inArray, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth/auth";
import { CS2_MAPS } from "@/lib/constants";
import { IpServer } from "../types";
import { notifyAdminUpdated, notifyMatchUpdated, notifyQueueUpdated, notifyUsersUpdated } from "@/lib/realtime-notify";
import { buildBalancedOpponentTeams, buildBestBalancedTeams, sortQueueByPriority } from "@/lib/matchmaking";
import { pruneExpiredQueueEntries } from "@/lib/queue-maintenance";

type MatchInsert = typeof steamMatches.$inferInsert;
type MatchPlayerInsert = typeof steamMatchPlayers.$inferInsert;

// Função auxiliar para verificar admin
export async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return false;
  const user = await db.select().from(steamPlayer).where(eq(steamPlayer.id, session.user.id)).get();
  return user?.isAdmin === true;
}

export async function toggleAutoQueueAction() {
    if (!await checkAdmin()) return { error: "Acesso negado." };

    const current = await db.select().from(systemSettings).where(eq(systemSettings.key, 'auto_queue_enabled')).get();
    const newValue = current?.value === 'true' ? 'false' : 'true';

    // Upsert (Insere se não existe, Atualiza se existe)
    await db.insert(systemSettings)
        .values({ key: 'auto_queue_enabled', value: newValue })
        .onConflictDoUpdate({ target: systemSettings.key, set: { value: newValue } });

    revalidatePath("/admin-new"); // Atualiza o painel do admin
    notifyAdminUpdated({ type: "admin:auto-queue", mode: newValue });
    return { success: true, mode: newValue };
}

export async function clearExpiredQueueAction() {
    if (!await checkAdmin()) return { error: "Acesso negado." };

    const result = await pruneExpiredQueueEntries();

    if (result.removedCount > 0) {
        notifyQueueUpdated({ type: "queue:expired-cleared", removedCount: result.removedCount });
    }

    revalidatePath("/");
    revalidatePath("/admin-new");

    return {
        success: true,
        removedCount: result.removedCount
    };
}

export async function clearQueueAction() {
    if (!await checkAdmin()) return { error: "Acesso negado." };

    const queueEntries = await db.select({ playerId: Queue.playerId }).from(Queue);
    const removedCount = queueEntries.length;

    await db.delete(Queue);

    revalidatePath("/");
    revalidatePath("/admin-new");

    notifyQueueUpdated({ type: "queue:cleared", removedCount });
    notifyAdminUpdated({ type: "queue:cleared", removedCount });

    return {
        success: true,
        removedCount
    };
}

export async function toggleQueueSubStatusAction(playerId: string) {
    if (!await checkAdmin()) return { error: "Acesso negado." };

    const player = await db
        .select({
            id: steamPlayer.id,
            isSub: steamPlayer.isSub
        })
        .from(steamPlayer)
        .where(eq(steamPlayer.id, playerId))
        .get();

    if (!player) {
        return { error: "Jogador não encontrado." };
    }

    const nextValue = !(player.isSub ?? false);

    await db
        .update(steamPlayer)
        .set({ isSub: nextValue })
        .where(eq(steamPlayer.id, playerId));

    revalidatePath("/admin-new");
    revalidatePath("/home");
    notifyAdminUpdated({ type: "admin:sub-toggled", playerId, isSub: nextValue });
    notifyQueueUpdated({ type: "queue:sub-toggled", playerId, isSub: nextValue });

    return {
        success: true,
        isSub: nextValue
    };
}

export async function createMatchFromQueue(mode: 'RANDOM' | 'PANELA', panelaIds: string[] = [], isSystemTrigger = false) {
    const session = await auth();
    const isAuthorizedAdmin = session?.user?.id ? await checkAdmin() : false;

    if (!isSystemTrigger) {
        if (!isAuthorizedAdmin || !session?.user?.id) return { error: "Acesso negado." };
    }

    if (mode === 'PANELA' && !session?.user?.id) {
        return { error: "Acesso negado." };
    }

    try {
        const expiredEntries = await pruneExpiredQueueEntries();
        if (expiredEntries.removedCount > 0) {
            notifyQueueUpdated({ type: "queue:expired-cleared", removedCount: expiredEntries.removedCount });
        }

        const matchesToInsert: MatchInsert[] = [];
        const playersToInsert: MatchPlayerInsert[] = [];
        const playersToRemoveFromQueue: string[] = [];

        // 1. Verifica se o servidor está ocioso (sem partidas ativas)
        // Isso resolve o problema de partidas ficarem SCHEDULED sem necessidade
        const active = await db.select().from(steamMatches)
            .where(inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE']))
            .limit(1).get();
        
        const isServerIdle = !active;

        // 2. Busca o último sequenceNumber para manter a cronologia estável
        const lastMatch = await db.select({ seq: steamMatches.sequenceNumber })
            .from(steamMatches)
            .orderBy(desc(steamMatches.sequenceNumber))
            .limit(1)
            .get();
        
        let currentSeq = (lastMatch?.seq || 0) + 1;

        if (mode === 'PANELA') {
            const adminId = session?.user?.id;
            if (!adminId) {
                return { error: "Acesso negado." };
            }

            const panelaTeamIds: string[] = [adminId, ...panelaIds];
            
            // Busca dados da Panela do Creator
            const teamAData = await db.select().from(steamPlayer).where(inArray(steamPlayer.id, panelaTeamIds));

            // Busca oponentes na fila (excluindo quem já está na panela)
            const queuePlayers = await db.select({ 
                id: steamPlayer.id,
                name: steamPlayer.name,
                mmr: steamPlayer.mmr,
                isSub: steamPlayer.isSub,
                lastPlayed: steamPlayer.lastPlayed,
                joinedAt: Queue.joinedAt
            }).from(Queue).innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id))
              .where(notInArray(Queue.playerId, panelaTeamIds));

            if (queuePlayers.length < 5) return { error: "Fila insuficiente para fechar um time contra." };

            const priorityOpponents = sortQueueByPriority(queuePlayers);
            const opponentTeams = buildBalancedOpponentTeams(priorityOpponents, 5);
            
            for (let i = 0; i < opponentTeams.length; i++) {
                const teamBChunk = opponentTeams[i];
                const matchId = crypto.randomUUID();
                const capA = teamAData[Math.floor(Math.random() * teamAData.length)].id;
                const capB = teamBChunk[Math.floor(Math.random() * teamBChunk.length)].id;
                const firstVeto = Math.random() > 0.5 ? 'TEAM_A' : 'TEAM_B';

                matchesToInsert.push({
                    id: matchId, 
                    mode: 'PANELA',
                    // ATIVAÇÃO INTELIGENTE: Só fica ACCEPTING se for a primeira do lote E o servidor estiver vago
                    status: (i === 0 && isServerIdle) ? 'ACCEPTING' : 'SCHEDULED',
                    sequenceNumber: currentSeq++, 
                    team1Name: "Panela do Creator",
                    team2Name: `Time do ${teamBChunk.find(p => p.id === capB)?.name?.split(' ')[0]}`,
                    serverIp: firstVeto,
                    createdAt: new Date()
                });

                teamAData.forEach(p => playersToInsert.push({ matchId, playerId: p.id, team: 'TEAM_A', isCaptain: p.id === capA }));
                teamBChunk.forEach(p => {
                    playersToInsert.push({ matchId, playerId: p.id, team: 'TEAM_B', isCaptain: p.id === capB });
                    playersToRemoveFromQueue.push(p.id);
                });
                
                // Remove os jogadores da Panela apenas na ativação do primeiro jogo
                if (i === 0) teamAData.forEach(p => playersToRemoveFromQueue.push(p.id));
            }
        } else {
            // MODO RANDOM (Balanceamento Greedy)
            const queue = await db.select({ 
                id: steamPlayer.id,
                name: steamPlayer.name,
                mmr: steamPlayer.mmr,
                isSub: steamPlayer.isSub,
                lastPlayed: steamPlayer.lastPlayed,
                joinedAt: Queue.joinedAt 
            }).from(Queue).innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id));

            if (queue.length < 10) return { error: "Mínimo 10 players." };

            const pool = sortQueueByPriority(queue).slice(0, 10);
            const { teamA: tA, teamB: tB } = buildBestBalancedTeams(pool, 5);

            const matchId = crypto.randomUUID();
            const capA = tA[Math.floor(Math.random() * 5)].id;
            const capB = tB[Math.floor(Math.random() * 5)].id;
            const firstVeto = Math.random() > 0.5 ? 'TEAM_A' : 'TEAM_B';
            const captainAName = tA.find((player) => player.id === capA)?.name?.split(' ')[0] || "Capitao";
            const captainBName = tB.find((player) => player.id === capB)?.name?.split(' ')[0] || "Capitao";

            matchesToInsert.push({
                id: matchId, 
                mode: 'RANDOM', 
                status: isServerIdle ? 'ACCEPTING' : 'SCHEDULED',
                sequenceNumber: currentSeq++,
                team1Name: `Time do ${captainAName}`,
                team2Name: `Time do ${captainBName}`,
                serverIp: firstVeto,
                createdAt: new Date()
            });

            tA.forEach(p => { 
                playersToInsert.push({ matchId, playerId: p.id, team: 'TEAM_A', isCaptain: p.id === capA }); 
                playersToRemoveFromQueue.push(p.id); 
            });
            tB.forEach(p => { 
                playersToInsert.push({ matchId, playerId: p.id, team: 'TEAM_B', isCaptain: p.id === capB }); 
                playersToRemoveFromQueue.push(p.id); 
            });
        }

        // Execução Atômica
        await db.transaction(async (tx) => {
            for (const m of matchesToInsert) await tx.insert(steamMatches).values(m);
            for (const p of playersToInsert) await tx.insert(steamMatchPlayers).values({ ...p, hasAccepted: false });
            for (const id of playersToRemoveFromQueue) await tx.delete(Queue).where(eq(Queue.playerId, id));
        });

        revalidatePath("/");
        notifyQueueUpdated({ type: "queue:match-created", mode });
        await notifyUsersUpdated(playersToInsert.map((player) => player.playerId), { type: "queue:match-created", mode });
        await Promise.all(matchesToInsert.map((match) => notifyMatchUpdated(match.id, { type: "match:created", matchId: match.id })));
        return { success: true };
    } catch (error) { 
        const message = error instanceof Error ? error.message : "Erro ao criar partida.";
        return { error: message }; 
    }
}

export async function activateNextMatch() {
    const active = await db.select().from(steamMatches)
        .where(inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE']))
        .limit(1).get();

    if (active) return; 

    const next = await db.select().from(steamMatches)
        .where(eq(steamMatches.status, 'SCHEDULED'))
        .orderBy(asc(steamMatches.sequenceNumber)) // Ordem estável
        .limit(1).get();

    if (next) {
        await db.update(steamMatches)
            .set({ 
                status: 'ACCEPTING',
                mode: next.mode || 'PANELA' // Garante que mode nunca seja null na ativação
            })
            .where(eq(steamMatches.id, next.id));
        
        revalidatePath("/"); // Força o popup a aparecer para todos
        await notifyMatchUpdated(next.id, { type: "match:activated", matchId: next.id });
    }
}
// --- ACTIONS EXISTENTES ATUALIZADAS ---

export async function deleteMatchAction(matchId: string) {
    if (!await checkAdmin()) return;

    try {
        // Deleta dependências
        await db.delete(steamMatchVeto).where(eq(steamMatchVeto.matchId, matchId));
        await db.delete(steamMatchPlayers).where(eq(steamMatchPlayers.matchId, matchId));
        
        // Deleta a partida
        await db.delete(steamMatches).where(eq(steamMatches.id, matchId));

        // TENTA INICIAR A PRÓXIMA AUTOMATICAMENTE
        await activateNextMatch(); 

        revalidatePath("/");
        revalidatePath("/admin-new");
        notifyQueueUpdated({ type: "match:deleted", matchId });
        notifyAdminUpdated({ type: "match:deleted", matchId });
    } catch (error) {
        console.error("Erro ao deletar:", error);
        throw error;
    }
}

export async function finishMatchAction(matchId: string, scoreA: number, scoreB: number, winner: string) {
    if (!await checkAdmin()) return;

    // 1. Busca os dados incluindo o campo 'losses' que estava faltando no select
    const playersInMatch = await db.select({ 
        id: steamPlayer.id, 
        mmr: steamPlayer.mmr, 
        team: steamMatchPlayers.team, 
        wins: steamPlayer.wins, 
        losses: steamPlayer.losses, // <--- Adicionado aqui
        matchesPlayed: steamPlayer.matchesPlayed,
        currentStreak: steamPlayer.currentStreak,
        bestStreak: steamPlayer.bestStreak
    })
    .from(steamMatchPlayers)
    .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
    .where(eq(steamMatchPlayers.matchId, matchId));

    if (playersInMatch.length < 10) return;

    // Lógica de MMR (TrueSkill/Elo)
    const teamA = playersInMatch.filter(p => p.team === 'TEAM_A');
    const teamB = playersInMatch.filter(p => p.team === 'TEAM_B');
    const avgA = teamA.reduce((acc, p) => acc + (p.mmr || 0), 0) / 5;
    const avgB = teamB.reduce((acc, p) => acc + (p.mmr || 0), 0) / 5;

    const K = 40;
    const expectedA = 1 / (1 + Math.pow(10, (avgB - avgA) / 400));
    const resultA = winner === 'TEAM_A' ? 1 : 0;
    const mmrDelta = Math.round(K * (resultA - expectedA));

    // 2. Transação para atualizar as estatísticas
    await db.transaction(async (tx) => {
        await tx.update(steamMatches).set({ 
            status: 'FINISHED', 
            scoreA, 
            scoreB, 
            winnerTeam: winner, 
            finishedAt: new Date() 
        }).where(eq(steamMatches.id, matchId));

        for (const p of playersInMatch) {
            const isWinner = p.team === winner;
            const change = p.team === 'TEAM_A' ? mmrDelta : -mmrDelta;

            // Salva o delta individual na tabela de vínculo
            await tx.update(steamMatchPlayers)
                .set({ mmrDelta: change })
                .where(and(
                    eq(steamMatchPlayers.matchId, matchId),
                    eq(steamMatchPlayers.playerId, p.id)
                ));

            // Atualiza o perfil do jogador com vitórias OU derrotas
            const nextCurrentStreak = isWinner ? (p.currentStreak || 0) + 1 : 0;
            const nextBestStreak = Math.max(p.bestStreak || 0, nextCurrentStreak);

            await tx.update(steamPlayer).set({
                mmr: Math.max(0, (p.mmr || 0) + change),
                wins: isWinner ? (p.wins || 0) + 1 : p.wins,
                losses: !isWinner ? (p.losses || 0) + 1 : p.losses, // <--- LÓGICA DE DERROTA ADICIONADA
                matchesPlayed: (p.matchesPlayed || 0) + 1,
                currentStreak: nextCurrentStreak,
                bestStreak: nextBestStreak,
                lastPlayed: new Date()
            }).where(eq(steamPlayer.id, p.id));
        }
    });

    await activateNextMatch();
    revalidatePath("/");
    revalidatePath("/admin-new");
    await notifyMatchUpdated(matchId, { type: "match:finished", matchId });
    notifyAdminUpdated({ type: "match:finished", matchId });
}

// 3. FORÇAR START (Vai para VETO)
export async function forceStartMatchAction(matchId: string) {
    const isAdmin = await checkAdmin();
    if (!isAdmin) return;

    // 1. Marca TODO MUNDO como aceito
    await db.update(steamMatchPlayers)
        .set({ hasAccepted: true })
        .where(eq(steamMatchPlayers.matchId, matchId));

    // 2. Muda para VETO (para escolherem o mapa)
    await db.update(steamMatches)
        .set({ status: "VETO" }) // <--- Alterado para VETO
        .where(eq(steamMatches.id, matchId));
    
    revalidatePath("/");
    await notifyMatchUpdated(matchId, { type: "match:force-start", matchId });
}

// ESTA FUNÇÃO FALTAVA EXPORTAR NO SEU PRINT
export async function resetMatchVetoAction(matchId: string) {
    if (!await checkAdmin()) return;

    // Limpa histórico
    await db.delete(steamMatchVeto).where(eq(steamMatchVeto.matchId, matchId));

    // Reseta status para VETO e limpa mapa escolhido
    await db.update(steamMatches)
        .set({ 
            status: 'VETO', 
            map: null 
        })
        .where(eq(steamMatches.id, matchId));

    revalidatePath(`/lobby/${matchId}`);
    await notifyMatchUpdated(matchId, { type: "match:veto-reset", matchId });
}

// 2. BOT BAN (COM TRAVA DE DUPLO CLIQUE E LÓGICA CORRETA)
export async function adminRandomVetoAction(matchId: string) {
    if (!await checkAdmin()) return;

    const match = await db.select().from(steamMatches).where(eq(steamMatches.id, matchId)).get();
    const history = await db.select().from(steamMatchVeto).where(eq(steamMatchVeto.matchId, matchId));
    
    // 1. Define de quem é a vez
    const firstTeam = match?.serverIp === 'TEAM_B' ? 'TEAM_B' : 'TEAM_A';
    const otherTeam = firstTeam === 'TEAM_A' ? 'TEAM_B' : 'TEAM_A';
    const currentTeam = history.length % 2 === 0 ? firstTeam : otherTeam;

    // 2. Escolhe um mapa aleatório disponível
    const bannedMaps = history.map(h => h.mapName);
    const available = CS2_MAPS.filter(m => !bannedMaps.includes(m.id));
    
    // Se já sobrou 1 ou menos, não tem o que banir (segurança)
    if (available.length <= 1) return; 

    const randomMap = available[Math.floor(Math.random() * available.length)];
    
    // 3. Executa o Banimento do Bot
    await db.insert(steamMatchVeto).values({ 
        matchId, 
        mapName: randomMap.id, 
        team: currentTeam, 
        action: 'BAN', 
        pickOrder: history.length + 1 
    });

    // 4. Lógica de Finalização (AGORA INTEGRADA E CORRIGIDA)
    // Verificamos novamente o histórico atualizado
    const updatedHistory = await db.select().from(steamMatchVeto).where(eq(steamMatchVeto.matchId, matchId));
    const mapsToBan = CS2_MAPS.length - 1; // 6 bans

    if (updatedHistory.length >= mapsToBan) {
        const allBannedIds = updatedHistory.map((historyEntry) => historyEntry.mapName);
        const winnerMap = CS2_MAPS.find(m => !allBannedIds.includes(m.id));
        
        if (winnerMap) {
            await db.update(steamMatches)
                .set({ 
                    map: winnerMap.id, // <--- ID CORRETO (ex: 'de_mirage')
                    status: 'LIVE' 
                }) 
                .where(eq(steamMatches.id, matchId));
            
            revalidatePath(`/lobby/${matchId}`);
        }
    }

    await notifyMatchUpdated(matchId, { type: "match:admin-random-veto", matchId });
}

export async function resetSystemAction() {
    if (!await checkAdmin()) {
        return { error: "Acesso negado. Apenas administradores podem resetar o sistema." };
    }

    try {
        await db.transaction(async (tx) => {
            // 1. Limpa todo o histórico de Vetos
            await tx.delete(steamMatchVeto);

            // 2. Remove todos os jogadores de todas as partidas
            await tx.delete(steamMatchPlayers);

            // 3. Deleta todas as partidas (Finalizadas, Live e Agendadas)
            await tx.delete(steamMatches);

            // 4. Limpa a fila de espera atual
            await tx.delete(Queue);

            // 5. Opcional: Reseta as estatísticas dos jogadores para o padrão da Season
            // Isso volta todo mundo para 1000 MMR e 0 vitórias
            await tx.update(steamPlayer).set({
                mmr: 1000,
                wins: 0,
                losses: 0,
                matchesPlayed: 0,
                currentStreak: 0,
                bestStreak: 0,
                lastPlayed: null
            });
        });

        // Revalida todas as rotas principais para refletir o banco vazio
        revalidatePath("/");
        revalidatePath("/admin-new");
        revalidatePath("/matches");
        notifyQueueUpdated({ type: "system:reset" });
        notifyAdminUpdated({ type: "system:reset" });

        return { success: "Sistema resetado com sucesso! Pronto para novos testes." };
    } catch (error) {
        console.error("Erro no Reset:", error);
        const message = error instanceof Error ? error.message : "Erro desconhecido.";
        return { error: "Falha ao resetar o sistema: " + message };
    }
}

export async function createServerAction(data: { name: string, ipAddress: string, password: string }) {
    if (!await checkAdmin()) return { error: "Acesso negado." };

    try {
        await db.insert(ipServer).values({
            name: data.name,
            ipAddress: data.ipAddress,
            password: data.password,
            isActive: true // Cria já ativado por padrão
        });

        revalidatePath("/admin-new");
        notifyAdminUpdated({ type: "admin:server-created" });
        return { success: true };
    } catch {
        return { error: "Erro ao criar servidor." };
    }
}

// 2. EDITAR SERVIDOR (Nome, IP, Senha ou Status)
export async function updateServerAction(id: number, data: { name?: string, ipAddress?: string, password?: string, isActive?: boolean }) {
    if (!await checkAdmin()) return { error: "Acesso negado." };

    try {
        await db.update(ipServer)
            .set(data)
            .where(eq(ipServer.id, id));

        revalidatePath("/admin-new");
        notifyAdminUpdated({ type: "admin:server-updated", id });
        return { success: true };
    } catch {
        return { error: "Erro ao atualizar servidor." };
    }
}

// 3. DELETAR (Caso precise limpar a lista)
export async function deleteServerAction(id: number) {
    if (!await checkAdmin()) return { error: "Acesso negado." };
    
    await db.delete(ipServer).where(eq(ipServer.id, id));
    revalidatePath("/admin-new");
    notifyAdminUpdated({ type: "admin:server-deleted", id });
    return { success: true };
}

// 4. LISTAR TODOS (Para o painel do Admin)
export async function getAllServersAction(): Promise<IpServer[]> {
    if (!await checkAdmin()) return [];
    return await db.select().from(ipServer);
}
