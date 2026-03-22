import { getGlobalHistory } from "@/lib/data-fetchers";
import { GeneralMatchHistory } from "@/components/match/general-match-history";
import { HeaderNav } from "@/components/layout/header-nav";
import { Sword, History } from "lucide-react";
import { getFrontendSession } from "@/lib/frontend-session";

export const revalidate = 300; // Revalida a cada 5 Minutos

export default async function MatchesPage() {
    const session = await getFrontendSession();

    // Busca dados (aumentei um pouco o histórico para a página principal)
    const history = await getGlobalHistory(30);

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 bg-[url('/grid.svg')] bg-fixed bg-center">
            {/* Container centralizado com largura máxima para não ficar "esticado" em telas grandes */}
            <div className="max-w-5xl mx-auto space-y-12">

                <HeaderNav user={session.user ? {
                    id: session.user.id,
                    name: session.user.name,
                    image: session.user.avatarUrl,
                } : null} />

                {/* Título Principal */}
                <div>
                    <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-white flex items-center gap-3">
                        <History className="text-yellow-500" size={36} />
                        Central de Operações
                    </h1>
                    <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest mt-2">
                        Histórico e Status da Temporada
                    </p>
                </div>

                {/* === SEÇÃO 2: HISTÓRICO DE PARTIDAS (ABAIXO) === */}
                <section className="space-y-6 pt-8 border-t border-zinc-800/30">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-black uppercase tracking-widest text-white flex items-center gap-3">
                            <Sword size={28} className="text-red-500" />
                            Últimos Partidas Jogadas
                        </h2>
                        <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                            Arquivo Sequencial
                        </div>
                    </div>

                    {/* Lista de partidas expansíveis */}
                    <div className="bg-zinc-900/20 p-1 rounded-2xl">
                        <GeneralMatchHistory matches={history} />
                    </div>
                </section>

            </div>
        </main>
    );
}
