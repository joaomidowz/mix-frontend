import { db } from "@/lib/db";
import { Queue, steamPlayer, steamMatches, steamMatchPlayers } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function generateQueueTeams(
  adminSteamId: string,   
  panelaIds: string[]     
) {

  const queuePlayers = await db
    .select({
      id: steamPlayer.id,
      name: steamPlayer.name,
      isSub: steamPlayer.isSub,
      lastPlayed: steamPlayer.lastPlayed,
      joinedAt: Queue.joinedAt,
    })
    .from(Queue)
    .innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id));

  const teamAIds = [adminSteamId, ...panelaIds];
  let challengers = queuePlayers.filter(p => !teamAIds.includes(p.id));

  // (Sua lógica de ordenação SUB > TIME aqui...)
  challengers.sort((a, b) => {
    if (a.isSub && !b.isSub) return -1;
    if (!a.isSub && b.isSub) return 1;
    if (!a.lastPlayed && b.lastPlayed) return -1;
    if (a.lastPlayed && !b.lastPlayed) return 1;
    if (a.lastPlayed && b.lastPlayed) return a.lastPlayed.getTime() - b.lastPlayed.getTime();
    return (a.joinedAt?.getTime() || 0) - (b.joinedAt?.getTime() || 0);
  });

  const teamB_Candidates = challengers.slice(0, 5);
  if (teamB_Candidates.length < 1) throw new Error("Fila insuficiente"); // Ajuste para 5 depois
  const teamBIds = teamB_Candidates.map(p => p.id);

  const matchId = crypto.randomUUID();

  // === AQUI MUDA: DEFININDO CAPITÃO DO TIME B (ALEATÓRIO) ===
  const teamBRandomIndex = Math.floor(Math.random() * teamBIds.length);

  await db.transaction(async (tx) => {
    // Cria Match
    await tx.insert(steamMatches).values({
      id: matchId,
      mode: 'PANELA',
      status: 'ACCEPTING',
      team1Name: "Time Vargas",
      team2Name: "Desafiantes"
    });

    // === TIME A: VARGAS É CAPITÃO ===
    for (const pid of teamAIds) {
      await tx.insert(steamMatchPlayers).values({
        matchId, 
        playerId: pid, 
        team: 'TEAM_A', 
        hasAccepted: false,
        isCaptain: pid === adminSteamId // <--- SE FOR O VARGAS, É TRUE
      });
      await tx.delete(Queue).where(eq(Queue.playerId, pid));
    }

    // === TIME B: ALEATÓRIO É CAPITÃO ===
    teamBIds.forEach(async (pid, index) => {
      await tx.insert(steamMatchPlayers).values({
        matchId, 
        playerId: pid, 
        team: 'TEAM_B', 
        hasAccepted: false,
        isCaptain: index === teamBRandomIndex // <--- SE CAIR NO ÍNDICE SORTEADO, É TRUE
      });
      await tx.delete(Queue).where(eq(Queue.playerId, pid));
    });
  });

  return { matchId };
}