'use client'

import { useState } from "react";
import { ConnectOverlay } from "@/components/match/connect-overlay"; // Verifique se o caminho está certo
import { MonitorPlay } from "lucide-react";

export function TestOverlayButton() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-indigo-500/20 active:scale-95"
            >
                <MonitorPlay size={16} />
                {isOpen ? "Fechar Teste" : "Testar Overlay (Mirage)"}
            </button>

            {/* Renderiza o Overlay se o botão estiver ativado */}
            {isOpen && (
                <div className="fixed inset-0 z-[9999]">
                    {/* Passamos 'de_mirage' hardcoded só para testar a imagem de fundo */}
                    <ConnectOverlay mapName="de_mirage" />
                    
                    {/* Botão de emergência para fechar caso o overlay cubra tudo */}
                    <button 
                        onClick={() => setIsOpen(false)}
                        className="fixed top-4 left-4 z-[10000] bg-red-600 text-white text-[10px] px-2 py-1 rounded"
                    >
                        X FECHAR TESTE
                    </button>
                </div>
            )}
        </>
    );
}