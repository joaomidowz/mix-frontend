'use client'

import { banMapAction } from "@/app/actions/lobby-actions";
import { adminRandomVetoAction, resetMatchVetoAction } from "@/app/actions/admin-actions";
import { CS2_MAPS } from "@/lib/constants"; 
import { useTransition } from "react";
import { useRouter } from "next/navigation"; // <--- IMPORTANTE

interface MapVetoProps {
    matchId: string;
    vetoHistory: { mapName: string; team: string | null }[];
    userTeam: string | null;
    isCaptain: boolean | null;
    isAdmin: boolean;
    team1Name: string;
    team2Name: string;
}

export function MapVeto_V2({ matchId, vetoHistory, userTeam, isCaptain, isAdmin, team1Name, team2Name }: MapVetoProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter(); // <--- HOOK DO ROUTER

    const totalBans = vetoHistory.length;
    // Par = Time A, Impar = Time B
    const isTeamATurn = totalBans % 2 === 0;
    const currentTurnTeam = isTeamATurn ? 'TEAM_A' : 'TEAM_B';
    
    // Lógica de Permissão
    const isMyTurn = userTeam === currentTurnTeam && isCaptain;
    const canInteract = !isPending && (isMyTurn || isAdmin);

    const currentBannerColor = isTeamATurn ? 'text-yellow-500' : 'text-blue-500';
    const currentBannerName = isTeamATurn ? team1Name : team2Name;

    // --- ACTIONS COM REFRESH ---

    const handleBan = (mapId: string) => {
        if (!canInteract) return;
        startTransition(async () => {
            await banMapAction(matchId, mapId);
            router.refresh(); // <--- FORÇA ATUALIZAÇÃO DA TELA
        });
    }

    const handleBotBan = () => {
        startTransition(async () => {
            await adminRandomVetoAction(matchId);
            router.refresh(); // <--- FORÇA ATUALIZAÇÃO DA TELA
        });
    }

    const handleReset = () => {
        if(!confirm("Tem certeza que deseja resetar todos os vetos?")) return;
        startTransition(async () => {
            await resetMatchVetoAction(matchId);
            router.refresh(); // <--- FORÇA ATUALIZAÇÃO DA TELA
        });
    }

    return (
        <div className="w-full space-y-6">
            
            {/* Header com Botões Admin */}
            <div className="flex justify-between items-end border-b border-zinc-800 pb-4">
                <div>
                    <h2 className="text-2xl font-black text-zinc-200 uppercase tracking-tighter">MAP VETO</h2>
                    {isAdmin && (
                        <div className="flex gap-2 mt-2">
                            <button 
                                onClick={handleBotBan} 
                                disabled={isPending} 
                                className="text-[10px] bg-purple-600 px-3 py-1 rounded text-white hover:bg-purple-500 transition shadow-lg font-bold uppercase tracking-wider disabled:opacity-50"
                            >
                                {isPending ? "PROCESSANDO..." : "🤖 BOT BAN"}
                            </button>
                            <button 
                                onClick={handleReset} 
                                disabled={isPending} 
                                className="text-[10px] bg-orange-600/20 border border-orange-600/50 text-orange-500 px-3 py-1 rounded hover:bg-orange-600/30 transition shadow-lg font-bold uppercase tracking-wider disabled:opacity-50"
                            >
                                ↺ RESETAR
                            </button>
                        </div>
                    )}
                </div>
                
                <div className="font-mono text-sm mb-1">
                    <div className="flex items-center gap-3 bg-zinc-900 px-4 py-2 rounded-lg border border-zinc-700 shadow-xl">
                        <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">VEZ DE:</span>
                        <span className={`font-black text-sm uppercase ${currentBannerColor} max-w-[200px] truncate`}>
                            {currentBannerName}
                        </span>
                    </div>
                </div>
            </div>

            {/* Grid de Mapas */}
            <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 transition-all duration-500 ${!canInteract ? 'opacity-80' : ''}`}>
                {CS2_MAPS.map((map) => {
                    const isBanned = vetoHistory.some((v) => v.mapName === map.id);
                    
                    return (
                        <button
                            key={map.id}
                            onClick={() => handleBan(map.id)}
                            disabled={isBanned || !canInteract}
                            className={`
                                relative w-full aspect-video rounded-xl overflow-hidden border-2 transition-all duration-300 group shadow-2xl
                                ${isBanned 
                                    ? 'border-red-900/30 grayscale opacity-40 scale-95 cursor-not-allowed' 
                                    : (canInteract ? 'border-zinc-700 hover:scale-[1.02] hover:border-zinc-400 hover:shadow-zinc-500/20 cursor-pointer' : 'border-zinc-800 opacity-60 cursor-default')
                                }
                            `}
                        >
                            {/* Imagem de Fundo */}
                            {map.img ? (
                                <img src={map.img} alt={map.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            ) : (
                                <div className="bg-zinc-800 absolute inset-0"/>
                            )}
                            
                            {/* Overlay Escuro Gradiente */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-300" />
                            
                            {/* Nome do Mapa */}
                            <div className="absolute bottom-3 left-0 right-0 text-center z-10 px-2">
                                <span className={`text-xl md:text-2xl font-black uppercase shadow-black drop-shadow-lg text-white tracking-widest ${isBanned && 'line-through text-zinc-500'}`}>
                                    {map.name}
                                </span>
                            </div>
                            
                            {/* Overlay de BAN */}
                            {isBanned && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-[2px] animate-in zoom-in duration-300">
                                    <span className="text-red-600/90 text-8xl font-black drop-shadow-2xl transform -rotate-12 border-8 border-red-600/50 rounded-xl px-4">X</span>
                                </div>
                            )}

                            {/* Overlay de Hover */}
                            {!isBanned && canInteract && (
                                <div className="absolute inset-0 flex items-center justify-center bg-red-900/80 opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-[1px]">
                                    <span className="text-white font-black text-lg uppercase tracking-[0.2em] border-4 border-white/20 px-6 py-2 rounded-full shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
                                        BANIR
                                    </span>
                                </div>
                            )}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}