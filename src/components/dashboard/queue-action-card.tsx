'use client'

interface QueuePlayer {
  id: string;
}

interface QueueCardProps {
  queue: QueuePlayer[];
  currentUserId: string;
  isPending: boolean;
  onQueueAction: () => void;
}

export function QueueActionCard({ queue, currentUserId, isPending, onQueueAction }: QueueCardProps) {
  const isQueued = queue.some((player: QueuePlayer) => player.id === currentUserId);
  const queueCount = queue.length;

  return (
    <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 p-8 rounded-2xl shadow-2xl flex flex-col items-center justify-center gap-6 min-h-[300px] relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-zinc-900/80 transition-opacity duration-500 opacity-50" />

      <div className="relative z-10 text-center space-y-2">
        <h2 className="text-3xl font-black italic text-white uppercase tracking-tighter">
          PROCURAR PARTIDA
        </h2>
        <p className="text-zinc-500 font-mono text-sm">
          {queueCount} Jogadores aguardando...
        </p>
      </div>

      <div className="relative z-10 text-center space-y-4">
        <button
          type="button"
          onClick={onQueueAction}
          disabled={isPending}
          className={`inline-flex px-10 py-4 rounded-xl font-bold text-lg tracking-widest uppercase transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(234,179,8,0.3)] ${
            isQueued
              ? 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
              : 'bg-yellow-500 text-black hover:bg-yellow-400'
          } disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {isPending ? 'CARREGANDO...' : isQueued ? 'SAIR DA FILA' : 'ENTRAR NA FILA'}
        </button>
        <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
          {isQueued ? 'Você já está na fila' : 'Sessão Steam validada pelo backend'}
        </p>
      </div>
    </div>
  );
}
