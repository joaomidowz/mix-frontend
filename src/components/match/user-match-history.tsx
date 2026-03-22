// src/components/match/user-match-history.tsx
import { MatchWithPlayers } from "@/app/types/index";
import { UserMatchHistoryCard } from "./user-match-history-card"; // Importando o card específico

export function UserMatchHistory({ matches, userId }: { matches: MatchWithPlayers[], userId: string }) {
    if (matches.length === 0) {
        return (
            <div className="text-zinc-500 text-xs italic text-center py-12 border border-zinc-800 border-dashed rounded-2xl bg-zinc-900/20">
                Este operador ainda não entrou em combate...
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map(m => (
                <UserMatchHistoryCard key={m.id} match={m} userId={userId} />
            ))}
        </div>
    );
}