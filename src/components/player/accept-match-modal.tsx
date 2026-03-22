'use client'

import { useState, useTransition } from "react";
import { acceptMatchAction } from "@/app/actions/lobby-actions";
import { useRouter } from "next/navigation";

export function AcceptMatchModal({ matchId }: { matchId: string }) {
    const [isPending, startTransition] = useTransition();
    const [accepted, setAccepted] = useState(false);
    const router = useRouter();

    const handleAccept = () => {
        setAccepted(true); // Feedback visual imediato
        startTransition(async () => {
            await acceptMatchAction(matchId);
            router.refresh();
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-zinc-900 border-2 border-yellow-500 rounded-2xl p-8 max-w-md w-full text-center shadow-[0_0_50px_rgba(234,179,8,0.3)] relative overflow-hidden">
                
                {/* Efeito de Fundo */}
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 animate-pulse pointer-events-none"></div>

                <div className="relative z-10 space-y-6">
                    <div>
                        <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase">
                            PARTIDA ENCONTRADA!
                        </h2>
                        <p className="text-zinc-400 text-sm mt-2">Todos os jogadores devem aceitar para iniciar.</p>
                    </div>

                    <div className="flex justify-center py-4">
                        <div className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center animate-bounce shadow-lg shadow-yellow-500/50">
                            <span className="text-4xl">⚔️</span>
                        </div>
                    </div>

                    <button 
                        onClick={handleAccept} 
                        disabled={isPending || accepted}
                        className={`
                            w-full font-black text-xl py-4 rounded-xl uppercase tracking-widest transition-all transform active:scale-95
                            ${accepted 
                                ? 'bg-green-600 text-white cursor-default shadow-[0_0_20px_rgba(34,197,94,0.5)]' 
                                : 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-[0_0_20px_rgba(234,179,8,0.5)] hover:shadow-[0_0_30px_rgba(234,179,8,0.7)]'
                            }
                        `}
                    >
                        {accepted ? "AGUARDANDO OUTROS..." : "ACEITAR PARTIDA"}
                    </button>
                </div>
            </div>
        </div>
    )
}