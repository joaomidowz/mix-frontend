// src/components/match/general-match-history-card.tsx
'use client'

import Link from "next/link";
import { useState } from "react";
import { MatchWithPlayers } from "@/app/types/index";
import { ChevronDown, ChevronUp } from "lucide-react";

function formatMatchMeta(match: MatchWithPlayers) {
    const referenceDate = match.finishedAt ?? match.createdAt;
    const dateLabel = referenceDate
        ? new Intl.DateTimeFormat("pt-BR", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).format(referenceDate)
        : "--";
    const timeLabel = referenceDate
        ? new Intl.DateTimeFormat("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        }).format(referenceDate)
        : "--:--";

    if (!match.createdAt || !match.finishedAt) {
        return `${dateLabel} • ${timeLabel} • -- min`;
    }

    const durationInMinutes = Math.max(
        1,
        Math.round((match.finishedAt.getTime() - match.createdAt.getTime()) / 60000)
    );

    return `${dateLabel} • ${timeLabel} • ${durationInMinutes} min`;
}

export function GeneralMatchHistoryCard({ match }: { match: MatchWithPlayers }) {
    const [isOpen, setIsOpen] = useState(false);
    const teamA = match.players
        .filter(p => p.team === 'TEAM_A')
        .sort((a, b) => Number(b.isCaptain ?? false) - Number(a.isCaptain ?? false));
    const teamB = match.players
        .filter(p => p.team === 'TEAM_B')
        .sort((a, b) => Number(b.isCaptain ?? false) - Number(a.isCaptain ?? false));
    const metaLabel = formatMatchMeta(match);

    return (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden transition-all">
            {/* Header Clicável */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
            >
                <div className="flex items-center gap-6 min-w-0">
                    <div className="text-left min-w-0">
                        <div className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-widest mb-1">
                            {match.map}
                        </div>
                        <div className="text-[10px] text-zinc-600 font-mono mb-2">
                            {metaLabel}
                        </div>
                        <div className="flex items-center gap-3 text-sm font-black italic uppercase">
                            <span className={`truncate ${match.winnerTeam === 'TEAM_A' ? 'text-yellow-500' : 'text-zinc-400'}`}>{match.team1Name}</span>
                            <span className="text-white text-base">{match.scoreA} : {match.scoreB}</span>
                            <span className={`truncate ${match.winnerTeam === 'TEAM_B' ? 'text-blue-500' : 'text-zinc-400'}`}>{match.team2Name}</span>
                        </div>
                    </div>
                </div>
                {isOpen ? <ChevronUp size={16} className="text-zinc-600" /> : <ChevronDown size={16} className="text-zinc-600" />}
            </button>

            {/* Detalhes dos Jogadores (Abre ao expandir) */}
            {isOpen && (
                <div className="p-4 border-t border-zinc-800 bg-black/40 grid grid-cols-2 gap-8 animate-in slide-in-from-top-2 duration-200">
                    {/* Lista Time A */}
                    <div className="space-y-2">
                        {teamA.map(p => (
                            <PlayerHistoryRow key={p.id} player={p} align="left" />
                        ))}
                    </div>
                    {/* Lista Time B */}
                    <div className="space-y-2">
                        {teamB.map(p => (
                            <PlayerHistoryRow key={p.id} player={p} align="right" />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function PlayerHistoryRow({
    player,
    align
}: {
    player: MatchWithPlayers["players"][number];
    align: "left" | "right";
}) {
    const hasDelta = player.mmrDelta !== null && player.mmrDelta !== undefined;
    const delta = player.mmrDelta ?? 0;
    const isPositive = delta >= 0;
    const avatarSrc = player.avatarUrl || "/placeholder.png";
    const deltaLabel = hasDelta ? (isPositive ? `+${delta}` : `${delta}`) : "--";
    const mmrBeforeLabel =
        player.mmrBefore !== null && player.mmrBefore !== undefined
            ? player.mmrBefore
            : player.mmr !== null && player.mmr !== undefined
                ? player.mmr
                : "--";
    const deltaClass = hasDelta
        ? isPositive
            ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10'
            : 'text-red-500 border-red-500/20 bg-red-500/10'
        : 'text-zinc-500 border-zinc-700 bg-zinc-900/60';

    if (align === "right") {
        return (
            <Link
                href={`/player/${player.id}`}
                className="flex items-center justify-between gap-3 text-[11px] bg-zinc-800/20 p-2 rounded border border-zinc-800/50 hover:border-zinc-600 hover:bg-zinc-800/40 transition-colors"
            >
                <span className={`font-mono font-black shrink-0 px-2 py-1 rounded border ${deltaClass}`}>
                    MMR {deltaLabel}
                </span>
                <div className="flex items-center gap-2 min-w-0">
                    <div className="text-right min-w-0">
                        <div className="font-bold text-zinc-300 uppercase truncate">{player.name}</div>
                        <div className="text-[9px] font-mono text-zinc-500">
                            MMR inicial: {mmrBeforeLabel}
                        </div>
                        {Boolean(player.isCaptain) && (
                            <div className="text-[9px] font-black text-yellow-500 uppercase tracking-wide">Capitão</div>
                        )}
                    </div>
                    <img src={avatarSrc} alt={player.name || "Player"} className="w-9 h-9 rounded-lg border border-zinc-700/70 shrink-0" />
                </div>
            </Link>
        );
    }

    return (
        <Link
            href={`/player/${player.id}`}
            className="flex items-center justify-between gap-3 text-[11px] bg-zinc-800/20 p-2 rounded border border-zinc-800/50 hover:border-zinc-600 hover:bg-zinc-800/40 transition-colors"
        >
            <div className="flex items-center gap-2 min-w-0">
                <img src={avatarSrc} alt={player.name || "Player"} className="w-9 h-9 rounded-lg border border-zinc-700/70 shrink-0" />
                <div className="min-w-0">
                    <div className="font-bold text-zinc-300 uppercase truncate">{player.name}</div>
                    <div className="text-[9px] font-mono text-zinc-500">
                        MMR inicial: {mmrBeforeLabel}
                    </div>
                    {Boolean(player.isCaptain) && (
                        <div className="text-[9px] font-black text-yellow-500 uppercase tracking-wide">Capitão</div>
                    )}
                </div>
            </div>
            <span className={`font-mono font-black shrink-0 px-2 py-1 rounded border ${deltaClass}`}>
                MMR {deltaLabel}
            </span>
        </Link>
    );
}
