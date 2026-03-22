import { ScheduleItem } from "@/app/types";
import { MatchQueueItem } from "@/components/match-queue-item"; // <--- Importou
import { EmptyQueueState } from "@/components/empty-queue-state"; // <--- Importou

interface MatchQueueProps {
  tournamentState: string | null;
}

export function MatchQueue({ tournamentState }: MatchQueueProps) {
  let nextMatchesInfo: ScheduleItem[] = [];

  // Lógica de processamento (Mantida igual)
  if (tournamentState) {
    try {
      const parsedState = JSON.parse(tournamentState);
      if (parsedState.schedule?.length > 0) {
        const activeIndex = parsedState.activeMatchIndex ?? 0;
        if (activeIndex < parsedState.schedule.length) {
          nextMatchesInfo = parsedState.schedule.slice(activeIndex + 1);
        }
      }
    } catch (e) {
      console.error("Erro ao processar fila de jogos:", e);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800 h-full flex flex-col">
        {/* Título da Seção */}
        <h3 className="text-zinc-400 text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2 shrink-0">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span> Na Sequência
        </h3>

        {/* Lista de Cards */}
        <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
          {nextMatchesInfo.length > 0 ? (
            nextMatchesInfo.map((match, idx) => (
              <MatchQueueItem key={match.id || idx} match={match} />
            ))
          ) : (
            <EmptyQueueState />
          )}
        </div>
      </div>
    </div>
  );
}