// src/components/match/general-match-history.tsx
import { MatchWithPlayers } from "@/app/types/index";
import { GeneralMatchHistoryCard } from "./general-match-history-card";

export function GeneralMatchHistory({ matches }: { matches: MatchWithPlayers[] }) {
    if (matches.length === 0) {
        return (
            <div className="text-zinc-500 text-xs italic text-center py-12">
                Nenhuma operação registrada no arquivo...
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {matches.map(m => (
                <GeneralMatchHistoryCard key={m.id} match={m} />
            ))}
        </div>
    );
}