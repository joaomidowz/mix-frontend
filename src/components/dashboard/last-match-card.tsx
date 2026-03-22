import Link from "next/link";

export function LastMatchCard({ lastMatch }: { lastMatch: any }) {
    if (!lastMatch) {
        return (
            <div className="bg-zinc-900/30 border border-zinc-800 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-zinc-600 h-full min-h-[200px]">
                <span>Sem histórico recente</span>
            </div>
        )
    }

    const isWin = lastMatch.winner === lastMatch.myTeam; // Lógica simplificada

    return (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 flex flex-col gap-4 h-full relative overflow-hidden">
             <div className="flex justify-between items-center z-10">
                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Última Partida</h3>
                <span className={`px-2 py-1 rounded text-[10px] font-bold ${isWin ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                    {isWin ? 'VITÓRIA' : 'DERROTA'}
                </span>
             </div>

             <div className="flex-1 flex items-center justify-between z-10">
                 <div className="text-center">
                     <div className="text-2xl font-black text-white">{lastMatch.myScore}</div>
                     <div className="text-[10px] text-zinc-500">SEU TIME</div>
                 </div>
                 <div className="text-zinc-600 font-black text-xl">X</div>
                 <div className="text-center">
                     <div className="text-2xl font-black text-white opacity-50">{lastMatch.enemyScore}</div>
                     <div className="text-[10px] text-zinc-500">INIMIGO</div>
                 </div>
             </div>

             <div className="z-10 text-center">
                <div className="text-yellow-500 font-bold uppercase text-sm">{lastMatch.mapName}</div>
                <div className="text-zinc-600 text-[10px]">{lastMatch.date}</div>
             </div>
        </div>
    );
}