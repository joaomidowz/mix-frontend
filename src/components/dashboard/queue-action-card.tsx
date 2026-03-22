'use client'

import { joinQueueAction, leaveQueueAction } from "@/app/actions/queue-actions"; 
import { useTransition } from "react";
import useSWR from "swr";
import { useEventStream } from "@/hooks/use-event-stream";

interface QueueCardProps {
    initialQueue: Array<{ id: string }>;
    userId: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function QueueActionCard({ initialQueue, userId }: QueueCardProps) {
    const [isPending, startTransition] = useTransition();
    const { data: queue, mutate } = useSWR('/api/queue', fetcher, {
        fallbackData: initialQueue,
        revalidateOnFocus: true
    });

    useEventStream('/api/events/stream?channel=queue', {
        onMessage: () => {
            void mutate();
        }
    });

    const queueCount = queue.length;
    const isInQueue = queue.some((player: { id: string }) => player.id === userId);

    const handleQueue = () => {
        startTransition(async () => {
            if (isInQueue) await leaveQueueAction(userId);
            else await joinQueueAction(userId);
            void mutate();
        });
    };

    return (
        <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 p-8 rounded-2xl shadow-2xl flex flex-col items-center justify-center gap-6 min-h-[300px] relative overflow-hidden group">
            
            {/* Background Effect */}
            <div className={`absolute inset-0 bg-gradient-to-br from-transparent to-zinc-900/80 transition-opacity duration-500 ${isInQueue ? 'opacity-100' : 'opacity-50'}`} />
            
            {/* Status Text */}
            <div className="relative z-10 text-center space-y-2">
                <h2 className="text-3xl font-black italic text-white uppercase tracking-tighter">
                    {isInQueue ? "VOCÊ ESTÁ NA FILA" : "PROCURAR PARTIDA"}
                </h2>
                <p className="text-zinc-500 font-mono text-sm">
                    {queueCount} Jogadores aguardando...
                </p>
            </div>

            {/* Action Button */}
            <button
                onClick={handleQueue}
                disabled={isPending}
                className={`
                    relative z-10 px-10 py-4 rounded-xl font-bold text-lg tracking-widest uppercase transition-all duration-300 transform hover:scale-105 active:scale-95
                    ${isInQueue 
                        ? 'bg-red-500/10 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white' 
                        : 'bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_30px_rgba(234,179,8,0.3)]'
                    }
                `}
            >
                {isPending ? "PROCESSANDO..." : isInQueue ? "CANCELAR BUSCA" : "INICIAR BUSCA"}
            </button>

            {isInQueue && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-800">
                    <div className="h-full bg-yellow-500 animate-[loading_2s_ease-in-out_infinite]" style={{width: '30%'}} />
                </div>
            )}
        </div>
    );
}
