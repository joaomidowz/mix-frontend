'use client'

import { useState } from 'react'
import { deleteMatchAction } from '@/app/actions/actions' 
import { AlertModal } from './alert-modal'
import { HistoryCard } from './history-card'
import { HistoryListProps } from '@/app/types' 

export function HistoryList({ history, isAdmin = false }: HistoryListProps) {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [matchToDelete, setMatchToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    }

    const confirmDelete = async () => {
        if (!matchToDelete) return;
        setIsDeleting(true);
        await deleteMatchAction(matchToDelete);
        setIsDeleting(false);
        setMatchToDelete(null);
    }

    return (
        <>
            <AlertModal
                isOpen={!!matchToDelete}
                title="Excluir Partida?"
                description="Essa ação é irreversível. O histórico dessa partida será apagado permanentemente."
                onConfirm={confirmDelete}
                onCancel={() => setMatchToDelete(null)}
                isLoading={isDeleting}
                confirmText="Sim, Excluir"
                variant="danger"
            />

            <div className="grid gap-3">
                {history.map((match) => (
                    <HistoryCard 
                        key={match.id}
                        match={match}
                        isOpen={expandedId === match.id}
                        isAdmin={isAdmin} 
                        onToggle={() => toggleExpand(match.id)}
                        onDeleteClick={(id) => setMatchToDelete(id)}
                    />
                ))}
            </div>
        </>
    )
}