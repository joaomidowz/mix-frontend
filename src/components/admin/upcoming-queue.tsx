'use client'

import { useMemo } from "react";

interface Player {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    isSub?: boolean | null;
    mmr: number | null;
    // Precisamos desses dados para ordenar visualmente igual ao backend
    joinedAt?: Date | null; 
    lastPlayed?: Date | null;
}

export function UpcomingQueue({ queue, adminId, selectedIds }: { queue: any[], adminId: string, selectedIds: string[] }) {
    
    // Simula a lógica do Backend (matchmaker.ts) para visualização
    const nextInLine = useMemo(() => {
        // Remove admin e os selecionados da lista de candidatos
        const candidates = queue.filter(p => p.id !== adminId && !selectedIds.includes(p.id));

        return candidates.sort((a, b) => {
             // 1. Sub tem prioridade
             if (a.isSub && !b.isSub) return -1;
             if (!a.isSub && b.isSub) return 1;
             
             // 2. Quem jogou há mais tempo (data menor) tem prioridade
             // Trata null (nunca jogou) como prioridade máxima
             if (!a.lastPlayed && b.lastPlayed) return -1;
             if (a.lastPlayed && !b.lastPlayed) return 1;
             if (a.lastPlayed && b.lastPlayed) {
                 return new Date(a.lastPlayed).getTime() - new Date(b.lastPlayed).getTime();
             }

             // 3. Ordem de chegada
             return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
        }).slice(0, 5); // Pega os top 5
    }, [queue, adminId, selectedIds]);

    if (nextInLine.length === 0) return null;

    return (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-4">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                Próximos Desafiantes (Time B)
            </h3>
            
            <div className="space-y-2">
                {nextInLine.map((p, index) => (
                    <div key={p.id} className="flex items-center justify-between bg-black/20 p-2 rounded border border-zinc-800/50">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-zinc-600 font-mono w-4">#{index + 1}</span>
                            <img src={p.avatarUrl || ""} className="w-6 h-6 rounded" />
                            <span className="text-xs text-zinc-300 font-bold truncate max-w-[100px]">{p.name}</span>
                        </div>
                        <div className="flex gap-1">
                            {p.isSub && <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1 rounded">SUB</span>}
                            <span className="text-[9px] text-zinc-600 font-mono">{p.mmr} MMR</span>
                        </div>
                    </div>
                ))}
                {nextInLine.length < 5 && (
                    <div className="text-[10px] text-red-500 text-center py-2 font-mono bg-red-500/5 rounded">
                        ⚠ Fila insuficiente para time completo ({nextInLine.length}/5)
                    </div>
                )}
            </div>
        </div>
    )
}