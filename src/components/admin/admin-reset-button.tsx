'use client'

import { useState } from "react"
import { AlertModal } from "@/components/alert-modal"
import { resetSystemAction } from "@/app/actions/admin-actions"
import { useRouter } from "next/navigation"

export function AdminResetButton() {
    const [isOpen, setIsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

    const handleReset = async () => {
        setIsLoading(true)
        try {
            const result = await resetSystemAction()
            if (result.success) {
                setIsOpen(false)
                router.refresh()
            } else {
                alert(result.error)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <>
            <div className="pt-12 mt-12 border-t border-zinc-800 flex flex-col items-center gap-4">
                <div className="text-center space-y-1">
                    <h3 className="text-zinc-400 font-bold uppercase text-xs tracking-widest">Zona de Perigo</h3>
                    <p className="text-zinc-600 text-[10px] font-mono">
                        O reset limpará filas, partidas, vetos e restaurará o MMR base de 1000.
                    </p>
                </div>
                
                <button 
                    onClick={() => setIsOpen(true)}
                    className="group flex items-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-xl font-black text-sm transition-all duration-300 shadow-lg shadow-red-950/20"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-12 transition-transform">
                        <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                    </svg>
                    RECURSOS DE RESET TOTAL
                </button>
            </div>

            <AlertModal
                isOpen={isOpen}
                title="Resetar Todo o Sistema?"
                description="Esta ação é irreversível. Todas as partidas em andamento serão deletadas, a fila será esvaziada e o ranking de todos os jogadores voltará ao padrão."
                confirmText="Sim, Resetar Tudo"
                cancelText="Cancelar"
                variant="danger"
                isLoading={isLoading}
                onConfirm={handleReset}
                onCancel={() => setIsOpen(false)}
            />
        </>
    )
}