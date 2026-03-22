'use client'

import { MatchWithPlayers } from "@/app/types/index";
import Link from "next/link";

export function PublicMatchesList({ matches }: { matches: MatchWithPlayers[] }) {
    if (matches.length === 0) {
        return (
            <div className="w-full h-full min-h-[300px] border border-zinc-800 border-dashed rounded-xl flex flex-col items-center justify-center text-zinc-600 gap-2 bg-zinc-900/20">
                <span className="text-2xl grayscale opacity-50">💤</span>
                <span className="text-xs font-mono uppercase tracking-widest">Sem partidas no momento</span>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4">
            {matches.map((match) => {
                const isLive = match.status === 'LIVE';
                const isVeto = match.status === 'VETO';
                const isAccepting = match.status === 'ACCEPTING';

                return (
                    <div key={match.id} className={`relative p-4 rounded-xl border flex justify-between items-center ${isLive ? 'bg-zinc-900/80 border-emerald-500/30' : 'bg-zinc-900/40 border-zinc-800'}`}>
                        
                        {/* Status Badge */}
                        <div className="absolute top-0 left-0 px-2 py-0.5 rounded-br-lg text-[9px] font-bold uppercase tracking-wider bg-black/40 border-b border-r border-white/10 text-zinc-400">
                            {match.status}
                        </div>

                        <div className="flex flex-col gap-1 mt-2">
                            <div className="flex items-center gap-3">
                                <span className="font-black text-yellow-500 uppercase text-sm w-24 truncate text-right">{match.team1Name}</span>
                                <span className="text-zinc-600 font-black text-xs">VS</span>
                                <span className="font-black text-blue-500 uppercase text-sm w-24 truncate text-left">{match.team2Name}</span>
                            </div>
                            <span className="text-[10px] text-zinc-500 font-mono text-center">
                                {match.map || "Map Vote"}
                            </span>
                        </div>

                        <div>
                            {isLive ? (
                                <Link href={`/lobby/${match.id}`} className="bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold px-3 py-1.5 rounded animate-pulse">
                                    ASSISTIR
                                </Link>
                            ) : (
                                <span className="text-zinc-600 text-[10px] font-mono">EM BREVE</span>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}