// src/app/lobby/[id]/page.tsx
import { db } from "@/lib/db";
import { steamMatches, steamMatchPlayers, steamPlayer, steamMatchVeto } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { MatchInterface } from "@/components/match/match-interface";
import Link from "next/link";
import { MatchData, MatchPlayer, MatchVetoEntry } from "@/app/types";
import { getFrontendSession } from "@/lib/frontend-session";

export const dynamic = 'force-dynamic';

export default async function MatchLobbyPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getFrontendSession();
    if (!session.authenticated || !session.user?.id) redirect("/");

    const { id: matchId } = await params; 

    // 1. Busca Unificada: Trazendo MMR com Inner Join
    const [matchData, players, vetoHistory] = await Promise.all([
        db.select().from(steamMatches).where(eq(steamMatches.id, matchId)).get(),
        db.select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl,
            mmr: steamPlayer.mmr, // Garantindo o MMR aqui
            team: steamMatchPlayers.team,
            isCaptain: steamMatchPlayers.isCaptain,
            hasAccepted: steamMatchPlayers.hasAccepted,
            isSubstitute: steamMatchPlayers.isSubstitute,
            replacedPlayerId: steamMatchPlayers.replacedPlayerId,
            isAdmin: steamPlayer.isAdmin
        })
        .from(steamMatchPlayers)
        .innerJoin(steamPlayer, eq(steamMatchPlayers.playerId, steamPlayer.id))
        .where(eq(steamMatchPlayers.matchId, matchId)),
        db.select().from(steamMatchVeto)
          .where(eq(steamMatchVeto.matchId, matchId))
          .orderBy(asc(steamMatchVeto.pickOrder))
    ]);
    
    if (!matchData) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500 font-mono">PARTIDA NÃO ENCONTRADA.</div>;

    const match: MatchData = {
        ...matchData,
        status: matchData.status || "SCHEDULED",
        mode: matchData.mode || "RANDOM"
    };

    const currentUserId = session.user.id;
    const currentUserInMatch = players.find(p => p.id === currentUserId);
    
    let isGlobalAdmin = false;
    if (currentUserInMatch) {
        isGlobalAdmin = currentUserInMatch.isAdmin || false;
    } else {
        const adminCheck = await db.select().from(steamPlayer).where(eq(steamPlayer.id, currentUserId)).get();
        isGlobalAdmin = adminCheck?.isAdmin || false;
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 flex flex-col items-center bg-[url('/grid.svg')] bg-fixed bg-center">
            <div className="max-w-6xl w-full space-y-8">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                    <Link href="/home" className="text-xs font-bold bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800 hover:border-yellow-500 transition">Voltar para o Site</Link>
                    <div className="text-center flex flex-col">
                        <h1 className="text-2xl font-black text-yellow-500 italic tracking-tighter">VARGAS LOBBY</h1>
                        <p className="text-xs font-mono text-zinc-500">MATCH ID: {matchId.substring(0,8)}</p>
                    </div>
                    {isGlobalAdmin && <Link href="/admin-new" className="bg-red-500/10 text-red-500 text-[10px] font-bold px-2 py-1 rounded border border-red-500/30">ADMIN MODE</Link>}
                </div>

                <MatchInterface 
                    match={match}
                    players={players as MatchPlayer[]}
                    currentUserId={currentUserId}
                    userTeam={currentUserInMatch?.team || null}
                    isCaptain={currentUserInMatch?.isCaptain || false}
                    isAdmin={isGlobalAdmin}
                    vetoHistory={vetoHistory as MatchVetoEntry[]}
                />
            </div>
        </main>
    );
}
