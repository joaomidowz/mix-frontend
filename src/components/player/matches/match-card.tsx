'use client'

import { useState } from "react";
import Link from "next/link";
import { MatchWithPlayers, MatchPlayer } from "@/app/types/index";
import { ChevronDown, ChevronUp, Users } from "lucide-react";
import { TeamRoster } from "@/components/player/matches/team-roaster"; // Certifique-se que o path está correto

export function MatchCard({ match, userMatchId }: { match: MatchWithPlayers, userMatchId?: string | null }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const isMyMatch = match.id === userMatchId;
    
    // Configura os times para exibição no accordion
    const teamA = match.players?.filter((p: MatchPlayer) => p.team === 'TEAM_A') || [];
    const teamB = match.players?.filter((p: MatchPlayer) => p.team === 'TEAM_B') || [];

    // --- REGRA DE NEGÓCIO: Só assiste se estiver em VETO ou LIVE ---
    const canWatch = match.status === 'VETO' || match.status === 'LIVE';
    
    // O botão só aparece se for a MINHA partida (independente do status) 
    // ou se a partida estiver em um status "assistível"
    const showButton = isMyMatch || canWatch;

    // Lógica de texto dinâmica para o botão
    const getButtonText = () => {
        if (!isMyMatch) return "ASSISTIR";
        if (match.status === 'ACCEPTING') return "ACEITAR";
        return "VOLTAR";
    };

    return (
        <div className="flex flex-col gap-1 transition-all duration-300">
            <div 
                onClick={() => setIsExpanded(!isExpanded)}
                className={`group relative overflow-hidden rounded-xl border p-4 transition-all cursor-pointer
                ${isMyMatch 
                    ? 'border-emerald-500 bg-emerald-900/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]' 
                    : 'border-red-500/30 bg-zinc-900/80 hover:border-red-500/60'
                }`}
            >
                {/* Efeito de Glow lateral */}
                <div className={`absolute inset-0 bg-gradient-to-r opacity-50 group-hover:opacity-100 transition-opacity ${isMyMatch ? 'from-emerald-500/10 to-transparent' : 'from-red-500/10 to-transparent'}`} />
                
                <div className="relative z-10 flex justify-between items-center">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-lg font-black italic text-white uppercase tracking-tighter">
                            <span className="text-yellow-500">{match.team1Name || "SQUAD A"}</span>
                            <span className="text-zinc-600 text-sm">VS</span>
                            <span className="text-blue-500">{match.team2Name || "SQUAD B"}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-bold text-white px-2 py-0.5 rounded ${isMyMatch ? 'bg-emerald-500 animate-pulse' : (match.status === 'LIVE' || match.status === 'VETO' ? 'bg-red-500 animate-pulse' : 'bg-zinc-700')}`}>
                                {isMyMatch ? 'SUA PARTIDA' : match.status}
                            </span>
                            <span className="text-xs text-zinc-400 font-mono uppercase">
                                {match.map ? match.map.replace('de_', '') : "VETANDO..."}
                            </span>
                            <span className="text-[10px] text-zinc-500 flex items-center gap-1 font-mono">
                                <Users size={12} /> {match.players?.length || 0}/10
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* RENDEREIZAÇÃO CONDICIONAL: Só mostra se puder entrar */}
                        {showButton && (
                            <Link 
                                href={`/lobby/${match.id}`}
                                onClick={(e) => e.stopPropagation()} 
                                className={`font-black text-xs px-4 py-2 rounded-lg transition transform active:scale-95 shadow-lg ${isMyMatch ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20' : 'bg-zinc-100 hover:bg-white text-black shadow-white/10'}`}
                            >
                                {getButtonText()}
                            </Link>
                        )}
                        {isExpanded ? <ChevronUp size={16} className="text-zinc-500" /> : <ChevronDown size={16} className="text-zinc-500" />}
                    </div>
                </div>
            </div>

            {/* EXPANSÃO COM JOGADORES */}
            {isExpanded && (
                <div className="grid grid-cols-2 gap-2 p-3 bg-black/40 border border-zinc-800/50 rounded-xl animate-in slide-in-from-top-2 duration-300">
                    <TeamRoster players={teamA} />
                    <TeamRoster players={teamB} />
                </div>
            )}
        </div>
    );
}