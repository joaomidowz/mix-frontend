import Link from "next/link";
import { getSystemStats } from "@/lib/dashboard-service";
import { ServerStatusBar } from "@/components/dashboard/server-status-bar";
import { getFrontendSession } from "@/lib/frontend-session";
import { redirect } from "next/navigation";

export const revalidate = 120; // Revalidar a cada 2 minutos

export default async function LandingPage() {
  const [stats, session] = await Promise.all([
    getSystemStats(),
    getFrontendSession(),
  ]);

  if (session.authenticated) {
    redirect("/home");
  }

  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-900/20 via-black to-black -z-10" />

      <div className="z-10 w-full max-w-4xl space-y-12">
        
        {/* Title Section */}
        <div className="text-center space-y-4">
            <h1 className="text-6xl md:text-8xl font-black text-white italic tracking-tighter transform -skew-x-6">
                MIX <span className="text-yellow-500">CREATOR</span>
            </h1>
            <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest">
                Sistema de Matchmaking Privado V3.0
            </p>
        </div>

        {/* Stats Bar (Público) */}
        <ServerStatusBar 
            queueCount={stats.queueCount} 
            activeMatches={stats.activeMatches} 
            isVargasQueuing={stats.isVargasQueuing} 
            isVargasInGame={stats.isVargasInGame}
        />

        {/* Login Area */}
        <div className="flex flex-col items-center gap-6 p-8 border border-zinc-800 bg-zinc-900/50 backdrop-blur-xl rounded-2xl shadow-2xl max-w-md mx-auto">
            <p className="text-zinc-300 text-center text-sm">
                Entre com sua conta Steam para acessar a fila e seu perfil.
            </p>

            <Link 
                href="/api/steam/login"
                className="group w-full py-4 bg-[#171a21] hover:bg-[#2a475e] text-white font-bold rounded-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] shadow-lg"
            >
                {/* Novo Ícone Icons8 com filtro de inversão para visibilidade */}
                <img 
                    src="https://img.icons8.com/?size=100&id=468&format=png&color=000000" 
                    alt="Steam Logo"
                    className="w-7 h-7 invert brightness-0 invert" 
                />
                ENTRAR COM STEAM
            </Link>
        </div>

      </div>
    </main>
  );
}
