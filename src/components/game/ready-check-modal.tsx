'use client'

import { useTransition, useEffect } from "react";
import { acceptMatchAction } from "@/app/actions/lobby-actions";
import { useRouter } from "next/navigation";
import useSWR from 'swr';
import { useEventStream } from "@/hooks/use-event-stream";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function ReadyCheckModal() {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const { data, mutate } = useSWR('/api/user/check-match', fetcher, {
        revalidateOnFocus: true
    });

    useEventStream('/api/events/stream?channel=user', {
        onMessage: () => {
            void mutate();
        }
    });

    const match = data?.match;
    const playerStatus = data?.playerStatus;

    // A variável mágica que define se mostra E toca
    const shouldShow = match?.status === 'ACCEPTING' && !playerStatus?.hasAccepted;

    // --- TOCAR SOM ---
    useEffect(() => {
        if (shouldShow) {
            // AJUSTE O CAMINHO AQUI SE NECESSÁRIO
            // Se o arquivo está solto dentro de "public", use apenas barra "/"
            const audio = new Audio('/sounds/match-found.mp3'); 
            
            audio.volume = 0.5;
            
            // Tenta tocar e avisa no console se der erro
            const playPromise = audio.play();
            
            if (playPromise !== undefined) {
                playPromise.catch((error) => {
                    console.warn("⚠️ O navegador bloqueou o som automático no F5 (normal):", error);
                });
            }
        }
    }, [shouldShow]); // Importante: Monitora shouldShow

    useEffect(() => {
        if (match && (match.status === 'VETO' || match.status === 'LIVE')) {
            router.push(`/lobby/${match.id}`);
        }
    }, [match, router]);

    if (!shouldShow) return null;

    const handleAccept = () => {
        startTransition(async () => {
            if (match?.id) {
                await acceptMatchAction(match.id);
                // O router.push acontece no useEffect acima ou aqui
            }
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md animate-in zoom-in-95 duration-200">
             {/* ... (resto do visual igual) ... */}
            <div className="w-full max-w-lg bg-zinc-900 border-2 border-emerald-500 rounded-3xl p-10 text-center shadow-[0_0_100px_rgba(16,185,129,0.2)] relative overflow-hidden">
                <div className="relative z-10 space-y-8">
                    <div>
                        <h2 className="text-4xl md:text-5xl font-black text-white italic tracking-tighter uppercase drop-shadow-xl">
                            PARTIDA ENCONTRADA
                        </h2>
                        <p className="text-emerald-400 font-bold text-sm uppercase tracking-widest mt-2">
                            CONFIRME SUA PRESENÇA NO MIX
                        </p>
                    </div>

                    <button 
                        onClick={handleAccept} 
                        disabled={isPending}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-black text-2xl py-6 rounded-xl shadow-xl transition-all hover:scale-105 active:scale-95"
                    >
                        {isPending ? "ENTRANDO..." : "ACEITAR"}
                    </button>
                </div>
            </div>
        </div>
    );
}
