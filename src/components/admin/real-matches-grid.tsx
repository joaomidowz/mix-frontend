'use client'

import Link from "next/link";
import { deleteMatchAction, forceStartMatchAction } from "@/app/actions/admin-actions";
import { useState } from "react";

// Tipagem dos dados reais do banco
interface MatchWithPlayers {
    id: string;
    mode: string;
    status: string;
    team1Name: string | null;
    team2Name: string | null;
    players: {
        id: string;
        name: string | null;
        avatarUrl: string | null;
        mmr: number | null;
        isSub: boolean | null;
        team: string | null; // 'TEAM_A' | 'TEAM_B'
        isCaptain: boolean | null;
        hasAccepted: boolean | null;
    }[];
}

export function RealMatchesGrid({ matches }: { matches: MatchWithPlayers[] }) {
    if (matches.length === 0) {
        return (
            <div className="w-full py-12 border border-zinc-800 border-dashed rounded-xl flex flex-col items-center justify-center text-zinc-600 gap-2">
                <span className="text-2xl">💤</span>
                <span className="text-sm font-mono uppercase">Nenhuma partida ativa</span>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full animate-in slide-in-from-bottom-4 duration-500">
            {matches.map((match) => (
                <RealMatchCard key={match.id} match={match} />
            ))}
        </div>
    );
}

function RealMatchCard({ match }: { match: MatchWithPlayers }) {
    const [loading, setLoading] = useState(false);

    // Separa os times
    const teamA = match.players.filter(p => p.team === 'TEAM_A');
    const teamB = match.players.filter(p => p.team === 'TEAM_B');

    // Identifica capitães para exibir no header
    const capA = teamA.find(p => p.isCaptain)?.name || "Capitão A";
    const capB = teamB.find(p => p.isCaptain)?.name || "Capitão B";

    const handleForceStart = async () => {
        if(!confirm("Forçar todos a aceitarem e ir para VETO?")) return;
        setLoading(true);
        await forceStartMatchAction(match.id);
        setLoading(false);
    }

    const handleDelete = async () => {
        if(!confirm("Tem certeza que deseja cancelar esta partida?")) return;
        setLoading(true);
        await deleteMatchAction(match.id);
        setLoading(false);
    }

    return (
        <div className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden flex flex-col shadow-lg">
            
            {/* HEADER DA PARTIDA */}
            <div className="bg-black/40 p-3 border-b border-zinc-800 flex justify-between items-center px-4">
                <div className="flex flex-col">
                    <span className="text-sm font-black text-white uppercase">{match.mode} MATCH</span>
                    <span className="text-[10px] font-mono text-zinc-500">ID: {match.id.substring(0,6)}</span>
                </div>
                
                <div className="flex items-center gap-2">
                    {match.status === 'LIVE' ? (
                        <span className="text-[10px] bg-red-500/20 text-red-500 px-2 py-0.5 rounded border border-red-500/20 font-bold animate-pulse">LIVE</span>
                    ) : (
                        <span className="text-[10px] bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20 font-bold">{match.status}</span>
                    )}
                </div>
            </div>

            {/* CONFRONTO (VS) */}
            <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-800/50 flex-1">
                <TeamColumn name={match.team1Name || "Time A"} captain={capA} players={teamA} side="left" isPanela={match.mode === 'PANELA'} />
                
                {/* VS CENTRO */}
                <div className="bg-black/20 flex flex-col items-center justify-center p-2 md:w-12 gap-4">
                    <span className="text-zinc-700 font-black italic text-xl">VS</span>
                </div>

                <TeamColumn name={match.team2Name || "Time B"} captain={capB} players={teamB} side="right" isPanela={false} />
            </div>

            {/* FOOTER DE AÇÕES (ADMIN) */}
            <div className="bg-black/40 p-3 border-t border-zinc-800 flex gap-2 justify-end">
                <Link 
                    href={`/lobby/${match.id}`}
                    className="bg-zinc-100 hover:bg-white text-black text-xs font-bold px-4 py-2 rounded transition flex items-center gap-2"
                >
                    🛠️ GERENCIAR / VETOS
                </Link>

                {match.status === 'ACCEPTING' && (
                    <button 
                        onClick={handleForceStart}
                        disabled={loading}
                        className="bg-emerald-900/30 text-emerald-500 hover:bg-emerald-900/50 border border-emerald-900/50 text-xs font-bold px-3 py-2 rounded transition"
                    >
                        {loading ? "..." : "FORÇAR VETO"}
                    </button>
                )}

                <button 
                    onClick={handleDelete}
                    disabled={loading}
                    className="bg-red-900/20 text-red-500 hover:bg-red-900/40 border border-red-900/50 text-xs font-bold px-3 py-2 rounded transition"
                >
                    {loading ? "..." : "CANCELAR"}
                </button>
            </div>
        </div>
    )
}

function TeamColumn({ name, captain, players, side, isPanela }: any) {
    const headerColor = isPanela ? "text-yellow-500" : "text-blue-400";
    
    return (
        <div className={`flex-1 p-4 ${isPanela ? 'bg-yellow-500/5' : ''}`}>
            <div className={`mb-3 flex flex-col ${side === 'right' ? 'md:items-end md:text-right' : ''}`}>
                <h3 className={`font-black uppercase text-sm ${headerColor} truncate max-w-[200px]`}>{name}</h3>
                <span className="text-[10px] text-zinc-500 font-mono">Cap: {captain}</span>
            </div>

            <div className="space-y-1">
                {players.map((p: any) => (
                    <div key={p.id} className={`flex items-center gap-2 bg-black/20 p-1.5 rounded border border-transparent ${p.hasAccepted ? 'border-green-500/30' : ''} ${side === 'right' ? 'flex-row-reverse text-right' : ''}`}>
                        <div className="relative">
                            <img src={p.avatarUrl || "/placeholder.png"} className="w-8 h-8 rounded" />
                            {p.hasAccepted && <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-black"></div>}
                        </div>
                        <div className="flex flex-col leading-none min-w-0 flex-1">
                            <span className="text-xs font-bold text-zinc-300 truncate">{p.name}</span>
                            <div className={`flex gap-1 mt-0.5 ${side === 'right' ? 'justify-end' : ''}`}>
                                <span className="text-[9px] text-zinc-600">{p.mmr} MMR</span>
                                {p.isSub && <span className="text-[8px] bg-blue-500 text-black px-1 rounded font-bold">SUB</span>}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}