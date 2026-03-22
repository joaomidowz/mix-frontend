// src/components/player/leaderboard-stats.tsx
'use client'

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Target } from "lucide-react";
import { SteamLeaderboardPlayer } from "@/app/types";

type LeaderboardPlayer = SteamLeaderboardPlayer & {
    isAvailableNow?: boolean;
};

function getTopRowClass(index: number) {
    if (index === 0) return "bg-yellow-500/6";
    if (index === 1) return "bg-zinc-100/[0.03]";
    if (index === 2) return "bg-amber-700/8";
    return "";
}

export function LeaderboardStats({ players }: { players: LeaderboardPlayer[] }) {
    const router = useRouter();
    const [view, setView] = useState<"available" | "all">("available");

    const visiblePlayers = useMemo(() => {
        if (view === "all") return players;
        return players.filter((player) => player.isAvailableNow);
    }, [players, view]);

    return (
        <div className="w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-md">
            <div className="flex items-center justify-between gap-4 border-b border-zinc-800 bg-black/30 px-4 py-3">
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                    {view === "available" ? "Disponiveis agora" : "Todos os operadores"}
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1">
                    <button
                        onClick={() => setView("available")}
                        className={`rounded-lg px-3 py-1 text-[10px] font-black uppercase tracking-widest transition-colors ${
                            view === "available"
                                ? "bg-emerald-500 text-black"
                                : "text-zinc-500 hover:text-zinc-200"
                        }`}
                    >
                        Disponiveis agora
                    </button>
                    <button
                        onClick={() => setView("all")}
                        className={`rounded-lg px-3 py-1 text-[10px] font-black uppercase tracking-widest transition-colors ${
                            view === "all"
                                ? "bg-zinc-100 text-black"
                                : "text-zinc-500 hover:text-zinc-200"
                        }`}
                    >
                        Todos
                    </button>
                </div>
            </div>
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b border-zinc-800 bg-black/40">
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Pos</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Operador</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">MMR</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">W / L</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Winrate</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Streak</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                    {visiblePlayers.map((player, index) => {
                        const matchesPlayed = player.matchesPlayed ?? 0;
                        const winrate = matchesPlayed > 0 
                            ? Math.round(((player.wins || 0) / matchesPlayed) * 100) 
                            : 0;
                        const currentStreak = player.currentStreak ?? 0;

                        return (
                            <tr
                                key={player.id}
                                onClick={() => router.push(`/player/${player.id}`)}
                                className={`cursor-pointer transition-colors group hover:bg-white/[0.02] ${getTopRowClass(index)}`}
                            >
                                <td className="px-6 py-5">
                                    <span className={`font-mono text-sm ${index < 3 ? 'text-yellow-500 font-bold' : 'text-zinc-600'}`}>
                                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                                    </span>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <img src={player.avatarUrl || "/placeholder.png"} className={`w-10 h-10 rounded-xl border shadow-lg ${index < 3 ? 'border-yellow-500/50' : 'border-zinc-700'}`} alt="" />
                                            {index === 0 && <div className="absolute -top-1 -right-1 bg-yellow-500 w-3 h-3 rounded-full border-2 border-zinc-900" />}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="font-bold text-white group-hover:text-yellow-500 transition-colors truncate">
                                                {player.name}
                                            </div>
                                            {player.isAvailableNow && (
                                                <div className="text-[9px] font-black uppercase tracking-widest text-emerald-400">
                                                    Disponivel agora
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-center">
                                    <div className="inline-flex items-center gap-2 bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full border border-yellow-500/20">
                                        <Target size={12} />
                                        <span className="text-sm font-black">{player.mmr}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-center font-mono text-xs">
                                    <span className="text-emerald-500">{player.wins ?? 0}</span>
                                    <span className="text-zinc-700 mx-1">/</span>
                                    <span className="text-red-500">{player.losses ?? 0}</span>
                                </td>
                                <td className="px-6 py-5 text-center">
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="text-xs font-bold text-zinc-300">{winrate}%</div>
                                        <div className="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full ${winrate >= 50 ? 'bg-emerald-500' : 'bg-red-500'}`} 
                                                style={{ width: `${winrate}%` }} 
                                            />
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-center">
                                    {currentStreak >= 2 ? (
                                        <div className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-orange-300">
                                            <span>🔥</span>
                                            <span>W{currentStreak}</span>
                                        </div>
                                    ) : (
                                        <span className="text-[10px] font-mono uppercase text-zinc-600">Frio</span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}

                    {visiblePlayers.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-6 py-12 text-center">
                                <div className="text-sm font-mono uppercase text-zinc-500">
                                    Nenhum operador disponivel agora
                                </div>
                                <div className="mt-2 text-xs text-zinc-600">
                                    Troque para "Todos" para ver o ranking completo.
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
