export function EmptyQueueState() {
  return (
    <div className="flex flex-col items-center justify-center h-40 text-zinc-600 space-y-2 border border-dashed border-zinc-800/50 rounded-lg">
      <span className="text-3xl grayscale opacity-20">📭</span>
      <p className="text-xs font-mono uppercase tracking-wide">Nenhum jogo na fila</p>
    </div>
  );
}