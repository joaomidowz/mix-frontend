import { HeaderNav } from "@/components/layout/header-nav";
import { ServerStatusBar } from "@/components/dashboard/server-status-bar";
import { MatchesShowcase } from "@/components/player/matches-showcase";
import { QueuePanel } from "@/components/home/queue-panel";
import { fetchBackendJsonOrDefault } from "@/lib/backend-api";
import { getSystemStats } from "@/lib/dashboard-service";
import { getFrontendSession } from "@/lib/frontend-session";
import { MatchWithPlayers, QueueData } from "@/app/types/index";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function QueuePage() {
    const [session, { data: queueData }, publicMatches, stats] = await Promise.all([
        getFrontendSession(),
        fetchBackendJsonOrDefault<{ data: QueueData[]; count: number }>("/queue", { data: [], count: 0 }),
        fetchBackendJsonOrDefault<MatchWithPlayers[]>("/matches/public", []),
        getSystemStats(),
    ]);

    if (!session.authenticated || !session.user) {
        redirect("/");
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 relative overflow-hidden">

            {/* Background */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-zinc-900/40 via-black to-black -z-10" />
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-20 pointer-events-none" />

            <div className="max-w-7xl mx-auto space-y-8 relative z-10">

                <HeaderNav user={{
                    id: session.user.id,
                    name: session.user.name,
                    image: session.user.avatarUrl,
                }} />

                <ServerStatusBar
                    queueCount={queueData.length}
                    activeMatches={stats.activeMatches}
                    isVargasQueuing={stats.isVargasQueuing}
                    isVargasInGame={stats.isVargasInGame}
                />

                {/* GRID PRINCIPAL */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* COLUNA ESQUERDA (2/3): AÇÃO DE FILA + LISTA DE QUEM TA NA FILA */}
                    <QueuePanel initialQueue={queueData} currentUserId={session.user.id} />

                    {/* COLUNA DIREITA (1/3): MURAL DE JOGOS (NOVO) */}
                    <div className="lg:col-span-1 border-l border-zinc-800/50 pl-8 hidden lg:block">
                        <div className="sticky top-8">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-zinc-500 font-black italic text-xl uppercase tracking-tighter">
                                    MIX <span className="text-white">TV</span>
                                </h3>
                                <div className="text-[10px] border border-zinc-800 px-2 py-1 rounded text-zinc-500">
                                    {publicMatches.length} JOGOS
                                </div>
                            </div>

                            {/* O COMPONENTE NOVO AQUI */}
                            <MatchesShowcase matches={publicMatches}
                                userMatchId={null} />
                        </div>
                    </div>
                </div>

            </div>
        </main>
    );
}
