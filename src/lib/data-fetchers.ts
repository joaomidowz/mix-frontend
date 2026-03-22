import { db } from "@/lib/db";
import { Queue, steamPlayer, steamMatches, steamMatchPlayers } from "@/db/schema";
import { eq, and, inArray, desc } from "drizzle-orm";
import { MatchWithPlayers } from "@/app/types/index";
import { pruneExpiredQueueEntries } from "@/lib/queue-maintenance";

// 1. BUSCA DADOS DA FILA (Quem está esperando)
export async function getQueueData() {
  await pruneExpiredQueueEntries();

  const queue = await db
    .select({
      id: steamPlayer.id,
      name: steamPlayer.name,
      avatarUrl: steamPlayer.avatarUrl,
      mmr: steamPlayer.mmr,
      joinedAt: Queue.joinedAt,
    })
    .from(Queue)
    .innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id))
    .orderBy(Queue.joinedAt);
  
  return queue;
}

// 2. VERIFICA SE O USUÁRIO ESTÁ EM PARTIDA (Para o botão de Voltar/Aceitar)
export async function getActiveMatchForUser(userId: string) {
  const result = await db
    .select({
      match: steamMatches,
      playerEntry: steamMatchPlayers,
    })
    .from(steamMatchPlayers)
    .innerJoin(steamMatches, eq(steamMatchPlayers.matchId, steamMatches.id))
    .where(and(
      eq(steamMatchPlayers.playerId, userId),
      inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE'])
    ))
    .limit(1)
    .get();

  return result || null;
}

// 3. BUSCA TODOS OS JOGADORES (Para Leaderboard/Lista "Bonitinha")
// Ordenado por MMR (do maior para o menor)
export async function getAllPlayers() {
  const players = await db
    .select()
    .from(steamPlayer)
    .orderBy(desc(steamPlayer.mmr)); // Maior MMR primeiro

  return players;
}

// 4. HISTÓRICO POR JOGADOR (Para o Perfil)
// Busca apenas as partidas finalizadas que o jogador específico participou
export async function getPlayerHistory(playerId: string, limit: number = 20) {
  const historyData = await db
    .select({
        match: steamMatches,
        // Podemos selecionar dados do player na partida se precisarmos (ex: K/D no futuro)
    })
    .from(steamMatches)
    .innerJoin(steamMatchPlayers, eq(steamMatches.id, steamMatchPlayers.matchId))
    .where(and(
        eq(steamMatchPlayers.playerId, playerId),
        eq(steamMatches.status, 'FINISHED')
    ))
    .orderBy(desc(steamMatches.finishedAt))
    .limit(limit);

  // Formata para o tipo MatchWithPlayers
  const history: MatchWithPlayers[] = historyData.map(({ match }) => ({
      ...match,
      status: "FINISHED",
      mode: match.mode || "5v5",
      players: [] // Não precisamos carregar todos os players aqui para não pesar
  })) as MatchWithPlayers[];

  return history;
}

// No seu src/lib/data-fetchers.ts adicione/atualize:



export async function getGlobalHistory(limit: number = 30) {
    const matchesData = await db
        .select()
        .from(steamMatches)
        .where(eq(steamMatches.status, 'FINISHED'))
        .orderBy(desc(steamMatches.finishedAt))
        .limit(limit);

    return await Promise.all(matchesData.map(async (match) => {
        const players = await db.select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl,
            mmr: steamPlayer.mmr,
            team: steamMatchPlayers.team,
            isCaptain: steamMatchPlayers.isCaptain,
            hasAccepted: steamMatchPlayers.hasAccepted,
            mmrDelta: steamMatchPlayers.mmrDelta
        })
        .from(steamMatchPlayers)
        .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
        .where(eq(steamMatchPlayers.matchId, match.id));

        return {
            ...match,
            mode: match.mode || "5v5",
            players
        } as MatchWithPlayers;
    }));
}

export async function getPlayerHistoryWithResult(playerId: string) {
  const historyData = await db
    .select({ match: steamMatches })
    .from(steamMatches)
    .innerJoin(steamMatchPlayers, eq(steamMatches.id, steamMatchPlayers.matchId))
    .where(and(
        eq(steamMatchPlayers.playerId, playerId),
        eq(steamMatches.status, 'FINISHED')
    ))
    .orderBy(desc(steamMatches.finishedAt));

  return await Promise.all(historyData.map(async ({ match }) => {
      const players = await db.select({
          id: steamPlayer.id,
          name: steamPlayer.name,
          avatarUrl: steamPlayer.avatarUrl,
          mmr: steamPlayer.mmr,
          team: steamMatchPlayers.team,
          mmrDelta: steamMatchPlayers.mmrDelta, 
          isCaptain: steamMatchPlayers.isCaptain,
          hasAccepted: steamMatchPlayers.hasAccepted // <--- CAMPO ADICIONADO PARA CORRIGIR O ERRO
      })
      .from(steamMatchPlayers)
      .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
      .where(eq(steamMatchPlayers.matchId, match.id));

      return { 
          ...match, 
          status: "FINISHED", 
          mode: match.mode || "RANDOM", // Garante que não seja null
          players 
      } as MatchWithPlayers;
  }));
}
