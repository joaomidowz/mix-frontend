'use client'

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";

export function AddIp() {
    const [isPending, startTransition] = useTransition();
    const [formData, setFormData] = useState({
        name: "",
        ipAddress: "",
        password: ""
    });

    const handleCreate = () => {
        if (!formData.name || !formData.ipAddress || !formData.password) return;

        startTransition(async () => {
            const response = await fetch("/api/admin/servers", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });
            const res = await response.json().catch(() => ({ success: false }));

            if (response.ok && res?.success) {
                // Limpa o form
                setFormData({ name: "", ipAddress: "", password: "" });
            } else {
                alert("Erro ao criar servidor");
            }
        });
    };

    return (
        <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                Adicionar Novo
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <input 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Nome (ex: Backup)" 
                    disabled={isPending}
                    className="md:col-span-1 bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg text-xs text-white placeholder:text-zinc-700 focus:border-yellow-500 outline-none transition"
                />
                
                <input 
                    value={formData.ipAddress}
                    onChange={(e) => setFormData({...formData, ipAddress: e.target.value})}
                    placeholder="connect 177.x.x.x:27015" 
                    disabled={isPending}
                    className="md:col-span-2 bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg text-xs text-white placeholder:text-zinc-700 focus:border-yellow-500 outline-none transition"
                />
                
                <div className="md:col-span-1 flex gap-2">
                    <input 
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        placeholder="Senha" 
                        disabled={isPending}
                        className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg text-xs text-white placeholder:text-zinc-700 focus:border-yellow-500 outline-none transition"
                    />
                    
                    <button 
                        onClick={handleCreate}
                        disabled={isPending || !formData.ipAddress}
                        className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed text-black p-2 rounded-lg flex items-center justify-center transition shadow-lg shadow-yellow-500/10"
                    >
                        <Plus size={18} strokeWidth={3} />
                    </button>
                </div>
            </div>
        </div>
    );
}
