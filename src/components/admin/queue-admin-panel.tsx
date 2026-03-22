'use client'

import { useState, useTransition } from "react";
import { createMatchFromQueue } from "@/app/actions/admin-actions"; 

interface Player {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    mmr: number | null;
    isSub?: boolean | null;
}

interface QueueAdminPanelProps {
    playersInQueue: Player[];
    currentAdminId: string;
}

export function QueueAdminPanel({ playersInQueue, currentAdminId }: QueueAdminPanelProps) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isPending, startTransition] = useTransition();

    // Filtra o admin da lista (ele não se seleciona, ele já é fixo)
    const validPlayers = playersInQueue.filter(p => p.id !== currentAdminId);

    const togglePlayer = (id: string) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(prev => prev.filter(p => p !== id));
        } else {
            if (selectedIds.length >= 4) return; // MÁXIMO 4 (Admin é o 5º)
            setSelectedIds(prev => [...prev, id]);
        }
    };

    const handleCreatePanela = () => {
        if (selectedIds.length !== 4) {
            alert("Selecione exatamente 4 jogadores para completar seu time.");
            return;
        }
        startTransition(async () => {
            const res = await createMatchFromQueue('PANELA', selectedIds);
            if (res?.error) alert(res.error);
            else {
                setSelectedIds([]);
                // Opcional: Feedback visual de sucesso
            }
        });
    };

    const handleCreateRandom = () => {
        if(!confirm("Isso criará uma partida balanceada com os 10 primeiros da fila (incluindo capitães aleatórios). Confirmar?")) return;
        
        startTransition(async () => {
            const res = await createMatchFromQueue('RANDOM');
            if (res?.error) alert(res.error);
        });
    };

    return (
        <div className="space-y-8">
            
            {/* --- ÁREA DE SELEÇÃO DE TIME --- */}
            <div className="bg-black/20 rounded-xl p-4 border border-zinc-800/50">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-yellow-500 uppercase">Seu Squad (Time A)</h3>
                    <span className="text-xs font-mono text-zinc-500">{selectedIds.length + 1}/5 Jogadores</span>
                </div>

                <div className="flex gap-3 overflow-x-auto pb-2">
                    {/* SLOT 1: O ADMIN (FIXO) */}
                    <div className="min-w-[60px] flex flex-col items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition">
                        <div className="w-12 h-12 rounded-lg bg-yellow-500/20 border border-yellow-500 flex items-center justify-center">
                            <span className="text-yellow-500 font-bold text-xs">VOCÊ</span>
                        </div>
                        <span className="text-[10px] text-zinc-500 font-bold">CAPITÃO</span>
                    </div>

                    {/* SLOTS SELECIONADOS */}
                    {selectedIds.map(id => {
                        const p = validPlayers.find(pl => pl.id === id);
                        return (
                            <div key={id} onClick={() => togglePlayer(id)} className="min-w-[60px] flex flex-col items-center gap-2 cursor-pointer group">
                                <div className="relative">
                                    <img src={p?.avatarUrl || "/placeholder.png"} className="w-12 h-12 rounded-lg border border-zinc-600 group-hover:border-red-500 transition" />
                                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-black font-bold">×</div>
                                </div>
                                <span className="text-[10px] text-zinc-300 truncate max-w-[60px]">{p?.name}</span>
                            </div>
                        )
                    })}

                    {/* SLOTS VAZIOS */}
                    {Array.from({ length: 4 - selectedIds.length }).map((_, i) => (
                        <div key={i} className="w-12 h-12 rounded-lg border border-zinc-800 border-dashed flex items-center justify-center text-zinc-700 text-xs">
                            +
                        </div>
                    ))}
                </div>
            </div>

            {/* --- LISTA DA FILA --- */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {validPlayers.length === 0 && (
                    <div className="col-span-full text-center py-8 text-zinc-600 text-sm font-mono border border-zinc-800 border-dashed rounded-lg">
                        Fila vazia. Mande o pessoal entrar!
                    </div>
                )}

                {validPlayers.map((player) => {
                    const isSelected = selectedIds.includes(player.id);
                    return (
                        <button
                            key={player.id}
                            onClick={() => togglePlayer(player.id)}
                            disabled={!isSelected && selectedIds.length >= 4}
                            className={`
                                relative p-3 rounded-lg border text-left transition-all duration-200 group
                                ${isSelected 
                                    ? 'bg-yellow-500/10 border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.2)]' 
                                    : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800'
                                }
                                ${(!isSelected && selectedIds.length >= 4) ? 'opacity-40 grayscale cursor-not-allowed' : ''}
                            `}
                        >
                            <div className="flex items-center gap-3">
                                <img src={player.avatarUrl || "/placeholder.png"} className="w-10 h-10 rounded border border-zinc-700/50" />
                                <div className="flex flex-col overflow-hidden">
                                    <span className={`text-xs font-bold truncate ${isSelected ? 'text-yellow-500' : 'text-zinc-300'}`}>
                                        {player.name}
                                    </span>
                                    <div className="flex gap-1 mt-1">
                                        <span className="text-[10px] bg-black/50 px-1.5 rounded text-zinc-500 font-mono">
                                            {player.mmr} MMR
                                        </span>
                                        {player.isSub && (
                                            <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 rounded font-bold">SUB</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* --- BOTÕES DE AÇÃO --- */}
            <div className="flex gap-4 pt-4 border-t border-zinc-800">
                <button
                    onClick={handleCreatePanela}
                    disabled={isPending || selectedIds.length !== 4}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-black uppercase py-4 rounded-xl shadow-lg hover:shadow-yellow-500/20 transition-all active:scale-95"
                >
                    {isPending ? "PROCESSANDO..." : "CRIAR PANELA (VARGAS + 4)"}
                </button>
                
                <button
                    onClick={handleCreateRandom}
                    disabled={isPending}
                    className="px-6 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white font-bold uppercase rounded-xl border border-zinc-700 transition-all text-xs"
                >
                    Criar Random
                </button>
            </div>

            <p className="text-center text-[10px] text-zinc-600 font-mono">
                Ao criar panela, o sistema gerará automaticamente o time oponente com base na prioridade (Sub  Tempo).
            </p>
        </div>
    );
}