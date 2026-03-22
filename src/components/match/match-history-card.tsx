// src/components/match/user-match-history-card.tsx
import { MatchWithPlayers } from "@/app/types/index";

interface UserMatchHistoryCardProps {
    match: MatchWithPlayers;
    userId: string;
}

export function UserMatchHistoryCard({ match, userId }: UserMatchHistoryCardProps) {
    const winner = match.winnerTeam;
    const playerStats = match.players.find(p => p.id === userId);
    const userResult = (playerStats?.team === winner) ? 'WIN' : 'LOSS';
    const delta = playerStats?.mmrDelta || 0;

    return (
        <div className={`relative overflow-hidden rounded-xl border p-4 transition-all bg-zinc-900/40 ${
            userResult === 'WIN' ? 'border-emerald-500/30' : 'border-red-500/30'
        }`}>
            <div className="flex items-center justify-between relative z-10">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                            userResult === 'WIN' ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'
                        }`}>
                            {userResult}
                        </span>
                        <span className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest">
                            {match.map || 'MIRAGE'}
                        </span>
                    </div>
                    <div className="text-sm font-bold text-white">
                        {match.team1Name} <span className="text-zinc-600 px-1">{match.scoreA}x{match.scoreB}</span> {match.team2Name}
                    </div>
                </div>

                <div className="text-right">
                    <div className={`text-lg font-black font-mono ${delta >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                        {delta >= 0 ? `+${delta}` : delta}
                    </div>
                    <div className="text-[9px] text-zinc-600 uppercase font-bold tracking-tighter">
                        PONTOS MMR
                    </div>
                </div>
            </div>
        </div>
    );
}