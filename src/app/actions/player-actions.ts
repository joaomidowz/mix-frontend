'use server'

import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function acceptMatchAction(matchId: string, playerId: string) {
  if (!matchId || !playerId) return;

  try {
    // 1. Marca que o jogador aceitou
    await db.update(steamMatchPlayers)
      .set({ hasAccepted: true })
      .where(and(
         eq(steamMatchPlayers.matchId, matchId),
         eq(steamMatchPlayers.playerId, playerId)
      ));

    // 2. Verifica se FALTA alguém aceitar
    const allPlayers = await db.select()
        .from(steamMatchPlayers)
        .where(eq(steamMatchPlayers.matchId, matchId));

    const pending = allPlayers.filter(p => !p.hasAccepted);

    // 3. Se ninguem estiver pendente, VAI PARA O VETO!
    if (pending.length === 0) {
      console.log("Todos aceitaram! Iniciando VETO...");
      
      await db.update(steamMatches)
        .set({ status: "VETO" }) // <--- MUDANÇA AQUI: Vai para VETO, não LIVE
        .where(eq(steamMatches.id, matchId));
    }

    revalidatePath("/");
    return { success: true };

  } catch (error) {
    console.error("Erro no aceite:", error);
    return { success: false };
  }
}