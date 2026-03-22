'use client'

import { useState, useEffect } from "react";
import { finishMatchAction, forceStartMatchAction, deleteMatchAction, resetMatchVetoAction } from "@/app/actions/admin-actions";
import Link from "next/link";

const getMapImage = (mapName: string | null) => {
    if (!mapName) return null;
    const cleanName = mapName.toLowerCase().replace("de_", "").trim();
    return `/maps/${cleanName}.jpg`; 
};

interface MatchWithPlayers {
    id: string;
    team1Name: string | null;
    team2Name: string | null;
    status: string;
    mode: string;
    map: string | null;
    players: {
        id: string;
        name: string | null;
        avatarUrl: string | null;
        team: string | null;
        isCaptain: boolean | null;
        hasAccepted?: boolean | null;
    }[];
}

export function ActiveMatchCard({ match }: { match: MatchWithPlayers }) {
    // MUDANÇA 1: Estado inicial é vazio ("") para aparecer o placeholder
    const [scoreA, setScoreA] = useState<number | "">("");
    const [scoreB, setScoreB] = useState<number | "">("");
    
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [canFinish, setCanFinish] = useState(false);

    const mapImage = getMapImage(match.map);

    // MUDANÇA 2: Variáveis seguras para cálculo (vazio vira 0)
    const sA = Number(scoreA);
    const sB = Number(scoreB);

    useEffect(() => {
        let msg = "EM ANDAMENTO";
        
        // Usa sA e sB (números garantidos) para a lógica
        if (sA === 13 && sB < 12) { msg = `VITÓRIA ${match.team1Name}`; }
        else if (sB === 13 && sA < 12) { msg = `VITÓRIA ${match.team2Name}`; }
        else if (sA === 12 && sB === 12) { msg = "PRORROGAÇÃO (OT)"; }
        else if (sA >= 13 || sB >= 13) {
            const diff = Math.abs(sA - sB);
            if (diff >= 1 && (sA > 13 || sB > 13)) { 
                msg = `FIM DE JOGO`; 
            }
        }

        if ((sA >= 13 || sB >= 13) && sA !== sB) {
            setCanFinish(true);
        } else {
            setCanFinish(false);
        }
        
        setStatusMessage(msg);
    }, [sA, sB, match.team1Name, match.team2Name]);

    const handleFinish = async () => {
        if (!confirm(`CONFIRMAR RESULTADO FINAL?\n\n${match.team1Name}: ${sA}\n${match.team2Name}: ${sB}`)) return;
        setLoading(true);
        const winner = sA > sB ? 'TEAM_A' : 'TEAM_B';
        await finishMatchAction(match.id, sA, sB, winner);
        setLoading(false);
    };

    const handleDelete = async () => {
        if (!confirm("Tem certeza que deseja cancelar essa partida?")) return;
        setLoading(true);
        await deleteMatchAction(match.id);
        setLoading(false);
    };

    const handleForceStart = async () => {
        setLoading(true);
        await forceStartMatchAction(match.id);
        setLoading(false);
    };

    const handleResetVeto = async () => {
        if(!confirm("Resetar Vetos?")) return;
        setLoading(true);
        await resetMatchVetoAction(match.id);
        setLoading(false);
    }

    return (
        <div className="relative w-full max-w-4xl mx-auto rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-500 mb-8 group">
            
            {/* BACKGROUND */}
            <div className="absolute inset-0 z-0">
                {mapImage ? (
                    <img src={mapImage} className="w-full h-full object-cover opacity-40 grayscale-[50%] group-hover:grayscale-0 transition duration-700" />
                ) : (
                    <div className="w-full h-full bg-zinc-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950/40" />
                <div className="absolute inset-0 bg-black/20" />
            </div>

            {/* CONTEÚDO */}
            <div className="relative z-10 p-8 flex flex-col items-center">
                
                {/* CABEÇALHO */}
                <div className="text-center mb-8">
                    <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-1">
                        MAPA DECIDIDO
                    </div>
                    <div className="text-4xl md:text-5xl font-black italic text-white uppercase drop-shadow-lg tracking-tighter">
                        {match.map || "A DEFINIR"}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-black/40 backdrop-blur-md">
                        <span className={`w-2 h-2 rounded-full ${match.status === 'LIVE' ? 'bg-red-500 animate-pulse' : 'bg-yellow-500'}`}></span>
                        <span className="text-[10px] font-bold text-zinc-300 uppercase">{match.status}</span>
                    </div>
                </div>

                {/* PLACAR */}
                <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-8 items-center mb-8">
                    
                    {/* Time A */}
                    <div className="flex flex-col items-center md:items-end gap-4">
                        <h2 className="text-2xl md:text-3xl font-black text-yellow-500 uppercase italic text-center md:text-right leading-none drop-shadow-md">
                            {match.team1Name}
                        </h2>
                        <div className="relative group/input">
                            {/* INPUT A */}
                            <input 
                                type="number" 
                                value={scoreA} 
                                placeholder="0"
                                onChange={(e) => setScoreA(e.target.value === "" ? "" : Number(e.target.value))} 
                                className="w-32 h-32 md:w-40 md:h-40 bg-black/60 backdrop-blur-md border-4 border-zinc-800 focus:border-yellow-500 rounded-3xl text-7xl md:text-8xl font-black text-white text-center focus:outline-none transition-all shadow-xl placeholder:text-zinc-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                        </div>
                    </div>

                    {/* VS */}
                    <div className="flex flex-col items-center gap-2">
                        <span className="text-4xl font-black text-zinc-700 italic select-none">VS</span>
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest bg-black/50 px-2 py-1 rounded">
                            MR12
                        </span>
                    </div>

                    {/* Time B */}
                    <div className="flex flex-col items-center md:items-start gap-4">
                        <h2 className="text-2xl md:text-3xl font-black text-white uppercase italic text-center md:text-left leading-none drop-shadow-md">
                            {match.team2Name}
                        </h2>
                        <div className="relative group/input">
                            {/* INPUT B */}
                            <input 
                                type="number" 
                                value={scoreB} 
                                placeholder="0"
                                onChange={(e) => setScoreB(e.target.value === "" ? "" : Number(e.target.value))} 
                                className="w-32 h-32 md:w-40 md:h-40 bg-black/60 backdrop-blur-md border-4 border-zinc-800 focus:border-blue-500 rounded-3xl text-7xl md:text-8xl font-black text-white text-center focus:outline-none transition-all shadow-xl placeholder:text-zinc-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                        </div>
                    </div>

                </div>

                {/* MENSAGEM DE STATUS */}
                <div className="mb-3 text-center h-6">
                    <span className={`text-sm font-bold uppercase tracking-[0.2em] ${canFinish ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`}>
                        {statusMessage}
                    </span>
                </div>

                <div className="mb-8 text-center max-w-2xl">
                    {match.status === 'LIVE' ? (
                        <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-600">
                            Preencha o placar final. O botão de confirmar libera quando houver vencedor valido pelas regras atuais.
                        </p>
                    ) : (
                        <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-700">
                            A confirmacao de resultado aparece apenas quando a partida estiver em LIVE.
                        </p>
                    )}
                </div>

                {/* BOTÕES */}
                <div className="flex flex-wrap justify-center gap-3 w-full max-w-2xl">
                    
                    {match.status === 'LIVE' ? (
                        <button 
                            onClick={handleFinish} 
                            disabled={loading || !canFinish} 
                            className="w-full md:w-auto flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-black text-sm px-8 py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition transform active:scale-95 uppercase tracking-wider"
                        >
                            {loading ? "PROCESSANDO..." : "CONFIRMAR RESULTADO"}
                        </button>
                    ) : (
                        match.status === 'ACCEPTING' && (
                            <button 
                                onClick={handleForceStart} 
                                disabled={loading} 
                                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-6 py-3 rounded-xl transition uppercase tracking-wider"
                            >
                                FORÇAR VETO
                            </button>
                        )
                    )}

                    <div className="flex gap-2">
                        {(match.status === 'VETO' || match.status === 'LIVE') && (
                            <button onClick={handleResetVeto} disabled={loading} className="bg-zinc-800 hover:bg-zinc-700 text-orange-500 border border-zinc-700 font-bold text-xs px-4 py-3 rounded-xl transition uppercase">
                                ↺ RESET
                            </button>
                        )}
                        
                        <button onClick={handleDelete} disabled={loading} className="bg-zinc-800 hover:bg-red-900/20 text-red-500 border border-zinc-700 hover:border-red-900/50 font-bold text-xs px-4 py-3 rounded-xl transition uppercase">
                            CANCELAR
                        </button>

                        <Link href={`/lobby/${match.id}`} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 font-bold text-xs px-4 py-3 rounded-xl transition uppercase flex items-center">
                            LOBBY ↗
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    );
}
