'use client'

import { useRouter } from "next/navigation";
import { deleteMatchAction, forceStartMatchAction } from "@/app/actions/admin-actions"; // Suas actions existentes
import { useState } from "react";
import Link from "next/link";

export function ActiveMatchesList({ matches }: { matches: any[] }) {
    const router = useRouter();
    const [loadingId, setLoadingId] = useState<string | null>(null);

    const handleDelete = async (id: string) => {
        if(!confirm("Cancelar partida?")) return;
        setLoadingId(id);
        await deleteMatchAction(id);
        setLoadingId(null);
    };

    const handleForceStart = async (id: string) => {
        setLoadingId(id);
        await forceStartMatchAction(id);
        setLoadingId(null);
    };

    if (matches.length === 0) {
        return <div className="p-6 text-zinc-600 text-xs text-center border border-zinc-800 rounded-lg border-dashed">Nenhuma partida ativa.</div>;
    }

    return (
        <div className="space-y-3">
            {matches.map((match) => (
                <div key={match.id} className="group relative bg-zinc-900/80 border border-zinc-700 rounded-lg overflow-hidden hover:border-yellow-500 transition-colors">
                    
                    {/* Status Bar */}
                    <div className={`h-1 w-full ${match.status === 'LIVE' ? 'bg-red-500 animate-pulse' : 'bg-yellow-500'}`} />
                    
                    <div className="p-4">
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h4 className="font-black text-white text-sm uppercase">{match.mode} MATCH</h4>
                                <span className="text-[10px] text-zinc-500 font-mono">ID: {match.id.substring(0,8)}</span>
                            </div>
                            <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-300 border border-zinc-700 font-bold">
                                {match.status}
                            </span>
                        </div>

                        {/* Botões de Ação */}
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {/* LINK PARA O LOBBY (VETOS) */}
                            <Link 
                                href={`/lobby/${match.id}`}
                                className="col-span-2 bg-zinc-100 hover:bg-white text-black font-bold text-xs py-2 rounded text-center transition flex items-center justify-center gap-2"
                            >
                                <span>🛠️ GERENCIAR / VETOS</span>
                            </Link>

                            {/* FORÇAR START (Se travou) */}
                            {match.status === 'ACCEPTING' && (
                                <button 
                                    onClick={() => handleForceStart(match.id)}
                                    disabled={!!loadingId}
                                    className="bg-emerald-900/30 text-emerald-500 hover:bg-emerald-900/50 border border-emerald-900 rounded text-[10px] py-1 font-bold"
                                >
                                    FORÇAR VETO
                                </button>
                            )}

                             <button 
                                onClick={() => handleDelete(match.id)}
                                disabled={!!loadingId}
                                className="bg-red-900/10 text-red-500 hover:bg-red-900/20 border border-red-900/30 rounded text-[10px] py-1"
                            >
                                CANCELAR
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}