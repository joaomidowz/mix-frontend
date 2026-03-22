import { Match } from "@/app/types"; // Ajuste o import do tipo

interface HistoryHeaderProps {
    match: Match;
    isOpen: boolean;
    onToggle: () => void;
}

export function HistoryHeader({ match, isOpen, onToggle }: HistoryHeaderProps) {
    const isTeam1Win = (match.score1 || 0) > (match.score2 || 0);

    return (
        <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 cursor-pointer select-none relative z-10" onClick={onToggle}>
            
            {/* DATA E MAPA */}
            <div className="flex flex-col items-center md:items-start min-w-[100px]">
                <span className="text-xs text-zinc-400 font-mono">
                    {match.date ? new Date(match.date).toLocaleDateString('pt-BR') : '-'}
                </span>
                <span className="text-sm font-bold text-zinc-200 uppercase bg-zinc-950/60 border border-zinc-700/50 px-3 py-1 rounded mt-1 shadow-sm backdrop-blur-md transition-colors group-hover:border-zinc-500/50">
                    {match.mapName || 'Indefinido'}
                </span>
            </div>

            {/* PLACAR */}
            <div className="flex items-center gap-6 flex-1 justify-center w-full md:w-auto">
                <div className={`text-right flex-1 font-black text-lg truncate drop-shadow-md ${match.team1Name?.includes('VARGÃO') ? 'text-yellow-500' : 'text-blue-400'} ${!isTeam1Win && 'opacity-70 blur-[0.5px] grayscale'}`}>
                    {match.team1Name}
                </div>
                
                <div className="bg-black/40 px-4 py-2 rounded-lg border border-white/10 font-mono text-2xl font-bold text-white whitespace-nowrap shadow-xl backdrop-blur-md group-hover:border-white/20 transition-colors">
                    {match.score1} : {match.score2}
                </div>

                <div className={`text-left flex-1 font-black text-lg truncate drop-shadow-md ${match.team2Name?.includes('VARGÃO') ? 'text-yellow-500' : 'text-white'} ${isTeam1Win && 'opacity-70 blur-[0.5px] grayscale'}`}>
                    {match.team2Name}
                </div>
            </div>

            {/* ÍCONE SETA */}
            <div className="text-zinc-500">
                <svg className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'rotate-180 text-yellow-500' : 'group-hover:text-zinc-300'}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </div>
        </div>
    )
}