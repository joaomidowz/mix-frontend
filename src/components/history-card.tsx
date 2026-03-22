// src/components/history-card.tsx
'use client'

import { getMapImage } from "@/utils/maps";
import { HistoryBackground } from "./history/history-background";
import { HistoryHeader } from "./history/history-header";
import { HistoryDetails } from "./history/history-details";
import { HistoryCardProps } from "@/app/types"; 

export function HistoryCard({ match, isOpen, isAdmin = false, onToggle, onDeleteClick }: HistoryCardProps) {
    const bgImage = getMapImage(match.mapName);

    return (
        <div 
            className={`relative group overflow-hidden border rounded-lg transition-all duration-500 
            ${isOpen 
                ? 'border-yellow-500/50 shadow-lg shadow-yellow-500/10' 
                : 'border-zinc-800 hover:border-zinc-600'
            }`}
        >
            {/* Componente Visual (Fundo) */}
            <HistoryBackground image={bgImage} isOpen={isOpen} />
            
            {/* Cabeçalho (Resumo) */}
            <HistoryHeader 
                match={match} 
                isOpen={isOpen} 
                onToggle={onToggle} 
            />
            
            {/* Detalhes (Expandido) */}
            <HistoryDetails 
                match={match} 
                isOpen={isOpen} 
                isAdmin={isAdmin} 
                onDelete={() => onDeleteClick(match.id)} 
            />
        </div>
    );
}