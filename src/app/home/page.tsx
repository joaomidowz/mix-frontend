import { auth } from "@/auth/auth";
import { db } from "@/lib/db";
import { Queue, steamMatches, steamMatchPlayers, steamPlayer } from "@/db/schema";
import { eq, inArray, desc, and, or } from "drizzle-orm";
import { redirect } from "next/navigation";
import { isMonitoredPlayerInActiveMatch, isMonitoredPlayerQueuing } from "@/lib/dashboard-service";

// Componentes
import { HeaderNav } from "@/components/layout/header-nav";
import { ServerStatusBar } from "@/components/dashboard/server-status-bar";
import { QueueActionCard } from "@/components/dashboard/queue-action-card";
import { QueueList } from "@/components/queue/queue-list";
import { ReadyCheckModal } from "@/components/game/ready-check-modal"; // O Modal de Aceitar
import { MatchesShowcase } from "@/components/player/matches-showcase"; // O Novo Componente
import { MatchWithPlayers } from "@/app/types/index";

export const dynamic = 'force-dynamic';

export default async function QueuePage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/");
    }

    const userId = session.user.id;

    // 1. Busca Dados Gerais (Fila e Jogos Ativos)
    const queueData = await db
        .select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl,
            mmr: steamPlayer.mmr,
            currentStreak: steamPlayer.currentStreak,
            isSub: steamPlayer.isSub,
            joinedAt: Queue.joinedAt
        })
        .from(Queue)
        .innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id))
        .orderBy(Queue.joinedAt);

    const [activeMatchesCount, isVargasQueuing, isVargasInGame] = await Promise.all([
        db.$count(steamMatches, or(
            eq(steamMatches.status, 'VETO'),
            eq(steamMatches.status, 'LIVE')
        )),
        isMonitoredPlayerQueuing(),
        isMonitoredPlayerInActiveMatch()
    ]);

    // 2. VERIFICA SE O USUÁRIO TEM UMA PARTIDA PENDENTE (CRÍTICO)
    // Faz um join entre Players da Partida e Partidas para achar ONDE você está
    const myMatchData = await db
        .select({
            match: steamMatches,
            playerStatus: steamMatchPlayers
        })
        .from(steamMatchPlayers)
        .innerJoin(steamMatches, eq(steamMatchPlayers.matchId, steamMatches.id))
        .where(and(
            eq(steamMatchPlayers.playerId, userId),
            inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE'])
        ))
        .limit(1)
        .get();

    // Se já estiver LIVE ou VETO, redireciona direto pro Lobby para não travar na home
    if (myMatchData && (myMatchData.match.status === 'LIVE' || myMatchData.match.status === 'VETO')) {
        redirect(`/lobby/${myMatchData.match.id}`);
    }

    // 3. Busca TODAS as partidas públicas para o mural lateral
    const publicMatchesData = await db
        .select()
        .from(steamMatches)
        .where(inArray(steamMatches.status, ['ACCEPTING', 'VETO', 'LIVE', 'SCHEDULED']))
        .orderBy(desc(steamMatches.createdAt));

    // Formata para o componente visual (mockando players pois só precisamos do status/nomes)
    const publicMatches: MatchWithPlayers[] = publicMatchesData.map(m => ({
        ...m,
        status: m.status || "SCHEDULED",
        mode: m.mode || "5v5",
        players: []
    } as MatchWithPlayers));

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 relative overflow-hidden">

            {/* Background */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-zinc-900/40 via-black to-black -z-10" />
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-20 pointer-events-none" />

            {/* --- O MODAL QUE VAI APARECER NA TELA DO PLAYER --- */}
            <ReadyCheckModal/>

            <div className="max-w-7xl mx-auto space-y-8 relative z-10">

                <HeaderNav user={session.user} />

                <ServerStatusBar
                    queueCount={queueData.length}
                    activeMatches={activeMatchesCount}
                    isVargasQueuing={isVargasQueuing}
                    isVargasInGame={isVargasInGame}
                />

                {/* GRID PRINCIPAL */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* COLUNA ESQUERDA (2/3): AÇÃO DE FILA + LISTA DE QUEM TA NA FILA */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Botão Gigante */}
                        <div className="h-[280px]">
                            <QueueActionCard
                                initialQueue={queueData}
                                userId={userId}
                            />
                        </div>

                        {/* Lista de quem está na fila */}
                        <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-xl p-6">
                            <div className="flex items-center gap-2 mb-6">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                <h3 className="text-zinc-400 font-mono text-xs uppercase tracking-widest">
                                    Jogadores na Fila ({queueData.length})
                                </h3>
                            </div>
                            <QueueList
                                queueData={queueData}
                                currentUserId={userId}
                            />
                        </div>
                    </div>

                    {/* COLUNA DIREITA (1/3): MURAL DE JOGOS (NOVO) */}
                    <div className="lg:col-span-1 border-l border-zinc-800/50 pl-8 hidden lg:block">
                        <div className="sticky top-8">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-zinc-500 font-black italic text-xl uppercase tracking-tighter">
                                    VARGAS <span className="text-white">TV</span>
                                </h3>
                                <div className="text-[10px] border border-zinc-800 px-2 py-1 rounded text-zinc-500">
                                    {publicMatches.length} JOGOS
                                </div>
                            </div>

                            {/* O COMPONENTE NOVO AQUI */}
                            <MatchesShowcase matches={publicMatches}
                                userMatchId={myMatchData?.match.id} />
                        </div>
                    </div>
                </div>

            </div>
        </main>
    );
}
