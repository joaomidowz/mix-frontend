'use client'

import Link from "next/link";

interface Player {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    mmr: number | null;
    wins: number;
    matchesPlayed: number;
}

export function LeaderboardTable({ players }: { players: Player[] }) {
    return (
        <div className="w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-sm">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b border-zinc-800 bg-black/20">
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500">Pos</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500">Operador</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-center">MMR</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-center">Vitórias</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-right">Ação</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                    {players.map((player, index) => (
                        <tr key={player.id} className="hover:bg-white/[0.02] transition-colors group">
                            <td className="px-6 py-4 font-mono text-sm text-zinc-600">
                                #{index + 1}
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <img src={player.avatarUrl || ""} className="w-8 h-8 rounded-lg border border-zinc-700" alt="" />
                                    <span className="font-bold text-zinc-200 group-hover:text-yellow-500 transition-colors">
                                        {player.name}
                                    </span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded text-xs font-black border border-yellow-500/20">
                                    {player.mmr}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-center text-zinc-400 font-mono text-sm">
                                {player.wins}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <Link 
                                    href={`/profile/${player.id}`}
                                    className="text-[10px] font-bold text-zinc-500 hover:text-white border border-zinc-800 px-3 py-1.5 rounded-md transition"
                                >
                                    VER PERFIL
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}