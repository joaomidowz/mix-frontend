'use client'

import { useEffect, useState, useTransition } from "react";

export function AutoQueueSwitch({ initialState }: { initialState: boolean }) {
    const [isEnabled, setIsEnabled] = useState(initialState);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setIsEnabled(initialState);
    }, [initialState]);

    const handleToggle = () => {
        startTransition(async () => {
            const response = await fetch("/api/admin/settings/auto-queue/toggle", {
                method: "POST"
            });

            const res = await response.json().catch(() => ({ success: false }));

            if (response.ok && res.success) {
                setIsEnabled(res.mode === "true");
            }
        });
    };

    return (
        <div 
            className={`
                flex items-center justify-between p-4 rounded-xl border transition-all duration-500 mt-4
                ${isEnabled 
                    ? 'bg-emerald-900/20 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                    : 'bg-zinc-900/40 border-zinc-800'
                }
                ${isPending ? 'opacity-50 cursor-wait' : ''}
            `}
        >
            <div className="flex flex-col gap-0.5">
                <span className={`text-xs font-black uppercase tracking-wider transition-colors ${isEnabled ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    Fila Automática
                </span>
                <span className="text-[10px] font-mono text-zinc-600">
                    {isEnabled ? 'Startando com 10 players' : 'Sistema pausado'}
                </span>
            </div>

            <button 
                onClick={handleToggle}
                disabled={isPending}
                className={`
                    relative w-12 h-7 rounded-full transition-all duration-300 focus:outline-none 
                    ${isEnabled 
                        ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.6)]' 
                        : 'bg-zinc-800 border border-zinc-700 hover:border-zinc-600'
                    }
                `}
            >
                {/* A Bolinha (Knob) */}
                <span 
                    className={`
                        absolute top-1 left-1 bg-white w-5 h-5 rounded-full shadow-sm transition-transform duration-300 ease-spring
                        ${isEnabled ? 'translate-x-5' : 'translate-x-0'}
                    `} 
                />
            </button>
        </div>
    );
}
