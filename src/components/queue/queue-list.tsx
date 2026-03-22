'use client'

import useSWR from 'swr';
import { useEventStream } from "@/hooks/use-event-stream";

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface QueueData {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    joinedAt: Date | null;
    mmr?: number | null;
    currentStreak?: number | null;
}

type QueuePlayer = QueueData;

// Interface que resolve o erro "Cannot find name 'QueueListProps'"
interface QueueListProps {
    queueData: QueueData[];
    currentUserId?: string | null;
}

export function QueueList({ queueData: initialData, currentUserId }: QueueListProps) {
    const { data: queueData, mutate } = useSWR('/api/queue', fetcher, {
        fallbackData: initialData,
        revalidateOnFocus: true
    });

    useEventStream('/api/events/stream?channel=queue', {
        onMessage: () => {
            void mutate();
        }
    });

    return (
        <div className="w-full flex flex-col gap-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 animate-in fade-in duration-500">
                {queueData.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center h-32 text-zinc-600 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/20">
                        <p className="text-sm font-mono uppercase">A fila está vazia</p>
                    </div>
                ) : (
                    queueData.map((player: QueuePlayer, index: number) => {
                        const isMe = player.id === currentUserId;
                        const isOnFire = (player.currentStreak ?? 0) >= 2;
                        return (
                            <div 
                                key={player.id}
                                className={`relative flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 ${
                                    isOnFire
                                        ? 'bg-gradient-to-br from-orange-500/10 via-zinc-900/80 to-red-500/10 border-orange-500/40 shadow-[0_0_24px_rgba(249,115,22,0.18)]'
                                        : isMe
                                            ? 'bg-yellow-500/10 border-yellow-500/50 shadow-lg'
                                            : 'bg-zinc-900/60 border-zinc-800/60'
                                }`}
                            >
                                <div className="relative shrink-0">
                                    {isOnFire && (
                                        <>
                                            <div className="absolute inset-0 rounded-lg bg-orange-500/30 blur-md scale-125 animate-pulse" />
                                            <div className="absolute -top-2 -right-1 z-10 text-sm drop-shadow-[0_0_10px_rgba(249,115,22,0.9)] animate-[pulse_1.6s_ease-in-out_infinite]">
                                                🔥
                                            </div>
                                        </>
                                    )}
                                    <img
                                        src={player.avatarUrl || "/placeholder.png"}
                                        className={`relative z-10 w-10 h-10 rounded-lg object-cover border ${
                                            isOnFire
                                                ? 'border-orange-400 shadow-[0_0_18px_rgba(249,115,22,0.45)]'
                                                : isMe
                                                    ? 'border-yellow-500'
                                                    : 'border-zinc-700'
                                        }`}
                                        alt=""
                                    />
                                </div>
                                <div className="flex flex-col overflow-hidden">
                                    <span className={`text-xs font-bold truncate ${
                                        isOnFire
                                            ? 'text-orange-300'
                                            : isMe
                                                ? 'text-yellow-500'
                                                : 'text-zinc-200'
                                    }`}>{player.name}</span>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-[9px] font-mono text-zinc-500">#{index + 1}</span>
                                        {player.mmr && <span className="text-[9px] bg-black/40 text-zinc-400 px-1.5 rounded font-mono">{player.mmr}</span>}
                                    </div>
                                </div>
                                {isMe && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(234,179,8,0.8)]" />}
                            </div>
                        )
                    })
                )}
            </div>
        </div>
    );
}
