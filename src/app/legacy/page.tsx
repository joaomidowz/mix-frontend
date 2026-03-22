import { db } from "@/lib/db";
import { maps } from "@/db/schema";
import { MatchHistory } from "@/components/match-history";
import { Leaderboard } from "@/components/leaderboard";
import { MapStats } from "@/components/map-stats";
import { TournamentViewer } from "@/components/tournament-viewer";
import { MatchQueue } from "@/components/match-queue"; // <--- Novo componente
import { getTournamentStateAction } from "@/app/actions/actions";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function PublicPage() {
  const [allMaps, tournamentState] = await Promise.all([
    db.select().from(maps),
    getTournamentStateAction()
  ]);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* --- HEADER --- */}
        <div className="flex justify-between items-end border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-5xl md:text-6xl font-black text-yellow-500 tracking-tighter italic transform -skew-x-12">
              VARGAS <span className="text-white">MIX</span>
            </h1>
            <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest mt-2">Central de Jogos - Ao Vivo</p>
          </div>
          <Link href="/admin" className="group flex items-center gap-2 text-xs font-bold bg-zinc-900 text-zinc-500 px-4 py-2 rounded-full border border-zinc-800 hover:border-yellow-500 hover:text-yellow-500 transition">
            <span>Área do Vargão</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* --- BLOCO PRINCIPAL (TORNEIO / JOGO ATUAL) --- */}
          <div className="lg:col-span-2 bg-zinc-900/30 p-6 rounded-xl border border-zinc-800 shadow-2xl min-h-[400px]">
            <TournamentViewer allMaps={allMaps} />
          </div>

          {/* --- BLOCO LATERAL (FILA DE JOGOS) --- */}
          <MatchQueue tournamentState={tournamentState} />

        </div>

        {/* --- RODAPÉ DE ESTATÍSTICAS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-zinc-900">
          <Leaderboard />
          <MapStats />
        </div>

        <div className="pt-8 border-t border-zinc-900">
          <MatchHistory />
        </div>

        <div className="pt-12 pb-4 border-t border-zinc-900 flex flex-col items-center gap-4">
          <p className="text-zinc-600 text-xs text-center">
            Vargas Mix System © 2026 - by Midowz
          </p>
        </div>
      </div>
    </main>
  );
}