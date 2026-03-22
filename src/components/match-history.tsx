import { db } from "@/lib/db";
import { matches } from "@/db/schema";
import { desc } from "drizzle-orm";
import { HistoryList } from "./history-list"; // O componente Client que criamos

interface MatchHistoryProps {
  isAdmin?: boolean; // <--- Aceita a prop opcional
}

export async function MatchHistory({ isAdmin = false }: MatchHistoryProps) {
  // Busca os dados no banco (Server Side)
  const historyData = await db
    .select()
    .from(matches)
    .orderBy(desc(matches.id)); // ou matches.date

  // Repassa os dados e o status de admin para o componente visual
  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between px-2">
          <h3 className="font-bold text-zinc-400 text-sm uppercase tracking-widest">
            Histórico de Partidas
          </h3>
          <span className="text-xs text-zinc-600 bg-zinc-900 px-2 py-1 rounded">
             Total: {historyData.length}
          </span>
       </div>
       
       <HistoryList history={historyData} isAdmin={isAdmin} />
    </div>
  );
}