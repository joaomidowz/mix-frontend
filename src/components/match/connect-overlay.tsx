'use client'

import { useState, useEffect } from "react";
import { CS2_MAPS } from "@/lib/constants";
import { getIp } from "@/app/actions/lobby-actions"; // <--- Ajuste o caminho se salvou em outro lugar

export function ConnectOverlay({ mapName }: { mapName: string }) {
    const [minimized, setMinimized] = useState(false);
    const [connectionString, setConnectionString] = useState("Carregando...");
    
    // 1. Busca o IP no Client-Side assim que o componente monta
    useEffect(() => {
        getIp().then(({ ip, password }) => {
            if (ip) {
                setConnectionString(`connect ${ip}; password ${password}`);
            } else {
                setConnectionString("Aguardando servidor...");
            }
        });
    }, []);

        useEffect(() => {
        const audio = new Audio('/sounds/match-start.mp3');
        audio.volume = 0.3;
        audio.play().catch((e) => {
            // Falha ao reproduzir o som (ex: bloqueio do navegador)
            console.warn("Não foi possível reproduzir o som de partida encontrada:", e);
        });
    }, []);

    // 2. Encontrar os dados do mapa atual para pegar a imagem
    const mapData = CS2_MAPS.find(m => m.name === mapName || m.id === mapName);
    const bgImageUrl = mapData?.img; // Certifique-se que no constants tem a prop .img

    // --- ESTADO MINIMIZADO ---
    if (minimized) {
        return (
            <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2">
                <div className="bg-emerald-900/40 border border-emerald-500/50 p-4 rounded-xl flex items-center gap-4 shadow-[0_0_20px_rgba(16,185,129,0.2)] relative overflow-hidden backdrop-blur-md">
                    
                    {/* Fundo sutil na barra minimizada */}
                    {bgImageUrl && (
                        <div className="absolute inset-0 z-0">
                            <img src={bgImageUrl} className="w-full h-full object-cover opacity-20 grayscale" alt="" />
                            <div className="absolute inset-0 bg-gradient-to-r from-zinc-900/90 to-zinc-900/50" />
                        </div>
                    )}

                    <div className="flex items-center gap-3 relative z-10">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                        </span>
                        <div>
                            <span className="font-bold text-emerald-400 block leading-none text-xs uppercase tracking-wider">Partida em Andamento</span>
                            <span className="text-[10px] text-zinc-300 uppercase font-mono mt-0.5 block">Mapa: {mapName}</span>
                        </div>
                    </div>
                    
                    <button
                        onClick={() => setMinimized(false)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-4 py-2 rounded-lg transition uppercase tracking-widest relative z-10 shadow-lg"
                    >
                        VER DADOS
                    </button>
                </div>
            </div>
        );
    }

    // --- ESTADO EXPANDIDO (MODAL) ---
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-300">
            <div className="relative w-full max-w-3xl bg-zinc-900 border border-zinc-700 rounded-3xl p-8 md:p-12 text-center shadow-2xl overflow-hidden group">
                
                {/* --- BACKGROUND DO MAPA --- */}
                {bgImageUrl && (
                    <div className="absolute inset-0 z-0 select-none pointer-events-none">
                        <img
                            src={bgImageUrl}
                            alt={mapName}
                            className="w-full h-full object-cover opacity-40 grayscale-[50%] blur-[1px] scale-110 group-hover:scale-100 transition-transform duration-1000 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-black/40" />
                        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10 bg-repeat" />
                    </div>
                )}

                {/* --- CONTEÚDO --- */}
                <div className="relative z-10 space-y-8">
                    <div>
                        <h2 className="text-4xl md:text-7xl font-black text-white italic tracking-tighter drop-shadow-2xl uppercase">
                            PARTIDA INICIADA
                        </h2>
                        <div className="flex justify-center items-center gap-2 mt-2">
                             <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"/>
                             <p className="text-emerald-400 font-bold text-lg uppercase tracking-[0.2em] drop-shadow-lg">
                                MAPA: <span className="text-white">{mapName}</span>
                            </p>
                        </div>
                    </div>

                    <div
                        className="bg-black/50 p-6 md:p-8 rounded-2xl border border-white/10 hover:border-emerald-500/50 hover:bg-black/70 transition-all cursor-pointer relative group/copy backdrop-blur-md"
                        onClick={() => {
                            navigator.clipboard.writeText(connectionString);
                            // Opcional: Adicionar um toast de feedback aqui
                        }}
                    >
                        <p className="text-zinc-400 text-[10px] font-bold mb-4 uppercase tracking-[0.2em]">Clique na caixa para copiar</p>
                        
                        <div className="text-yellow-500 font-mono text-lg md:text-2xl font-bold break-all drop-shadow-sm selection:bg-yellow-500 selection:text-black">
                            {connectionString}
                        </div>

                        <div className="absolute inset-0 flex items-center justify-center bg-black/80 opacity-0 group-hover/copy:opacity-100 transition-opacity rounded-2xl">
                            <span className="text-emerald-500 font-bold uppercase tracking-widest text-sm animate-bounce">
                                Copiar para Clipboard
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={() => setMinimized(true)}
                        className="text-zinc-500 hover:text-white text-xs font-bold underline underline-offset-4 decoration-zinc-700 hover:decoration-white transition uppercase tracking-widest"
                    >
                        Minimizar aviso e ver estatísticas
                    </button>
                </div>
            </div>
        </div>
    );
}