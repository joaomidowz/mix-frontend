// src/components/player/matches-showcase/team-roster.tsx
import { MatchPlayer } from "@/app/types/index";

export function TeamRoster({ players }: { players: MatchPlayer[] }) {
    return (
        <div className="space-y-1.5">
            {players.length === 0 && <p className="text-[9px] text-zinc-600 px-1 italic font-mono">Vazio</p>}
            {players.map((p) => (
                <div key={p.id} className="flex items-center gap-2 text-[11px] text-zinc-300 bg-zinc-950/50 p-1.5 rounded border border-zinc-800/50 transition-colors hover:bg-zinc-900">
                    <img src={p.avatarUrl || "/placeholder.png"} className="w-4 h-4 rounded" alt="" />
                    <span className="truncate">{p.name}</span>
                </div>
            ))}
        </div>
    );
}