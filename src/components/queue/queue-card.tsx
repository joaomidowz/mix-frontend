// src/components/queue/queue-card.tsx
import Image from "next/image";
// Se você ainda não criou esse arquivo de types, pode definir a interface aqui mesmo,
// mas vou manter seu import caso já tenha criado.
import { QueueCardProps } from "@/app/types"; 

export function QueueCard({ name, avatarUrl, steamId, position, isCurrentUser }: QueueCardProps) {
  return (
    <div 
      // TROCAMOS O cn() POR CRASE (Template String)
      className={`flex items-center gap-4 p-3 rounded-xl border transition-all duration-300 animate-in fade-in slide-in-from-left-4 ${
        isCurrentUser 
          ? "bg-emerald-950/30 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]" 
          : "bg-zinc-900/40 border-zinc-800 hover:bg-zinc-900/60"
      }`}
      style={{ animationDelay: `${position * 50}ms` }}
    >
      {/* Posição na Fila */}
      <div className="flex-shrink-0 w-6 text-center font-mono text-xs text-zinc-500">
        #{position}
      </div>

      {/* Avatar com Status */}
      <div className="relative">
        <Image 
          src={avatarUrl || "/placeholder.png"} 
          alt={name || "Player"} 
          width={48} 
          height={48} 
          className="rounded-full border border-zinc-700 shadow-sm"
        />
        {/* Bolinha verde indicando online/na fila */}
        <div className="absolute -bottom-1 -right-1 bg-green-500 w-3.5 h-3.5 rounded-full border-2 border-zinc-950 shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
      </div>

      {/* Informações */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          {/* AQUI TAMBÉM: Usando crase simples para condicional */}
          <span className={`font-bold truncate text-sm ${isCurrentUser ? "text-emerald-400" : "text-zinc-200"}`}>
            {name}
          </span>
          {isCurrentUser && (
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
              VOCÊ
            </span>
          )}
        </div>
        <span className="text-[10px] text-zinc-500 font-mono truncate">
          ID: {steamId}
        </span>
      </div>
    </div>
  );
}