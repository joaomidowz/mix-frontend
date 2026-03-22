'use client'

import { useState } from "react";
import { useEventStream } from "@/hooks/use-event-stream";
import { QueueActionCard } from "@/components/dashboard/queue-action-card";
import { QueueList } from "@/components/queue/queue-list";
import type { QueueData } from "@/app/types";
import { BACKEND_PUBLIC_EVENTS_URL } from "@/lib/backend-api";

interface QueuePanelProps {
  initialQueue: QueueData[];
  currentUserId: string;
}

export function QueuePanel({ initialQueue, currentUserId }: QueuePanelProps) {
  const [isPending, setIsPending] = useState(false);
  const [queue, setQueue] = useState<QueueData[]>(initialQueue);

  useEventStream(`${BACKEND_PUBLIC_EVENTS_URL}?channel=queue`, {
    onMessage: (event) => {
      try {
        const data = JSON.parse(event.data) as {
          payload?: { type?: string; queue?: QueueData[] };
        };

        if (data.payload?.type === 'queue:update' && Array.isArray(data.payload.queue)) {
          setQueue(data.payload.queue);
        }
      } catch {
        // ignore malformed SSE payloads
      }
    },
  });

  async function handleQueueAction() {
    if (isPending) return;

    setIsPending(true);

    try {
      const isQueued = queue.some((player) => player.id === currentUserId);

      const response = await fetch('/api/queue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: isQueued ? 'leave' : 'join' }),
      });

      const data = await response.json().catch(() => null) as { queue?: QueueData[] } | null;

      if (Array.isArray(data?.queue)) {
        setQueue(data.queue);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="lg:col-span-2 space-y-8">
      <div className="h-[280px]">
        <QueueActionCard
          queue={queue}
          currentUserId={currentUserId}
          isPending={isPending}
          onQueueAction={handleQueueAction}
        />
      </div>

      <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <h3 className="text-zinc-400 font-mono text-xs uppercase tracking-widest">
            Jogadores na Fila ({queue.length})
          </h3>
        </div>
        <QueueList queueData={queue} currentUserId={currentUserId} />
      </div>
    </div>
  );
}
