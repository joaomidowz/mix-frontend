import { getAllPlayers, getQueueData } from "@/lib/data-fetchers";
import { LeaderboardStats } from "@/components/player/leaderboard-stats";
import { HeaderNav } from "@/components/layout/header-nav";
import { Trophy, History } from "lucide-react";
import { getFrontendSession } from "@/lib/frontend-session";

export const dynamic = 'force-dynamic';

export default async function MatchesPage() {
    const session = await getFrontendSession();

    const [playersData, queueData] = await Promise.all([
        getAllPlayers(),
        getQueueData()
    ]);
    const availableNowIds = new Set(queueData.map((player) => player.id));

    const safePlayers = playersData.map(p => ({
        ...p,
        wins: p.wins ?? 0,
        losses: p.losses ?? 0,
        matchesPlayed: p.matchesPlayed ?? 0,
        mmr: p.mmr ?? 1000,
        currentStreak: p.currentStreak ?? 0,
        bestStreak: p.bestStreak ?? 0,
        isAvailableNow: availableNowIds.has(p.id)
    }));

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 bg-[url('/grid.svg')] bg-fixed bg-center">
            <div className="max-w-5xl mx-auto space-y-12">

                <HeaderNav user={session.user ? {
                    id: session.user.id,
                    name: session.user.name,
                    image: session.user.avatarUrl,
                } : null} />

                {/* Título Principal */}
                <div>
                    <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-white flex items-center gap-3">
                        <History className="text-yellow-500" size={36} />
                        Leaderboard
                    </h1>
                    <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest mt-2">
                        Status da Temporada
                    </p>
                </div>

                {/* === SEÇÃO 1: RANKING COMPLETO (TODOS OS JOGADORES) === */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                        <h2 className="text-2xl font-black uppercase tracking-widest text-white flex items-center gap-3">
                            <Trophy size={28} className="text-yellow-500" />
                            Leaderboard Geral
                        </h2>
                        <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest bg-zinc-900/50 px-3 py-1 rounded-full border border-zinc-800">
                            {queueData.length} Disponiveis Agora
                        </div>
                    </div>

                    <LeaderboardStats players={safePlayers} />
                </section>

            </div>
        </main>
    );
}
