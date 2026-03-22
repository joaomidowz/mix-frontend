// src/components/player/matches-showcase/index.tsx
'use client'

import useSWR from 'swr';
import { MatchWithPlayers } from "@/app/types/index";
import { MatchCard } from "@/components/player/matches/match-card";
import { useEventStream } from "@/hooks/use-event-stream";

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface MatchesShowcaseProps {
    matches: MatchWithPlayers[];
    userMatchId?: string | null;
}

export function MatchesShowcase({ matches: initialMatches, userMatchId }: MatchesShowcaseProps) {
    const { data: matches, mutate } = useSWR('/api/match/public', fetcher, {
        fallbackData: initialMatches,
        revalidateOnFocus: false,
        revalidateOnReconnect: true,
        dedupingInterval: 10000,
    });

    useEventStream('/api/events/stream?channel=queue', {
        onMessage: () => {
            void mutate();
        }
    });

    const liveMatches = matches?.filter((m: any) => m.status === 'LIVE' || m.status === 'VETO') || [];
    const upcomingMatches = matches?.filter((m: any) => m.status === 'ACCEPTING' || m.status === 'SCHEDULED') || [];

    if (!matches || matches.length === 0) {
        return (
            <div className="w-full py-12 border border-zinc-800 border-dashed rounded-xl flex flex-col items-center justify-center text-zinc-600 gap-2 bg-zinc-900/20 font-mono text-xs uppercase tracking-widest">
                Nenhuma partida ativa
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-in slide-in-from-right-4 duration-700">
            {/* SEÇÃO AO VIVO */}
            {liveMatches.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-4">EM OPERAÇÃO</h3>
                    {liveMatches.map((match: any) => (
                        <MatchCard key={match.id} match={match} userMatchId={userMatchId} />
                    ))}
                </div>
            )}

            {/* SEÇÃO PRÓXIMOS */}
            {upcomingMatches.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4">PRÓXIMOS CONFRONTOS</h3>
                    {upcomingMatches.map((match: any) => (
                        <MatchCard key={match.id} match={match} userMatchId={userMatchId} />
                    ))}
                </div>
            )}
        </div>
    );
}
