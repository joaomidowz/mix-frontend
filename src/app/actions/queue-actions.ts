'use server'

import { db } from "@/lib/db";
import { Queue, steamMatches, steamMatchPlayers, systemSettings } from "@/db/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth/auth";
import { createMatchFromQueue } from "./admin-actions";
import { notifyQueueUpdated, notifyUserUpdated } from "@/lib/realtime-notify";
import { pruneExpiredQueueEntries } from "@/lib/queue-maintenance";

// --- ENTRAR NA FILA ---
export async function joinQueueAction(userId: string) {
    const session = await auth();
    
    // 1. Segurança e Validação
    if (!session?.user?.id || session.user.id !== userId) {
        return { error: "Não autorizado." };
    }

    try {
        const expiredEntries = await pruneExpiredQueueEntries();
        if (expiredEntries.removedCount > 0) {
            notifyQueueUpdated({ type: "queue:expired-cleared", removedCount: expiredEntries.removedCount });
        }

        // 2. Verifica se já está na fila
        const inQueue = await db.select().from(Queue).where(eq(Queue.playerId, userId)).get();
        if (inQueue) return { message: "Você já está na fila." };

        // 3. Verifica se já está em partida
        const activeMatch = await db.select()
            .from(steamMatchPlayers)
            .innerJoin(steamMatches, eq(steamMatchPlayers.matchId, steamMatches.id))
            .where(and(
                eq(steamMatchPlayers.playerId, userId),
                inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE'])
            ))
            .get();

        if (activeMatch) return { error: "Você não pode entrar na fila enquanto está em partida!" };

        // 4. Insere na Fila (Ação Principal)
        await db.insert(Queue).values({
            playerId: userId,
            joinedAt: new Date()
        });

        // --- GATILHO DO MODO AUTOMÁTICO (NOVO) ---
        // Verifica se o modo está ativado nas configurações
        const autoSetting = await db.select().from(systemSettings).where(eq(systemSettings.key, 'auto_queue_enabled')).get();
        
        if (autoSetting?.value === 'true') {
            // Conta quantos jogadores temos na fila agora
            const queueCount = await db.select({ count: sql<number>`count(*)` }).from(Queue).get();
            
            // Se tiver 10 ou mais, o SISTEMA cria a partida
            if (queueCount && queueCount.count >= 10) {
                console.log("⚡ Auto Queue: 10 jogadores atingidos. Criando partida...");
                // Passamos 'true' no final para indicar que é gatilho do sistema (pula check de admin)
                await createMatchFromQueue('RANDOM', [], true);
            }
        }
        // -----------------------------------------

        revalidatePath("/");
        notifyQueueUpdated({ type: "queue:join", userId });
        notifyUserUpdated(userId, { type: "queue:join", userId });
        return { success: true };

    } catch (error) {
        console.error("Erro ao entrar na fila:", error);
        return { error: "Erro interno ao entrar na fila." };
    }
}

// --- SAIR DA FILA ---
export async function leaveQueueAction(userId: string) {
    const session = await auth();
    
    // Segurança
    if (!session?.user?.id || session.user.id !== userId) {
        return { error: "Não autorizado." };
    }

    try {
        await db.delete(Queue).where(eq(Queue.playerId, userId));
        revalidatePath("/");
        notifyQueueUpdated({ type: "queue:leave", userId });
        notifyUserUpdated(userId, { type: "queue:leave", userId });
        return { success: true };
    } catch (error) {
        console.error("Erro ao sair da fila:", error);
        return { error: "Erro ao sair da fila." };
    }
}
