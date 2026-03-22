'use server'

import { db } from "@/lib/db";
import { players, matches } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
// 👇 IMPORTAMOS TUDO DO SERVICE
import { 
    generateTeamsLogic, 
    processMatchResult, 
    saveTournamentStateService, 
    getTournamentStateService 
} from "@/app/services/tournament";

// --- CRUD PLAYERS ---
export async function addPlayer(formData: FormData) {
  const name = formData.get("name") as string;
  if (!name) return;
  await db.insert(players).values({ id: crypto.randomUUID(), name, rating: 3 });
  revalidatePath("/");
}

export async function deletePlayer(id: string) {
  await db.delete(players).where(eq(players.id, id));
  revalidatePath("/");
}

export async function toggleSubAction(id: string) {
    const player = await db.select().from(players).where(eq(players.id, id)).get();
    if (!player) return;
    await db.update(players).set({ isSub: !player.isSub }).where(eq(players.id, id));
    revalidatePath("/");
}

// --- MATCH ACTIONS ---
export async function deleteMatchAction(matchId: string) {
  await db.delete(matches).where(eq(matches.id, matchId));
  revalidatePath("/");
}

export async function resetSystemAction(password: string) {
    if (password !== "vargao") return { success: false, message: "Senha incorreta!" };
    await db.update(players).set({ wins: 0, losses: 0, currentStreak: 0, matchesPlayed: 0, lastPlayed: null });
    await db.delete(matches);
    revalidatePath("/");
    return { success: true, message: "Sistema resetado com sucesso!" };
}

// --- LÓGICA DE TORNEIO (USANDO OS SERVICES) ---

export async function generateTeamsAction(
  playerIds: string[], 
  lockedIds: string[] = [], 
  mode: 'RANDOM' | 'VS_VARGAS' | 'BRACKET' | '1V1' = 'RANDOM'
) {
    return await generateTeamsLogic(playerIds, lockedIds, mode);
}

export async function saveMatchResultAction(data: {
  team1Name: string, team2Name: string, score1: number, score2: number, mapName: string,
  team1Ids: string[], team2Ids: string[], roster1Names: string, roster2Names: string
}) {
    await processMatchResult(data);
    revalidatePath("/");
}

export async function saveTournamentStateAction(jsonState: string) {
    await saveTournamentStateService(jsonState);
    revalidatePath("/"); 
    revalidatePath("/admin");
}

export async function getTournamentStateAction() {
    return await getTournamentStateService();
}