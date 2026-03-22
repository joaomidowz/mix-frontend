'use client'

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Tipagem básica (depois podemos melhorar importando do schema)
interface LobbyClientProps {
  match: {
    id: string;
    team1Name: string | null;
    team2Name: string | null;
    status: string;
    map: string | null;
    serverIp: string | null;
  };
  players: {
    steamId: string;
    name: string | null;
    avatar: string | null;
    team: string | null;
    isCaptain: boolean | null;
  }[];
  currentUser: any;
}

export function LobbyClient({ match, players, currentUser }: LobbyClientProps) {
  const router = useRouter();

  // Polling: Atualiza a tela a cada 3 segundos para ver se mudou algo (Ex: IP apareceu)
  useEffect(() => {
    const interval = setInterval(() => {
      router.refresh();
    }, 3000);
    return () => clearInterval(interval);
  }, [router]);

  // Separa os times
  const teamA = players.filter(p => p.team === 'TEAM_A');
  const teamB = players.filter(p => p.team === 'TEAM_B');

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* HEADER DA PARTIDA */}
      <div className="text-center space-y-4 border-b border-zinc-800 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/50 text-red-500 text-xs font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-red-500"/>
            STATUS: {match.status}
        </div>
        
        <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter text-white">
          {match.team1Name || "Time A"} <span className="text-zinc-600 mx-2">VS</span> {match.team2Name || "Time B"}
        </h1>
        
        {match.map ? (
            <div className="text-2xl font-bold text-yellow-500">MAPA: {match.map}</div>
        ) : (
            <div className="text-zinc-500 font-mono">AGUARDANDO VETO...</div>
        )}
      </div>

      {/* ÁREA DOS TIMES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* TIME A */}
        <TeamCard name={match.team1Name || "Time A"} players={teamA} side="CT" />

        {/* TIME B */}
        <TeamCard name={match.team2Name || "Time B"} players={teamB} side="TR" />
        
      </div>

      {/* SERVER INFO (Só aparece se tiver IP) */}
      {match.serverIp && (
        <div className="bg-zinc-900 border border-emerald-500/50 p-6 rounded-xl text-center space-y-4 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
            <h3 className="text-emerald-400 font-bold tracking-widest uppercase">Servidor Disponível</h3>
            <div className="font-mono bg-black p-4 rounded text-xl select-all cursor-text text-white">
                connect {match.serverIp}
            </div>
            <p className="text-xs text-zinc-500">Copie o comando acima e cole no console do CS2</p>
        </div>
      )}

    </div>
  );
}

// Sub-componente visual para os cards dos times
function TeamCard({ name, players, side }: { name: string, players: any[], side: 'CT' | 'TR' }) {
    const color = side === 'CT' ? 'text-blue-400' : 'text-yellow-500';
    const border = side === 'CT' ? 'border-blue-500/30' : 'border-yellow-500/30';

    return (
        <div className={`bg-zinc-900/50 border ${border} rounded-2xl p-6`}>
            <h2 className={`text-2xl font-black mb-6 ${color} flex justify-between`}>
                {name}
                <span className="text-sm opacity-50 font-mono self-center">{side}</span>
            </h2>

            <div className="space-y-3">
                {players.map(p => (
                    <div key={p.steamId} className="flex items-center gap-3 p-2 rounded-lg bg-black/20 hover:bg-black/40 transition">
                        <img src={p.avatar || "/placeholder.png"} className="w-10 h-10 rounded" />
                        <div className="flex flex-col">
                            <span className="font-bold text-zinc-200 text-sm">{p.name}</span>
                            {p.isCaptain && <span className="text-[10px] text-yellow-500 font-mono">CAPITÃO</span>}
                        </div>
                    </div>
                ))}
                {/* Preenche slots vazios se tiver menos de 5 */}
                {Array.from({ length: 5 - players.length }).map((_, i) => (
                     <div key={i} className="h-14 border border-zinc-800/50 border-dashed rounded-lg flex items-center justify-center text-zinc-700 text-xs font-mono">
                        Vazio
                     </div>
                ))}
            </div>
        </div>
    )
}