'use client'

import { useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { LobbyManager } from "@/components/admin/lobby-manager";
import { UpcomingMatchesGrid } from "@/components/admin/upcoming-matches-grid";
import { ActiveMatchCard } from "@/components/admin/active-match-card";
import { AdminResetButton } from "@/components/admin/admin-reset-button";
import { AdminStatsTabs } from "@/components/admin/admin-status-tabs";
import { IpConfig } from "@/components/admin/ip/ip-config";
import { MatchWithPlayers, SteamLeaderboardPlayer, IpServer, LobbyPlayer } from "@/app/types/index";
import { useEventStream } from "@/hooks/use-event-stream";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface AdminNewClientProps {
    currentAdminId: string;
    operatorName: string | null | undefined;
    history: MatchWithPlayers[];
    players: SteamLeaderboardPlayer[];
    initialData: {
        queue: LobbyPlayer[];
        matches: MatchWithPlayers[];
        autoQueueEnabled: boolean;
        servers: IpServer[];
    };
}

export function AdminNewClient({
    currentAdminId,
    operatorName,
    history,
    players,
    initialData
}: AdminNewClientProps) {
    const [activeTab, setActiveTab] = useState<'operations' | 'history' | 'subs'>('operations');
    const { data, mutate } = useSWR("/api/admin/updates", fetcher, {
        fallbackData: initialData,
        revalidateOnFocus: true
    });

    useEventStream("/api/events/stream?channel=admin", {
        onMessage: () => {
            void mutate();
        }
    });

    const matches = data?.matches ?? initialData.matches;
    const queue = data?.queue ?? initialData.queue;
    const autoQueueEnabled = data?.autoQueueEnabled ?? initialData.autoQueueEnabled;
    const servers = data?.servers ?? initialData.servers;
    const activeMatch = matches.find((match: MatchWithPlayers) => ["ACCEPTING", "VETO", "LIVE"].includes(match.status)) ?? null;

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 relative">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-end border-b border-zinc-800 pb-6">
                    <div>
                        <h1 className="text-4xl font-black text-yellow-500 italic tracking-tighter">
                            VARGAS <span className="text-white">MIX</span> ADMIN
                        </h1>
                        <p className="text-zinc-500 font-mono text-xs mt-1">OPERATOR: {operatorName}</p>
                    </div>
                    <Link href="/home" className="text-xs font-bold bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800 hover:border-yellow-500 transition">
                        Voltar para o Site
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-8">
                    <div className="flex flex-wrap gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-2 w-fit">
                        <button
                            onClick={() => setActiveTab('operations')}
                            className={`rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest transition-colors ${
                                activeTab === 'operations'
                                    ? 'bg-yellow-500 text-black'
                                    : 'text-zinc-500 hover:text-zinc-100'
                            }`}
                        >
                            Partidas
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest transition-colors ${
                                activeTab === 'history'
                                    ? 'bg-yellow-500 text-black'
                                    : 'text-zinc-500 hover:text-zinc-100'
                            }`}
                        >
                            Historico
                        </button>
                        <button
                            onClick={() => setActiveTab('subs')}
                            className={`rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest transition-colors ${
                                activeTab === 'subs'
                                    ? 'bg-yellow-500 text-black'
                                    : 'text-zinc-500 hover:text-zinc-100'
                            }`}
                        >
                            SUB
                        </button>
                    </div>

                    {activeTab === 'operations' && (
                        <>
                            <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-6">
                                <LobbyManager
                                    playersInQueue={queue}
                                    currentAdminId={currentAdminId}
                                    isAutoQueueEnabled={autoQueueEnabled}
                                    mode="operations"
                                />
                            </div>

                            <div className="pt-8 border-t border-zinc-800">
                                <UpcomingMatchesGrid matches={matches} />
                            </div>

                            {activeMatch && (
                                <div className="pt-8 border-t border-zinc-800">
                                    <ActiveMatchCard match={activeMatch} />
                                </div>
                            )}

                            <div className="pt-8 border-t border-zinc-800">
                                <IpConfig servers={servers} />
                            </div>
                        </>
                    )}

                    {activeTab === 'history' && (
                        <>
                            <div className="pt-2">
                                <AdminStatsTabs history={history} players={players} />
                            </div>

                            <AdminResetButton />
                        </>
                    )}

                    {activeTab === 'subs' && (
                        <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-6">
                            <div className="mb-6">
                                <h2 className="text-lg font-black uppercase tracking-widest text-white">Gestao de SUB</h2>
                                <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mt-2">
                                    Marque e desmarque substitutos direto na fila atual.
                                </p>
                            </div>
                            <LobbyManager
                                playersInQueue={queue}
                                currentAdminId={currentAdminId}
                                isAutoQueueEnabled={autoQueueEnabled}
                                mode="subs"
                            />
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
