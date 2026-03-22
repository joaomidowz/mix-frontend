'use client'

import { useState } from "react";
import { GeneralMatchHistory } from "@/components/match/general-match-history";
import { LeaderboardStats } from "@/components/player/leaderboard-stats";
import { MatchWithPlayers, SteamLeaderboardPlayer } from "@/app/types";
import { History, Trophy } from "lucide-react";

interface AdminStatsTabsProps {
    history: MatchWithPlayers[];
    players: SteamLeaderboardPlayer[];
}

export function AdminStatsTabs({ history, players }: AdminStatsTabsProps) {
    const [activeTab, setActiveTab] = useState<'history' | 'leaderboard'>('history');

    return (
        <div className="space-y-6">
            <div className="flex p-1 bg-zinc-900 rounded-xl w-fit border border-zinc-800">
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                        activeTab === 'history' 
                        ? 'bg-zinc-800 text-white shadow-lg' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                    <History size={16} />
                    Histórico
                </button>
                <button
                    onClick={() => setActiveTab('leaderboard')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                        activeTab === 'leaderboard' 
                        ? 'bg-zinc-800 text-white shadow-lg' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                    <Trophy size={16} />
                    Leaderboard
                </button>
            </div>

            <div className="bg-zinc-900/20 rounded-2xl border border-zinc-800/50 p-4 min-h-[400px]">
                {activeTab === 'history' ? (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <GeneralMatchHistory matches={history} />
                    </div>
                ) : (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <LeaderboardStats players={players} />
                    </div>
                )}
            </div>
        </div>
    );
}
