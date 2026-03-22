'use client'

import { useState, useTransition } from "react";
import { Trash2, Edit2, Check, X } from "lucide-react";
import { IpServer } from "@/app/types";

export function EditIp({ server }: { server: IpServer }) {
    const [isEditing, setIsEditing] = useState(false);
    const [isPending, startTransition] = useTransition();

    // Estados locais para edição
    const [formData, setFormData] = useState({
        name: server.name,
        ipAddress: server.ipAddress,
        password: server.password
    });

    const handleSave = () => {
        startTransition(async () => {
            const response = await fetch(`/api/admin/servers/${server.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setIsEditing(false);
            }
        });
    };

    const handleToggleActive = () => {
        startTransition(async () => {
            await fetch(`/api/admin/servers/${server.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ isActive: !server.isActive })
            });
        });
    };

    const handleDelete = () => {
        if (confirm("Tem certeza que deseja apagar este servidor?")) {
            startTransition(async () => {
                await fetch(`/api/admin/servers/${server.id}`, {
                    method: "DELETE"
                });
            });
        }
    };

    return (
        <div className={`
            relative group p-4 rounded-xl border transition-all duration-300
            ${server.isActive 
                ? 'bg-emerald-900/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.05)]' 
                : 'bg-zinc-900 border-zinc-800 opacity-70 hover:opacity-100'
            }
        `}>
            {/* --- CABEÇALHO (Nome e Status) --- */}
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <button 
                        onClick={handleToggleActive}
                        disabled={isPending || isEditing}
                        title={server.isActive ? "Desativar" : "Ativar"}
                        className={`w-3 h-3 rounded-full shadow transition-all ${server.isActive ? 'bg-emerald-500 shadow-emerald-500/50 hover:bg-emerald-400' : 'bg-zinc-700 hover:bg-zinc-600'}`}
                    />
                    {isEditing ? (
                        <input 
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="bg-zinc-950 border border-zinc-700 rounded px-2 py-0.5 text-xs font-bold text-white w-32 focus:border-yellow-500 outline-none"
                            placeholder="Nome (ex: Principal)"
                        />
                    ) : (
                        <span className={`text-sm font-bold ${server.isActive ? 'text-white' : 'text-zinc-500'}`}>
                            {server.name}
                        </span>
                    )}
                </div>

                {/* BOTÕES DE AÇÃO */}
                <div className="flex gap-2">
                    {isEditing ? (
                        <>
                            <button onClick={handleSave} disabled={isPending} className="p-1.5 bg-emerald-500/20 text-emerald-500 rounded hover:bg-emerald-500 hover:text-white transition">
                                <Check size={14} />
                            </button>
                            <button onClick={() => setIsEditing(false)} disabled={isPending} className="p-1.5 bg-zinc-800 text-zinc-400 rounded hover:bg-zinc-700 transition">
                                <X size={14} />
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setIsEditing(true)} className="p-1.5 text-zinc-500 hover:text-yellow-500 transition">
                                <Edit2 size={14} />
                            </button>
                            <button onClick={handleDelete} className="p-1.5 text-zinc-500 hover:text-red-500 transition">
                                <Trash2 size={14} />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* --- DETALHES (IP e Senha) --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-black/20 p-2 rounded border border-zinc-800/50 flex flex-col">
                    <span className="text-[9px] text-zinc-600 font-bold uppercase mb-1">Endereço IP / Connect</span>
                    {isEditing ? (
                        <input 
                            value={formData.ipAddress}
                            onChange={(e) => setFormData({...formData, ipAddress: e.target.value})}
                            className="bg-zinc-950/50 border border-zinc-700 rounded px-2 py-1 text-xs font-mono text-zinc-300 w-full focus:border-yellow-500 outline-none"
                        />
                    ) : (
                        <code className="text-xs font-mono text-zinc-300 truncate select-all">
                            {server.ipAddress}
                        </code>
                    )}
                </div>

                <div className="bg-black/20 p-2 rounded border border-zinc-800/50 flex flex-col">
                    <span className="text-[9px] text-zinc-600 font-bold uppercase mb-1">Senha RCON/Mix</span>
                    {isEditing ? (
                        <input 
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            className="bg-zinc-950/50 border border-zinc-700 rounded px-2 py-1 text-xs font-mono text-zinc-300 w-full focus:border-yellow-500 outline-none"
                        />
                    ) : (
                        <code className="text-xs font-mono text-zinc-300 truncate select-all">
                            {server.password}
                        </code>
                    )}
                </div>
            </div>
        </div>
    );
}
