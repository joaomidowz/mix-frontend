import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers, steamPlayer, steamMatchVeto } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getMatchData(matchId: string) {
  // 1. Busca a partida
  const match = await db.select().from(steamMatches).where(eq(steamMatches.id, matchId)).get();
  
  if (!match) return null;

  // 2. Busca os jogadores e seus detalhes
  const players = await db
    .select({
      steamId: steamPlayer.id,
      name: steamPlayer.name,
      avatar: steamPlayer.avatarUrl,
      team: steamMatchPlayers.team,
      isCaptain: steamMatchPlayers.isCaptain,
    })
    .from(steamMatchPlayers)
    .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
    .where(eq(steamMatchPlayers.matchId, matchId));

    const vetoHistory = await db
        .select({ mapName: steamMatchVeto.mapName })
        .from(steamMatchVeto)
        .where(eq(steamMatchVeto.matchId, matchId));

  return { 
        match, 
        players, 
        vetoBans: vetoHistory.map(v => v.mapName) // Retorna array de strings: ['de_mirage', 'de_nuke']
    }
}