'use client'

import { requestSubstitutionAction } from "@/app/actions/substitution-actions";
import {
    EligibleSubstituteOption,
    MatchPlayer,
    MatchSubstitutionsResponse
} from "@/app/types";
import { useEventStream } from "@/hooks/use-event-stream";
import useSWR from "swr";
import { useMemo, useState, useTransition } from "react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface SubstitutionPanelProps {
    matchId: string;
    players: MatchPlayer[];
    userId: string;
    userTeam: string | null;
    isAdmin: boolean;
}

export function SubstitutionPanel({
    matchId,
    players,
    userId,
    userTeam,
    isAdmin
}: SubstitutionPanelProps) {
    const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const { data, mutate } = useSWR<MatchSubstitutionsResponse>(
        `/api/match/${matchId}/substitutions`,
        fetcher,
        { revalidateOnFocus: true }
    );

    useEventStream(`/api/events/stream?channel=match:${matchId}`, {
        onMessage: () => {
            void mutate();
        }
    });

    const canManage = data?.canManageSubstitutions ?? false;
    const effectiveTeam = data?.currentUserTeam ?? userTeam;

    const replaceablePlayers = useMemo(
        () => players.filter((player) => {
            if (player.team !== effectiveTeam) return false;
            if (player.id === userId && !isAdmin) return false;
            return true;
        }),
        [effectiveTeam, isAdmin, players, userId]
    );

    const history = data?.history ?? [];
    const eligibleSubstitutes = data?.eligibleSubstitutes ?? [];

    if (!canManage) return null;

    const handleAutoSubstitution = () => {
        if (!selectedPlayerId) {
            alert("Selecione quem saiu da partida.");
            return;
        }

        startTransition(async () => {
            const result = await requestSubstitutionAction(
                matchId,
                selectedPlayerId,
                undefined,
                "ABANDONO/AUSÊNCIA"
            );

            if (result?.error) {
                alert(result.error);
                return;
            }

            setSelectedPlayerId(null);
            void mutate();
        });
    };

    const handleSpecificSubstitution = (substitute: EligibleSubstituteOption) => {
        if (!selectedPlayerId) {
            alert("Selecione primeiro o jogador ausente.");
            return;
        }

        startTransition(async () => {
            const result = await requestSubstitutionAction(
                matchId,
                selectedPlayerId,
                substitute.id,
                "ABANDONO/AUSÊNCIA"
            );

            if (result?.error) {
                alert(result.error);
                return;
            }

            setSelectedPlayerId(null);
            void mutate();
        });
    };

    return (
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6 shadow-2xl">
            <div className="flex flex-col gap-2 border-b border-zinc-800 pb-4">
                <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xl font-black uppercase tracking-tight text-red-400">
                        Painel de Substituição
                    </h3>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">
                        Somente capitão/admin
                    </span>
                </div>
                <p className="text-sm text-zinc-400">
                    Marque quem abandonou e chame um substituto da fila em tempo real.
                </p>
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                        Jogador ausente
                    </span>
                    {selectedPlayerId && (
                        <button
                            type="button"
                            onClick={() => setSelectedPlayerId(null)}
                            className="text-[10px] font-bold uppercase text-zinc-500 hover:text-zinc-300"
                        >
                            Limpar
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {replaceablePlayers.map((player) => {
                        const isSelected = selectedPlayerId === player.id;

                        return (
                            <button
                                key={player.id}
                                type="button"
                                onClick={() => setSelectedPlayerId(player.id)}
                                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                                    isSelected
                                        ? "border-red-500 bg-red-500/10"
                                        : "border-zinc-800 bg-black/20 hover:border-zinc-600"
                                }`}
                            >
                                <div className="flex flex-col min-w-0">
                                    <span className={`font-bold truncate ${isSelected ? "text-red-300" : "text-zinc-200"}`}>
                                        {player.name}
                                    </span>
                                    <span className="text-[10px] font-mono text-zinc-500 uppercase">
                                        {player.isCaptain ? "Capitão" : "Player"} {player.isSubstitute ? "• Sub atual" : ""}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-3 border-t border-zinc-800 pt-5">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                            Substitutos da fila
                        </span>
                        <p className="text-sm text-zinc-400 mt-1">
                            Prioridade para `SUB` e ordem de fila.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleAutoSubstitution}
                        disabled={isPending || !selectedPlayerId || eligibleSubstitutes.length === 0}
                        className="bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-xs px-4 py-3 rounded-xl uppercase tracking-wider transition"
                    >
                        {isPending ? "PROCESSANDO..." : "CHAMAR AUTOMÁTICO"}
                    </button>
                </div>

                {eligibleSubstitutes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-800 p-5 text-center text-sm text-zinc-500">
                        Nenhum substituto elegível na fila agora.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {eligibleSubstitutes.map((player) => (
                            <button
                                key={player.id}
                                type="button"
                                onClick={() => handleSpecificSubstitution(player)}
                                disabled={isPending || !selectedPlayerId}
                                className="rounded-xl border border-zinc-800 bg-black/20 hover:border-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed p-3 text-left transition"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-zinc-200 truncate">{player.name}</span>
                                            {player.isSub && (
                                                <span className="text-[9px] font-bold uppercase bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded">
                                                    SUB
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-zinc-500 uppercase">
                                            <span>{player.mmr ?? 0} MMR</span>
                                            <span>Fila</span>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase text-emerald-400">
                                        Chamar
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="space-y-3 border-t border-zinc-800 pt-5">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                    Histórico recente
                </span>

                {history.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-800 p-5 text-center text-sm text-zinc-500">
                        Nenhuma substituição registrada nesta partida.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {history.slice(0, 5).map((entry) => (
                            <div key={entry.id} className="rounded-xl border border-zinc-800 bg-black/20 p-3">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-sm font-bold text-zinc-200">
                                        {entry.replacedPlayer?.name ?? "Jogador"} saiu • {entry.substitutePlayer?.name ?? "Substituto"} entrou
                                    </span>
                                    <span className="text-[10px] font-mono uppercase text-zinc-500">
                                        {entry.status}
                                    </span>
                                </div>
                                <div className="mt-1 text-[11px] text-zinc-500">
                                    Pedido por {entry.requestedBy?.name ?? "Capitão"} {entry.reason ? `• ${entry.reason}` : ""}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
