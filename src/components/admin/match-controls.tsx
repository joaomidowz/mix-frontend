'use client'

import { useState, useEffect } from "react";
import { finishMatchAction } from "@/app/actions/admin-actions";

export function MatchControls({ matchId, team1Name, team2Name }: { matchId: string, team1Name: string, team2Name: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [scoreA, setScoreA] = useState(0);
    const [scoreB, setScoreB] = useState(0);
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [canFinish, setCanFinish] = useState(false);

    // Lógica de validação MR12 (CS2)
    useEffect(() => {
        let msg = "";
        let valid = false;

        // Regra Tempo Normal (Quem faz 13 ganha, a menos que o outro tenha 12)
        if (scoreA === 13 && scoreB < 12) { msg = `Vitória ${team1Name}`; valid = true; }
        else if (scoreB === 13 && scoreA < 12) { msg = `Vitória ${team2Name}`; valid = true; }
        
        // Empate 12-12 (Vai pra OT)
        else if (scoreA === 12 && scoreB === 12) { msg = "EMPATE (IR PARA OT)"; valid = false; }
        
        // Overtime (MR3 - Ganha com 16, 19, 22...)
        else if (scoreA >= 12 && scoreB >= 12) {
            if (scoreA === 16 && scoreB < 16) { msg = `Vitória ${team1Name} (OT)`; valid = true; }
            else if (scoreB === 16 && scoreA < 16) { msg = `Vitória ${team2Name} (OT)`; valid = true; }
            else if (scoreA === 19 && scoreB < 19) { msg = `Vitória ${team1Name} (OT 2)`; valid = true; }
            else if (scoreB === 19 && scoreA < 19) { msg = `Vitória ${team2Name} (OT 2)`; valid = true; }
            else if (scoreA === scoreB) { msg = "EMPATE NO OT"; valid = false; }
            else { msg = "JOGANDO OT..."; valid = false; }
        } 
        else { msg = "JOGANDO..."; valid = false; }

        // Override: Se o admin quiser forçar um placar estranho (ex: surrender 5-0), permitimos se tiver > 0
        // Mas a UI vai avisar. Para simplificar, vamos permitir finalizar se alguém tiver > 0.
        if (scoreA !== scoreB && (scoreA >= 13 || scoreB >= 13 || (scoreA + scoreB > 0))) {
            setCanFinish(true);
        }

        setStatusMessage(msg);
    }, [scoreA, scoreB, team1Name, team2Name]);

    const handleFinish = async () => {
        if (!confirm(`CONFIRMAR RESULTADO?\n\n${team1Name} [ ${scoreA} ] x [ ${scoreB} ] ${team2Name}`)) return;
        
        setLoading(true);
        const winner = scoreA > scoreB ? 'TEAM_A' : 'TEAM_B';
        await finishMatchAction(matchId, scoreA, scoreB, winner);
        setLoading(false);
        setIsOpen(false);
    };

    if (!isOpen) {
        return (
            <button onClick={() => setIsOpen(true)} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-3 py-2 rounded uppercase shadow-lg transition flex items-center gap-1">
                🏁 FINALIZAR
            </button>
        );
    }

    return (
        <div className="flex flex-col gap-3 bg-black/80 p-3 rounded-lg border border-emerald-500/50 animate-in zoom-in-95 absolute bottom-12 right-2 left-2 z-20 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-[10px] font-bold text-emerald-400 uppercase">REPORTAR PLACAR</span>
                <button onClick={() => setIsOpen(false)} className="text-zinc-500 hover:text-white text-xs">✕</button>
            </div>

            <div className="flex items-center justify-center gap-4">
                {/* Score A */}
                <div className="flex items-center gap-1">
                    <button onClick={() => setScoreA(s => Math.max(0, s-1))} className="w-6 h-6 bg-zinc-800 rounded text-zinc-400">-</button>
                    <input type="number" value={scoreA} onChange={(e) => setScoreA(Number(e.target.value))} className="w-10 h-10 bg-zinc-900 border border-yellow-500 text-center font-black text-white rounded focus:outline-none" />
                    <button onClick={() => setScoreA(s => s+1)} className="w-6 h-6 bg-zinc-800 rounded text-white">+</button>
                </div>
                <span className="text-zinc-600 font-bold">:</span>
                {/* Score B */}
                <div className="flex items-center gap-1">
                    <button onClick={() => setScoreB(s => Math.max(0, s-1))} className="w-6 h-6 bg-zinc-800 rounded text-zinc-400">-</button>
                    <input type="number" value={scoreB} onChange={(e) => setScoreB(Number(e.target.value))} className="w-10 h-10 bg-zinc-900 border border-blue-500 text-center font-black text-white rounded focus:outline-none" />
                    <button onClick={() => setScoreB(s => s+1)} className="w-6 h-6 bg-zinc-800 rounded text-white">+</button>
                </div>
            </div>

            <div className="text-center text-[10px] font-mono text-zinc-400 bg-zinc-900 py-1 rounded">
                {statusMessage}
            </div>

            <button 
                onClick={handleFinish} 
                disabled={loading || !canFinish}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs py-2 rounded transition"
            >
                {loading ? "SALVANDO..." : "CONFIRMAR"}
            </button>
        </div>
    );
}