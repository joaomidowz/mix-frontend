export function ServerStatusBar({ 
  queueCount, 
  activeMatches, 
  isVargasQueuing,
  isVargasInGame
}: { 
  queueCount: number; 
  activeMatches: number; 
  isVargasQueuing: boolean;
  isVargasInGame: boolean;
}) {
  const isVargasActive = isVargasQueuing || isVargasInGame;
  const statusLabel = isVargasInGame ? "Mix Creator em game" : "Mix Creator na fila";

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
      <StatItem label="Jogadores na Fila" value={queueCount} icon="👥" color="text-white" />
      <StatItem label="Partidas ao Vivo" value={activeMatches} icon="🔥" color="text-red-500" animate />
      
      {/* Indicador Especial da marca */}
      <div className={`col-span-2 md:col-span-2 flex items-center justify-center gap-3 p-3 rounded-xl border ${isVargasActive ? 'bg-yellow-500/10 border-yellow-500 animate-pulse' : 'bg-zinc-900/50 border-zinc-800'}`}>
         {isVargasActive ? (
             <>
                <span className="text-2xl">👑</span>
                <div className="flex flex-col leading-none">
                    <span className="text-[10px] text-yellow-500 font-bold uppercase tracking-widest">Alerta</span>
                    <span className="text-sm font-bold text-white">{statusLabel}</span>
                </div>
             </>
         ) : (
             <span className="text-zinc-600 text-xs font-mono uppercase tracking-widest">Mix Creator offline</span>
         )}
      </div>
    </div>
  );
}

function StatItem({ label, value, icon, color, animate }: any) {
    return (
        <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded-xl flex items-center gap-3">
            <div className="text-xl">{icon}</div>
            <div className="flex flex-col">
                <span className={`text-xl font-black ${color} ${animate && 'animate-pulse'}`}>{value}</span>
                <span className="text-[10px] text-zinc-500 uppercase font-mono">{label}</span>
            </div>
        </div>
    )
}
