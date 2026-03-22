import { ScheduleItem } from "@/app/types";

interface MatchQueueItemProps {
  match: ScheduleItem;
}

export function MatchQueueItem({ match }: MatchQueueItemProps) {
  const isWinnerPlaceholder = (name: string) => name.includes('VENCEDOR');

  return (
    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 hover:border-zinc-700 transition flex flex-col gap-3 shadow-sm">
      {/* Cabeçalho do Card */}
      <div className="flex justify-between text-[10px] text-zinc-500 font-mono border-b border-zinc-800/50 pb-2">
        <span className="bg-zinc-900 px-2 py-0.5 rounded text-zinc-400">
          JOGO {match.round}
        </span>
        <span className="text-blue-500 font-bold tracking-wider">
          EM BREVE
        </span>
      </div>

      {/* Times */}
      <div className="flex justify-between items-center text-sm font-bold text-zinc-300">
        <span className={`truncate max-w-[40%] ${isWinnerPlaceholder(match.team1Name) ? 'text-zinc-600 italic font-normal' : ''}`}>
          {match.team1Name}
        </span>
        
        <span className="text-zinc-700 text-xs px-2">vs</span>
        
        <span className={`truncate max-w-[40%] text-right ${isWinnerPlaceholder(match.team2Name) ? 'text-zinc-600 italic font-normal' : ''}`}>
          {match.team2Name}
        </span>
      </div>
    </div>
  );
}