'use client'

import { useState, useTransition } from "react";
import { clearQueueAction, createMatchFromQueue, toggleQueueSubStatusAction } from "@/app/actions/admin-actions";
import { AutoQueueSwitch } from "./auto-queue-switch";
import { LobbyManagerProps, LobbyPlayer } from "@/app/types/index";
import { AlertModal } from "@/components/alert-modal";

type ModalState = {
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    cancelText: string;
    variant: 'danger' | 'info';
    onConfirm: () => void;
};

export function LobbyManager({
    playersInQueue: initialPlayers,
    currentAdminId,
    isAutoQueueEnabled,
    mode = 'operations'
}: LobbyManagerProps) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isPending, startTransition] = useTransition();
    const [modalState, setModalState] = useState<ModalState | null>(null);
    const playersInQueue = initialPlayers;

    // Filtra o admin da lista com os dados frescos vindos da API
    const validPlayers = playersInQueue.filter((p) => p.id !== currentAdminId);

    const togglePlayer = (id: string) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(prev => prev.filter(p => p !== id));
        } else {
            if (selectedIds.length >= 4) return;
            setSelectedIds(prev => [...prev, id]);
        }
    };

    const closeModal = () => setModalState(null);

    const openInfoModal = (title: string, description: string) => {
        setModalState({
            isOpen: true,
            title,
            description,
            confirmText: "Fechar",
            cancelText: "Fechar",
            variant: 'info',
            onConfirm: closeModal
        });
    };

    const openConfirmModal = (title: string, description: string, onConfirm: () => void) => {
        setModalState({
            isOpen: true,
            title,
            description,
            confirmText: "Confirmar",
            cancelText: "Cancelar",
            variant: 'danger',
            onConfirm: () => {
                closeModal();
                onConfirm();
            }
        });
    };

    const handleCreatePanela = () => {
        if (selectedIds.length !== 4) {
            openInfoModal("Seleção incompleta", "Selecione exatamente 4 jogadores para completar seu time.");
            return;
        }
        startTransition(async () => {
            const res = await createMatchFromQueue('PANELA', selectedIds);
            if (res?.error) openInfoModal("Erro ao criar partida", res.error);
            else {
                setSelectedIds([]);
            }
        });
    };

    const handleCreateRandom = () => {
        openConfirmModal(
            "Criar partida random",
            "Isso criará uma partida balanceada com os 10 primeiros da fila.",
            () => {
                startTransition(async () => {
                    const res = await createMatchFromQueue('RANDOM');
                    if (res?.error) openInfoModal("Erro ao criar partida", res.error);
                });
            }
        );
    };

    const handleClearQueue = () => {
        openConfirmModal(
            "Limpar fila atual",
            "Isso removerá todos os jogadores atualmente na fila. A limpeza automática por expiração continua funcionando normalmente.",
            () => {
                startTransition(async () => {
                    const result = await clearQueueAction();
                    if ("error" in result) {
                        openInfoModal("Erro ao limpar fila", result.error ?? "Falha ao limpar a fila.");
                        return;
                    }

                    openInfoModal(
                        "Limpeza concluída",
                        result.removedCount > 0
                            ? `${result.removedCount} player(s) removidos da fila atual.`
                            : "Nenhum player estava na fila."
                    );
                });
            }
        );
    };

    const handleToggleSub = async (player: LobbyPlayer) => {
        startTransition(async () => {
            const result = await toggleQueueSubStatusAction(player.id);
            if ("error" in result) {
                openInfoModal("Erro ao atualizar SUB", result.error ?? "Falha ao atualizar o status de substituto.");
            }
        });
    };

    const isSubMode = mode === 'subs';

    return (
        <div className="space-y-8">
            <AlertModal
                isOpen={modalState?.isOpen ?? false}
                title={modalState?.title ?? ""}
                description={modalState?.description ?? ""}
                onConfirm={modalState?.onConfirm ?? closeModal}
                onCancel={closeModal}
                isLoading={isPending}
                confirmText={modalState?.confirmText}
                cancelText={modalState?.cancelText}
                variant={modalState?.variant ?? 'info'}
            />
            <div className={`grid grid-cols-1 ${isSubMode ? '' : 'lg:grid-cols-3'} gap-6`}>

                {/* --- COLUNA ESQUERDA (2/3): SELETOR DE SQUAD --- */}
                <div className={`${isSubMode ? '' : 'lg:col-span-2'} space-y-6`}>

                    {/* 1. SELEÇÃO VISUAL */}
                    {!isSubMode && (
                    <div className="bg-black/20 rounded-xl p-4 border border-zinc-800/50">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-yellow-500 uppercase flex items-center gap-2">
                                <div className="w-2 h-2 bg-yellow-500 rounded-sm rotate-45"></div>
                                Seu Squad (Time A)
                            </h3>
                            <span className="text-xs font-mono text-zinc-500">{selectedIds.length + 1}/5 Jogadores</span>
                        </div>

                        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                            {/* SLOT 1: O ADMIN (FIXO) */}
                            <div className="min-w-[60px] flex flex-col items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition">
                                <div className="w-12 h-12 rounded-lg bg-yellow-500/20 border border-yellow-500 flex items-center justify-center">
                                    <span className="text-yellow-500 font-bold text-xs">VOCÊ</span>
                                </div>
                                <span className="text-[10px] text-zinc-500 font-bold">CAPITÃO</span>
                            </div>

                            {/* SLOTS SELECIONADOS */}
                            {selectedIds.map(id => {
                                const p = validPlayers.find((pl) => pl.id === id);
                                return (
                                    <div key={id} onClick={() => togglePlayer(id)} className="min-w-[60px] flex flex-col items-center gap-2 cursor-pointer group animate-in zoom-in-50 duration-200">
                                        <div className="relative">
                                            <img src={p?.avatarUrl || "/placeholder.png"} className="w-12 h-12 rounded-lg border border-zinc-600 group-hover:border-red-500 transition" alt="" />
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
                    )}

                    {/* 2. LISTA DE JOGADORES DISPONÍVEIS */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {validPlayers.length === 0 && (
                            <div className="col-span-full text-center py-8 text-zinc-600 text-sm font-mono border border-zinc-800 border-dashed rounded-lg">
                                Fila vazia.
                            </div>
                        )}

                        {validPlayers.map((player) => {
                            const isSelected = selectedIds.includes(player.id);
                            return (
                                <div
                                    key={player.id}
                                    onClick={() => {
                                        if (!isSubMode) togglePlayer(player.id);
                                    }}
                                    onKeyDown={(event) => {
                                        if (isSubMode) return;
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            togglePlayer(player.id);
                                        }
                                    }}
                                    role={isSubMode ? undefined : "button"}
                                    tabIndex={isSubMode ? -1 : 0}
                                    className={`
                                        relative p-2 rounded border text-left transition-all group flex items-center gap-2
                                        ${!isSubMode && isSelected
                                            ? 'bg-yellow-500/10 border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.1)]'
                                            : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800'
                                        }
                                        ${(!isSubMode && !isSelected && selectedIds.length >= 4) ? 'opacity-40 grayscale cursor-not-allowed' : ''}
                                        ${!isSubMode ? 'cursor-pointer' : ''}
                                    `}
                                >
                                    <img src={player.avatarUrl || "/placeholder.png"} className="w-8 h-8 rounded border border-zinc-700/50" alt="" />
                                    <div className="flex flex-col min-w-0 overflow-hidden">
                                        <span className={`text-[11px] font-bold truncate ${isSelected ? 'text-yellow-500' : 'text-zinc-300'}`}>
                                            {player.name}
                                        </span>
                                        <div className="flex gap-1">
                                            <span className="text-[9px] bg-black/40 px-1 rounded text-zinc-500 font-mono">{player.mmr}</span>
                                            {player.isSub && (
                                                <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1 rounded font-bold">SUB</span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            void handleToggleSub(player);
                                        }}
                                        disabled={isPending}
                                        className={`ml-auto shrink-0 rounded-md border px-2 py-1 text-[9px] font-black uppercase tracking-wide transition-colors ${
                                            player.isSub
                                                ? "border-blue-500/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25"
                                                : "border-zinc-700 bg-zinc-950/70 text-zinc-500 hover:border-zinc-500 hover:text-zinc-200"
                                        }`}
                                    >
                                        {player.isSub ? "Remover SUB" : "Tornar SUB"}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* --- COLUNA DIREITA (1/3): BOTÕES --- */}
                {!isSubMode && (
                <div className="flex flex-col justify-center gap-4">
                    <div className="bg-zinc-900/20 border border-zinc-800/50 p-6 rounded-xl space-y-4">
                        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest text-center mb-2">
                            Ações de Comando
                        </h3>

                        <button
                            onClick={handleCreatePanela}
                            disabled={isPending || selectedIds.length !== 4}
                            className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-black uppercase py-4 rounded-xl shadow-lg hover:shadow-yellow-500/20 transition-all active:scale-95 text-sm flex flex-col items-center"
                        >
                            <span>CRIAR PARTIDA</span>
                            <span className="text-[10px] font-normal opacity-70">(PANELA DO VARGÃO)</span>
                        </button>

                        <div className="flex items-center gap-2 opacity-50">
                            <div className="h-px bg-zinc-700 flex-1" />
                            <span className="text-[10px] text-zinc-500 font-mono">OU</span>
                            <div className="h-px bg-zinc-700 flex-1" />
                        </div>

                        <button
                            onClick={handleCreateRandom}
                            disabled={isPending}
                            className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white font-bold uppercase py-3 rounded-xl border border-zinc-700 transition-all text-xs"
                        >
                            CRIAR RANDOM (TOP 10)
                        </button>
                        <button
                            onClick={handleClearQueue}
                            disabled={isPending}
                            className="w-full bg-red-900/10 hover:bg-red-900/20 text-red-400 border border-red-900/30 font-bold uppercase py-3 rounded-xl transition-all text-xs"
                        >
                            LIMPAR FILA ATUAL
                        </button>
                        <AutoQueueSwitch initialState={isAutoQueueEnabled} />
                    </div>
                </div>
                )}
            </div>
        </div>
    );
}
