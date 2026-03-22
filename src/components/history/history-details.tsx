import { HistoryDetailsProps } from "@/app/types"; // Certifique-se que o import está certo

// 1. Adicione "isAdmin = false" na desestruturação
export function HistoryDetails({ match, isOpen, isAdmin = false, onDelete }: HistoryDetailsProps) {
    if (!isOpen) return null;

    const roster1List = match.roster1 && match.roster1 !== "Ver detalhes" ? match.roster1.split(',') : [];
    const roster2List = match.roster2 && match.roster2 !== "Ver detalhes" ? match.roster2.split(',') : [];

    return (
        <div className="bg-black/60 border-t border-white/10 p-6 animate-in slide-in-from-top-2 backdrop-blur-md relative z-10">
            <div className="grid grid-cols-2 gap-8 mb-6">
                
                {/* Time 1 */}
                <div className="text-right space-y-1">
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 border-b border-white/10 pb-1">
                        Line-up {match.team1Name}
                    </h4>
                    {roster1List.length > 0 ? roster1List.map((name, i) => (
                        <div key={i} className="text-sm text-zinc-200 font-mono hover:text-white transition drop-shadow-sm">{name.trim()}</div>
                    )) : <span className="text-xs text-zinc-500 italic">Sem registros</span>}
                </div>
                
                {/* Time 2 */}
                <div className="text-left space-y-1">
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 border-b border-white/10 pb-1">
                        Line-up {match.team2Name}
                    </h4>
                    {roster2List.length > 0 ? roster2List.map((name, i) => (
                        <div key={i} className="text-sm text-zinc-200 font-mono hover:text-white transition drop-shadow-sm">{name.trim()}</div>
                    )) : <span className="text-xs text-zinc-500 italic">Sem registros</span>}
                </div>
            </div>

            {/* 2. ENVOLVA O BOTÃO COM A VERIFICAÇÃO isAdmin */}
            {isAdmin && (
                <div className="flex justify-end pt-4 border-t border-white/10">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        className="text-xs flex items-center gap-2 text-red-400 hover:text-white hover:bg-red-600/80 px-4 py-2 rounded transition font-bold uppercase tracking-wider backdrop-blur-sm bg-black/20 hover:shadow-lg"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                        Excluir Partida
                    </button>
                </div>
            )}
        </div>
    )
}