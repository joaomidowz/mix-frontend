'use client'

import { AddIp } from "@/components/admin/ip/add-ip";
import { EditIp } from "@/components/admin/ip/edit-ip";
import { Server } from "lucide-react";
import { IpConfigProps } from "@/app/types";

// Tipo base vindo do Drizzle
export function IpConfig({ servers }: IpConfigProps) {
    return (
        <div className="bg-zinc-900/40 p-6 rounded-xl border border-zinc-800 space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
                <div className="p-2 bg-yellow-500/10 rounded-lg">
                    <Server className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                    <h3 className="text-zinc-100 font-bold uppercase tracking-wide text-sm">
                        Gerenciador de Servidores
                    </h3>
                    <p className="text-[11px] text-zinc-500">
                        O sistema usará automaticamente o primeiro servidor marcado como <span className="text-emerald-500 font-bold">ATIVO</span>.
                    </p>
                </div>
            </div>

            {/* LISTA DE SERVIDORES EXISTENTES */}
            <div className="grid grid-cols-1 gap-4">
                {servers.map((server) => (
                    <EditIp key={server.id} server={server} />
                ))}

                {servers.length === 0 && (
                    <div className="text-center py-8 bg-black/20 rounded-lg border border-zinc-800 border-dashed">
                        <span className="text-zinc-600 text-xs font-mono">Nenhum servidor configurado.</span>
                    </div>
                )}
            </div>

            {/* FORMULÁRIO DE ADIÇÃO */}
            <div className="pt-4 border-t border-zinc-800">
                <AddIp />
            </div>
        </div>
    );
}