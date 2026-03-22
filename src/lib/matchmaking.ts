type QueuePlayerLike = {
    id: string;
    name: string | null;
    mmr: number | null;
    isSub?: boolean | null;
    lastPlayed?: Date | null;
    joinedAt?: Date | null;
};

function getPriorityTime(value?: Date | null) {
    return value ? value.getTime() : Number.MIN_SAFE_INTEGER;
}

function getJoinedTime(value?: Date | null) {
    return value ? value.getTime() : Number.MAX_SAFE_INTEGER;
}

export function sortQueueByPriority<T extends QueuePlayerLike>(players: T[]): T[] {
    return [...players].sort((a, b) => {
        if (a.isSub && !b.isSub) return -1;
        if (!a.isSub && b.isSub) return 1;

        const lastPlayedDiff = getPriorityTime(a.lastPlayed) - getPriorityTime(b.lastPlayed);
        if (lastPlayedDiff !== 0) return lastPlayedDiff;

        return getJoinedTime(a.joinedAt) - getJoinedTime(b.joinedAt);
    });
}

export function buildBalancedOpponentTeams<T extends QueuePlayerLike>(players: T[], teamSize = 5): T[][] {
    if (players.length < teamSize) return [];

    const fullPlayerCount = Math.floor(players.length / teamSize) * teamSize;
    const eligiblePlayers = players.slice(0, fullPlayerCount);
    const totalTeams = Math.floor(eligiblePlayers.length / teamSize);

    if (totalTeams === 0) return [];

    const sortedByMmr = [...eligiblePlayers].sort((a, b) => (b.mmr || 0) - (a.mmr || 0));
    const teams = Array.from({ length: totalTeams }, () => [] as T[]);
    const teamScores = Array.from({ length: totalTeams }, () => 0);

    for (const player of sortedByMmr) {
        let targetTeamIndex = -1;
        let targetTeamScore = Number.POSITIVE_INFINITY;

        for (let i = 0; i < teams.length; i++) {
            if (teams[i].length >= teamSize) continue;

            if (teamScores[i] < targetTeamScore) {
                targetTeamScore = teamScores[i];
                targetTeamIndex = i;
            }
        }

        if (targetTeamIndex === -1) break;

        teams[targetTeamIndex].push(player);
        teamScores[targetTeamIndex] += player.mmr || 0;
    }

    return teams.filter((team) => team.length === teamSize);
}

export function buildBestBalancedTeams<T extends QueuePlayerLike>(players: T[], teamSize = 5) {
    if (players.length !== teamSize * 2) {
        throw new Error(`Balanceamento ótimo requer exatamente ${teamSize * 2} jogadores.`);
    }

    let bestTeamAIndices: number[] | null = null;
    let bestDiff = Number.POSITIVE_INFINITY;
    let bestTopHeavyDiff = Number.POSITIVE_INFINITY;

    const totalScore = players.reduce((sum, player) => sum + (player.mmr || 0), 0);

    function backtrack(startIndex: number, current: number[]) {
        if (current.length === teamSize) {
            const teamAScore = current.reduce((sum, index) => sum + (players[index].mmr || 0), 0);
            const teamBScore = totalScore - teamAScore;
            const diff = Math.abs(teamAScore - teamBScore);

            const teamA = current.map((index) => players[index]).sort((a, b) => (b.mmr || 0) - (a.mmr || 0));
            const teamB = players
                .filter((_, index) => !current.includes(index))
                .sort((a, b) => (b.mmr || 0) - (a.mmr || 0));

            const topHeavyDiff = Math.abs((teamA[0]?.mmr || 0) - (teamB[0]?.mmr || 0));

            if (diff < bestDiff || (diff === bestDiff && topHeavyDiff < bestTopHeavyDiff)) {
                bestDiff = diff;
                bestTopHeavyDiff = topHeavyDiff;
                bestTeamAIndices = [...current];
            }

            return;
        }

        for (let i = startIndex; i < players.length; i++) {
            current.push(i);
            backtrack(i + 1, current);
            current.pop();
        }
    }

    backtrack(0, []);

    if (!bestTeamAIndices) {
        throw new Error("Não foi possível encontrar combinação balanceada.");
    }

    const teamAIndexSet = new Set(bestTeamAIndices);
    const teamA = players.filter((_, index) => teamAIndexSet.has(index));
    const teamB = players.filter((_, index) => !teamAIndexSet.has(index));

    return {
        teamA,
        teamB,
        mmrDiff: bestDiff
    };
}
