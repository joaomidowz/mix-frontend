import { buildBalancedOpponentTeams, sortQueueByPriority } from "@/lib/matchmaking";

interface Player {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    isSub?: boolean | null;
    lastPlayed?: Date | null;
    joinedAt?: Date | null;
    mmr: number | null;
}

interface ProjectedTeam {
    name: string;
    captainName: string;
    players: Player[];
    isPanela: boolean;
}

export function projectFutureMatches(
    allQueue: Player[], 
    adminId: string, 
    selectedIds: string[]
): ProjectedTeam[] {
    const teams: ProjectedTeam[] = [];

    // 1. MONTAR A PANELA DO VARGÃO (Time Fixo)
    // Pega o admin + quem ele selecionou na UI
    const panelaPlayers = [
        allQueue.find(p => p.id === adminId),
        ...allQueue.filter(p => selectedIds.includes(p.id))
    ].filter(Boolean) as Player[];

    teams.push({
        name: "Panela do Creator",
        captainName: "Vargas", // Ou nome do admin
        players: panelaPlayers,
        isPanela: true
    });

    // 2. FILTRAR E ORDENAR O RESTO DA FILA
    const remainingPlayers = allQueue.filter(p => 
        p.id !== adminId && !selectedIds.includes(p.id)
    );
    const prioritizedPlayers = sortQueueByPriority(remainingPlayers);
    const balancedTeams = buildBalancedOpponentTeams(prioritizedPlayers, 5);

    for (const chunk of balancedTeams) {
        const captain = [...chunk].sort((a, b) => (b.mmr || 0) - (a.mmr || 0))[0];
        teams.push({
            name: `Time do ${captain.name?.split(' ')[0]}`,
            captainName: captain.name || "Capitão",
            players: chunk,
            isPanela: false
        });
    }

    return teams;
}
