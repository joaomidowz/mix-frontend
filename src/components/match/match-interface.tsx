'use client'

import useSWR from 'swr';
import { acceptMatchAction } from "@/app/actions/lobby-actions";
import { useTransition, useMemo } from "react";
import { MapVeto_V2 } from "./map-veto-v2";
import { ConnectOverlay } from "./connect-overlay";
import { MatchInterfaceProps } from "@/app/types";
import { useEventStream } from "@/hooks/use-event-stream";
import { MatchPlayer } from "@/app/types/index";
import { SubstitutionPanel } from "./substitution-panel";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function MatchInterface({ 
    match: initialMatch, 
    players: initialPlayers, 
    currentUserId, 
    isAdmin, 
    vetoHistory: initialVetoHistory
}: MatchInterfaceProps) {
    const [isPending, startTransition] = useTransition();

    const { data, mutate } = useSWR(`/api/match/${initialMatch.id}`, fetcher, {
        fallbackData: { match: initialMatch, players: initialPlayers, vetoHistory: initialVetoHistory },
        revalidateOnFocus: true
    });

    useEventStream(`/api/events/stream?channel=match:${initialMatch.id}`, {
        onMessage: () => {
            void mutate();
        }
    });

    // 2. GARANTIA DE DADOS: Se o data sumir por um milissegundo, usamos o inicial
    const match = data?.match || initialMatch;
    const players = data?.players || initialPlayers;
    const vetoHistory = data?.vetoHistory || initialVetoHistory;

    // 3. CÁLCULOS SEGUROS (Usando optional chaining '?.')
    const teamA = useMemo(() => players?.filter((p: MatchPlayer) => p.team === 'TEAM_A') || [], [players]);
    const teamB = useMemo(() => players?.filter((p: MatchPlayer) => p.team === 'TEAM_B') || [], [players]);
    const me = useMemo(() => players?.find((p: MatchPlayer) => p.id === currentUserId), [players, currentUserId]);

    const handleAccept = () => { 
        startTransition(async () => { 
            await acceptMatchAction(match.id); 
        }); 
    };

    // 4. GUARDIAO: Se por algum motivo bizarro ainda não houver match, não renderiza erro
    if (!match?.status) return <div className="text-zinc-500 font-mono text-xs p-8 text-center">SINCRONIZANDO LOBBY...</div>;

    return (
        <div className="w-full max-w-7xl mx-auto animate-in fade-in duration-700 relative">

            {/* OVERLAY SE ESTIVER LIVE */}
            {match.status === 'LIVE' && match.map && <ConnectOverlay mapName={match.map} />}

            {/* STATUS BAR */}
            {match.status !== 'LIVE' && (
                <div className="flex flex-col items-center justify-center mb-12 space-y-3">
                    <div className="px-6 py-2 rounded-full border text-sm font-black uppercase tracking-widest bg-zinc-900 border-zinc-700 text-zinc-400 shadow-lg">
                        {match.status === 'ACCEPTING' && "AGUARDANDO CHECK-IN"}
                        {match.status === 'VETO' && "FASE DE VETOS"}
                        {match.status === 'FINISHED' && "PARTIDA FINALIZADA"}
                    </div>
                </div>
            )}

            {/* TIMES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-24 relative mb-12">
                <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex-col items-center justify-center w-20 h-20 bg-zinc-950 rounded-full border-4 border-zinc-900 shadow-xl">
                    <span className="font-black text-zinc-700 italic text-2xl">VS</span>
                </div>
                <TeamList name={match.team1Name || "Time A"} players={teamA} color="text-yellow-500" side="left" />
                <TeamList name={match.team2Name || "Time B"} players={teamB} color="text-blue-500" side="right" />
            </div>

            {/* AÇÃO PRINCIPAL */}
            <div className="w-full border-t border-zinc-800 pt-10">
                <div className="max-w-5xl mx-auto">
                    {match.status === 'ACCEPTING' && (
                        <div className="bg-zinc-900/50 border border-zinc-700 rounded-2xl p-8 flex flex-col items-center gap-8 text-center shadow-2xl backdrop-blur-sm animate-in slide-in-from-bottom-4">
                            <div className="space-y-2">
                                <h3 className="text-white font-black text-3xl uppercase tracking-tight">Check-in Obrigatório</h3>
                                <p className="text-sm text-zinc-400">Todos os 10 jogadores devem confirmar presença.</p>
                            </div>
                            <div className="w-full max-w-md flex gap-1 justify-center h-4 bg-black/50 rounded-full overflow-hidden p-1 border border-zinc-800">
                                {players.map((p: MatchPlayer) => (
                                    <div key={p.id} className={`h-full flex-1 rounded-full transition-all duration-500 ${p.hasAccepted ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]' : 'bg-zinc-800'}`} />
                                ))}
                            </div>
                            {me && !me.hasAccepted ? (
                                <button onClick={handleAccept} disabled={isPending} className="w-full max-w-md bg-green-600 hover:bg-green-500 text-white font-black py-5 rounded-xl text-xl shadow-[0_0_30px_rgba(34,197,94,0.3)] transition transform active:scale-95 uppercase tracking-wider">
                                    {isPending ? "Confirmando..." : "ACEITAR PARTIDA"}
                                </button>
                            ) : (
                                <div className="bg-zinc-800/80 border border-zinc-600 px-10 py-4 rounded-xl text-zinc-300 font-bold text-lg flex items-center gap-3 animate-pulse">
                                    <span className="text-green-500 text-2xl">✓</span> VOCÊ ESTÁ PRONTO
                                </div>
                            )}
                        </div>
                    )}

                    {match.status === 'VETO' && (
                        <div className="animate-in zoom-in-95 slide-in-from-bottom-4 duration-500">
                            <MapVeto_V2
                                matchId={match.id}
                                vetoHistory={vetoHistory}
                                userTeam={me?.team || null}
                                isCaptain={me?.isCaptain || false}
                                isAdmin={isAdmin}
                                team1Name={match.team1Name || "Time A"}
                                team2Name={match.team2Name || "Time B"}
                            />
                        </div>
                    )}

                    {match.status === 'LIVE' && (
                        <div className="animate-in slide-in-from-bottom-4 duration-500">
                            <SubstitutionPanel
                                matchId={match.id}
                                players={players}
                                userId={currentUserId}
                                userTeam={me?.team || null}
                                isAdmin={isAdmin}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Subcomponente com proteção contra MMR nulo
function TeamList({ name, players, color, side }: { name: string, players: MatchPlayer[], color: string, side: 'left' | 'right' }) {
    const isRight = side === 'right';
    const avgMmr = players.length > 0 
        ? Math.round(players.reduce((acc, p) => acc + (p.mmr || 0), 0) / players.length)
        : 0;

    return (
        <div className={`flex flex-col gap-4 w-full`}>
            <div className={`border-b-4 ${isRight ? 'border-blue-500/30 lg:text-right items-end' : 'border-yellow-500/30 lg:text-left items-start'} pb-4 w-full mb-2 flex flex-col`}>
                <h3 className={`font-black text-3xl md:text-4xl uppercase tracking-tighter ${color} drop-shadow-md`}>{name}</h3>
                <div className={`flex items-center gap-3 mt-2`}>
                    <span className="bg-zinc-900 text-zinc-500 text-[10px] font-mono font-bold px-3 py-1 rounded border border-zinc-800 uppercase tracking-wider">
                        AVG MMR: <span className="text-white">{avgMmr}</span>
                    </span>
                </div>
            </div>
            <div className="w-full space-y-3">
                {players.map((p) => (
                    <div key={p.id} className={`relative flex items-center gap-4 bg-zinc-900/40 border p-3 rounded-xl transition-all duration-300 hover:bg-zinc-900/80 hover:scale-[1.01] ${p.hasAccepted ? 'border-zinc-700/50' : 'border-red-900/20 opacity-60 grayscale'} ${isRight ? 'flex-row-reverse text-right' : 'flex-row text-left'}`}>
                        <div className="relative shrink-0">
                            <img src={p.avatarUrl || "/placeholder.png"} className={`w-14 h-14 rounded-xl object-cover border-2 shadow-md ${p.hasAccepted ? 'border-zinc-600' : 'border-zinc-800'}`} alt="" />
                            {p.hasAccepted && <div className={`absolute -bottom-2 -right-2 w-5 h-5 bg-green-500 rounded-full border-4 border-zinc-950 shadow-[0_0_10px_rgba(34,197,94,0.8)] z-10 ${isRight ? 'right-auto -left-2' : ''}`}></div>}
                        </div>
                        <div className={`flex flex-col flex-1 min-w-0 justify-center h-full ${isRight ? 'items-end' : 'items-start'}`}>
                            <div className={`flex items-center gap-2 w-full ${isRight ? 'flex-row-reverse' : ''}`}>
                                <span className={`font-bold text-base truncate ${p.hasAccepted ? 'text-zinc-200' : 'text-zinc-500'}`}>{p.name}</span>
                                {p.isCaptain && <span className="text-[9px] bg-yellow-500 text-black px-2 py-0.5 rounded font-bold uppercase tracking-wide shadow-sm">CAPITÃO</span>}
                            </div>
                            <span className="text-xs text-zinc-500 font-mono font-bold mt-1 bg-black/20 px-2 py-0.5 rounded w-fit">{p.mmr ?? 0} MMR</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
