'use client'

import { useState } from "react";
import Link from "next/link";
import { deleteMatchAction, forceStartMatchAction } from "@/app/actions/admin-actions";

interface MatchWithPlayers {
    id: string;
    team1Name: string | null;
    team2Name: string | null;
    status: string; // 'ACCEPTING' | 'VETO' | 'LIVE' | 'SCHEDULED'
    mode: string;
    players: {
        id: string;
        name: string | null;
        avatarUrl: string | null;
        team: string | null;
        isCaptain: boolean | null;
        hasAccepted?: boolean | null; // Adicionado para ver quem aceitou
    }[];
}

export function UpcomingMatchesGrid({ matches }: { matches: MatchWithPlayers[] }) {
    
    if (!matches || matches.length === 0) {
        return (
            <div className="w-full py-12 border border-zinc-800 border-dashed rounded-xl flex flex-col items-center justify-center text-zinc-600 gap-2 bg-zinc-900/20">
                <span className="text-2xl grayscale opacity-50">💤</span>
                <span className="text-xs font-mono uppercase tracking-widest">Nenhuma partida ativa ou agendada</span>
                <span className="text-[10px] text-zinc-700">Crie uma Panela para iniciar</span>
            </div>
        )
    }

    return (
        <div className="w-full space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            
            <div className="flex items-center gap-2 mb-2 px-1 border-b border-zinc-800 pb-4">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">
                    Painel de Jogos (Ao Vivo & Fila)
                </h2>
                <span className="ml-auto text-[10px] bg-zinc-800 px-2 py-1 rounded text-zinc-500 font-mono">
                    {matches.length} REGISTROS
                </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
                {matches.map((match, index) => (
                    <MatchCard key={match.id} match={match} index={index} />
                ))}
            </div>
        </div>
    );
}

function MatchCard({ match, index }: { match: MatchWithPlayers, index: number }) {
    const [loading, setLoading] = useState(false);

    // Separa Time A e B
    const teamA = match.players.filter(p => p.team === 'TEAM_A');
    const teamB = match.players.filter(p => p.team === 'TEAM_B');

    // Nomes Capitães
    const capA = teamA.find(p => p.isCaptain)?.name || "Capitão A";
    const capB = teamB.find(p => p.isCaptain)?.name || "Capitão B";

    const isLive = ['LIVE', 'VETO', 'ACCEPTING'].includes(match.status);

    // Actions
    const handleForceStart = async () => {
        if(!confirm("Forçar Veto?")) return;
        setLoading(true);
        await forceStartMatchAction(match.id);
        setLoading(false);
    };

    const handleDelete = async () => {
        if(!confirm("Cancelar partida?")) return;
        setLoading(true);
        await deleteMatchAction(match.id);
        setLoading(false);
    };

    return (
        <div className={`w-full border rounded-xl overflow-hidden flex flex-col transition-all ${isLive ? 'bg-zinc-900/80 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.05)]' : 'bg-zinc-900/40 border-zinc-800 opacity-80 hover:opacity-100'}`}>
            
            {/* Header */}
            <div className={`p-2 border-b flex justify-between items-center px-4 ${isLive ? 'bg-emerald-900/10 border-emerald-500/20' : 'bg-black/20 border-zinc-800'}`}>
                <div className="flex items-center gap-2">
                    {isLive ? (
                        <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded font-bold animate-pulse">AO VIVO</span>
                    ) : (
                        <span className="text-[10px] bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded font-bold">FILA #{index + 1}</span>
                    )}
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">ID: {match.id.substring(0,6)}</span>
                </div>
                <span className={`text-[10px] font-bold ${isLive ? 'text-emerald-400' : 'text-zinc-600'}`}>{match.status}</span>
            </div>

            {/* Conteúdo dos Times */}
            <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-800/50 flex-1">
                
                {/* TIME A */}
                <div className="flex-1 p-3 bg-yellow-500/5">
                    <div className="mb-2 flex justify-between items-start">
                        <div className="flex flex-col">
                            <h3 className="font-black uppercase text-xs text-yellow-500 truncate max-w-[120px]" title={match.team1Name || ""}>{match.team1Name}</h3>
                            <span className="text-[9px] text-zinc-500 font-mono">Cap: {capA}</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        {teamA.map(p => (
                            <div key={p.id} className="flex items-center gap-2">
                                <div className="relative">
                                    <img src={p.avatarUrl || ""} className="w-5 h-5 rounded border border-yellow-500/10" />
                                    {p.hasAccepted && <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-green-500 rounded-full border border-black"></div>}
                                </div>
                                <span className="text-[10px] text-zinc-400 truncate">{p.name}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* VS */}
                <div className="bg-black/40 flex items-center justify-center p-2 w-8 shrink-0">
                    <span className="text-zinc-700 font-black text-xs">VS</span>
                </div>

                {/* TIME B */}
                <div className="flex-1 p-3">
                    <div className="mb-2 flex justify-end items-start text-right">
                        <div className="flex flex-col items-end">
                            <h3 className="font-black uppercase text-xs text-blue-400 truncate max-w-[120px]" title={match.team2Name || ""}>{match.team2Name}</h3>
                            <span className="text-[9px] text-zinc-500 font-mono">Cap: {capB}</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        {teamB.map(p => (
                            <div key={p.id} className="flex items-center justify-end gap-2">
                                <span className="text-[10px] text-zinc-400 truncate">{p.name}</span>
                                <div className="relative">
                                    <img src={p.avatarUrl || ""} className="w-5 h-5 rounded border border-blue-500/10" />
                                    {p.hasAccepted && <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-green-500 rounded-full border border-black"></div>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer de Ações (Só para Admin e se for necessário) */}
            <div className="bg-black/20 p-2 border-t border-zinc-800 flex justify-end gap-2">
                <Link 
                    href={`/lobby/${match.id}`}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold px-3 py-1.5 rounded transition flex items-center gap-1"
                >
                    👁️ VER LOBBY
                </Link>

                {match.status === 'ACCEPTING' && (
                    <button 
                        onClick={handleForceStart}
                        disabled={loading}
                        className="bg-emerald-900/20 text-emerald-500 hover:bg-emerald-900/40 border border-emerald-900/30 text-[10px] font-bold px-3 py-1.5 rounded transition"
                    >
                        {loading ? "..." : "FORÇAR VETO"}
                    </button>
                )}

                <button 
                    onClick={handleDelete}
                    disabled={loading}
                    className="bg-red-900/10 text-red-500 hover:bg-red-900/20 border border-red-900/30 text-[10px] font-bold px-3 py-1.5 rounded transition"
                >
                    {loading ? "..." : "CANCELAR"}
                </button>
            </div>
        </div>
    )
}