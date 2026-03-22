import { db } from "@/lib/db";
import { steamPlayer } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
// 1. Importe a nova função que traz os players para lógica de Win/Loss
import { getPlayerHistoryWithResult } from "@/lib/data-fetchers"; 
// 2. Importe o componente específico de usuário
import { UserMatchHistory } from "@/components/match/user-match-history"; 
import { HeaderNav } from "@/components/layout/header-nav";
import { auth } from "@/auth/auth";

export const dynamic = 'force-dynamic';

export default async function PlayerProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await auth();

    // 1. Busca dados do Jogador
    const player = await db.select().from(steamPlayer).where(eq(steamPlayer.id, id)).get();
    if (!player) notFound();

    // 2. Busca Histórico Individual detalhado (com players internos)
    const history = await getPlayerHistoryWithResult(id);

    // Cálculo de Winrate
    const winrate = (player.matchesPlayed ?? 0) > 0 
        ? (((player.wins ?? 0) / (player.matchesPlayed ?? 0)) * 100).toFixed(1) 
        : "0";
    const matchesPlayed = player.matchesPlayed ?? 0;
    const currentStreak = player.currentStreak ?? 0;
    const bestStreak = player.bestStreak ?? 0;
    const mmr = player.mmr ?? 1000;
    const winrateValue = Number(winrate);

    const badges = [
        {
            id: "on-fire",
            icon: "🔥",
            title: "On Fire",
            description: "Streak atual de 2 ou mais vitórias.",
            earned: currentStreak >= 2
        },
        {
            id: "heat-check",
            icon: "☄️",
            title: "Heat Check",
            description: "Melhor streak da season chegou em 5.",
            earned: bestStreak >= 5
        },
        {
            id: "elite-mmr",
            icon: "🎯",
            title: "Elite MMR",
            description: "Atingiu 1200+ de MMR.",
            earned: mmr >= 1200
        },
        {
            id: "winrate",
            icon: "📈",
            title: "Winrate Forte",
            description: "60%+ de winrate com ao menos 10 partidas.",
            earned: matchesPlayed >= 10 && winrateValue >= 60
        },
        {
            id: "veteran",
            icon: "🛡️",
            title: "Veterano",
            description: "Jogou 25 ou mais partidas na season.",
            earned: matchesPlayed >= 25
        }
    ];

    return (
        <main className="min-h-screen bg-black text-zinc-100 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-10">
                <HeaderNav user={session?.user} />

                {/* HEADER DO PERFIL */}
                <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8 md:p-12">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                         <h1 className="text-9xl font-black italic uppercase tracking-tighter transform rotate-12">VARGAS</h1>
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                        <img 
                            src={player.avatarUrl || ""} 
                            className="w-32 h-32 md:w-40 md:h-40 rounded-3xl border-4 border-yellow-500 shadow-2xl shadow-yellow-500/20" 
                        />
                        <div className="text-center md:text-left space-y-4">
                            <div>
                                <h2 className="text-4xl md:text-6xl font-black italic text-white uppercase tracking-tighter">
                                    {player.name}
                                </h2>
                                <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest mt-1">
                                    Membro da Season Ativa • ID: {player.id.substring(0,8)}
                                </p>
                            </div>
                            
                            <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                <div className="bg-black/40 border border-zinc-800 px-4 py-2 rounded-xl text-center min-w-[100px]">
                                    <div className="text-2xl font-black text-yellow-500">{player.mmr}</div>
                                    <div className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">MMR</div>
                                </div>
                                <div className="bg-black/40 border border-zinc-800 px-4 py-2 rounded-xl text-center min-w-[100px]">
                                    <div className="text-2xl font-black text-white">{player.wins}</div>
                                    <div className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">Vitórias</div>
                                </div>
                                <div className="bg-black/40 border border-zinc-800 px-4 py-2 rounded-xl text-center min-w-[100px]">
                                    <div className="text-2xl font-black text-emerald-500">{winrate}%</div>
                                    <div className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">Taxa</div>
                                </div>
                                <div className="bg-black/40 border border-zinc-800 px-4 py-2 rounded-xl text-center min-w-[100px]">
                                    <div className="text-2xl font-black text-orange-400">{player.currentStreak ?? 0}</div>
                                    <div className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">Streak Atual</div>
                                </div>
                                <div className="bg-black/40 border border-zinc-800 px-4 py-2 rounded-xl text-center min-w-[100px]">
                                    <div className="text-2xl font-black text-orange-300">{player.bestStreak ?? 0}</div>
                                    <div className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">Melhor Streak</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CONTEÚDO PRINCIPAL */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-xl font-black italic uppercase tracking-tight text-white flex items-center gap-3">
                                <span className="w-8 h-px bg-yellow-500"></span>
                                Histórico de Combate
                            </h3>
                        </div>
                        
                        {/* 3. Aqui você usa o componente de histórico de usuário clicável e colorido */}
                        <UserMatchHistory matches={history} userId={id} />
                    </div>

                    {/* SIDEBAR DE INFO */}
                    <div className="space-y-6">
                        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6">
                            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Medalhas</h4>
                            <div className="grid grid-cols-1 gap-3">
                                {badges.map((badge) => (
                                    <div
                                        key={badge.id}
                                        className={`rounded-xl border p-4 transition-colors ${
                                            badge.earned
                                                ? "border-yellow-500/30 bg-yellow-500/8"
                                                : "border-zinc-800 bg-zinc-950/40 opacity-60 grayscale"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${
                                                badge.earned
                                                    ? "bg-yellow-500/15 text-yellow-400"
                                                    : "bg-zinc-900 text-zinc-600"
                                            }`}>
                                                {badge.icon}
                                            </div>
                                            <div className="min-w-0">
                                                <div className={`text-sm font-black uppercase tracking-wide ${
                                                    badge.earned ? "text-white" : "text-zinc-500"
                                                }`}>
                                                    {badge.title}
                                                </div>
                                                <div className="text-[10px] font-mono uppercase tracking-wide text-zinc-500">
                                                    {badge.description}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <p className="text-[10px] text-zinc-600 mt-4 text-center font-mono">Reseta ao fim da Season</p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
