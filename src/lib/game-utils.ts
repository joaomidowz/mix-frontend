// src/lib/game-utils.ts

import { players } from "@/db/schema";

// Tipagem para ajudar
type PlayerSelect = typeof players.$inferSelect;

export const hasVargas = (team: PlayerSelect[]) => 
    team.some(p => p.name.toLowerCase().includes('vargas') || p.name.toLowerCase().includes('vargão'));

export const getCaptainName = (team: PlayerSelect[]) => {
    if (!team || team.length === 0) return "TBD";
    const vargas = team.find(p => p.name.toLowerCase().includes('vargas') || p.name.toLowerCase().includes('vargão'));
    if (vargas) return "VARGÃO";
    // Ordena por wins (maior para menor)
    const sorted = [...team].sort((a, b) => (b.wins || 0) - (a.wins || 0));
    return sorted[0].name.toUpperCase();
}

export const sortByTime = (a: PlayerSelect, b: PlayerSelect) => {
    if (!a.lastPlayed && !b.lastPlayed) return 0.5 - Math.random(); 
    if (!a.lastPlayed) return -1; 
    if (!b.lastPlayed) return 1;  
    return a.lastPlayed.localeCompare(b.lastPlayed); 
}