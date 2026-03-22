import { db } from "@/lib/db";
import { players, matches, tournamentState } from "@/db/schema";
import { inArray, eq, sql } from "drizzle-orm";
import { hasVargas, getCaptainName, sortByTime } from "@/lib/game-utils";

// --- 1. LÓGICA DE GERAÇÃO DE TIMES ---
export async function generateTeamsLogic(
    playerIds: string[], 
    lockedIds: string[] = [], 
    mode: 'RANDOM' | 'VS_VARGAS' | 'BRACKET' | '1V1' = 'RANDOM'
) {
    const allPlayers = await db.select().from(players).where(inArray(players.id, playerIds));
    const lockedPlayers = allPlayers.filter(p => lockedIds.includes(p.id));
    const remainingPlayers = allPlayers.filter(p => !lockedIds.includes(p.id));

    const subPlayers = remainingPlayers.filter(p => p.isSub);
    const normalPlayers = remainingPlayers.filter(p => !p.isSub);
    
    subPlayers.sort(sortByTime);    
    normalPlayers.sort(sortByTime); 
    
    const poolPlayers = [...subPlayers, ...normalPlayers];
    const teams: typeof allPlayers[] = []; 
    const schedule = [];

    // MODO 1V1
    if (mode === '1V1') {
        const combatants = [...lockedPlayers, ...poolPlayers];
        combatants.forEach(p => teams.push([p]));
        let roundCounter = 1;
        for (let i = 0; i < teams.length; i++) {
            for (let j = i + 1; j < teams.length; j++) {
                schedule.push({
                    id: `duel-${roundCounter}`, round: roundCounter,
                    team1Name: teams[i][0].name, team2Name: teams[j][0].name,
                    team1Index: i, team2Index: j, isVargasGame: false, highlight: false
                });
                roundCounter++;
            }
        }
        for (let i = schedule.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [schedule[i], schedule[j]] = [schedule[j], schedule[i]]; }
        schedule.forEach((s, idx) => s.round = idx + 1);
        return { teams, schedule };
    }

    // MODO 5v5
    let teamA = [...lockedPlayers];
    const spotsToFill = 5 - teamA.length;
    if (spotsToFill > 0 && poolPlayers.length > 0) {
        const fillers = poolPlayers.splice(0, spotsToFill);
        teamA = [...teamA, ...fillers];
    }
    teams.push(teamA);
    
    for (let i = 0; i < poolPlayers.length; i += 5) {
        teams.push(poolPlayers.slice(i, i + 5));
    }

    // MODO BRACKET
    if (mode === 'BRACKET') {
        const vargasTeamIndex = teams.findIndex(team => hasVargas(team));
        if (vargasTeamIndex > 3) { 
            const temp = teams[0];
            teams[0] = teams[vargasTeamIndex];
            teams[vargasTeamIndex] = temp;
        }

        const teamNames = teams.map(team => `TEAM ${getCaptainName(team)}`);

        schedule.push({
            id: 'semi-1', round: 1,
            team1Name: teamNames[0], team2Name: teamNames[1] || "W.O.",
            team1Index: 0, team2Index: 1,
            isVargasGame: hasVargas(teams[0]) || hasVargas(teams[1] || []), highlight: false
        });

        if (teams.length > 2) {
            schedule.push({
                id: 'semi-2', round: 2,
                team1Name: teamNames[2], team2Name: teamNames[3] || "W.O.",
                team1Index: 2, team2Index: 3,
                isVargasGame: hasVargas(teams[2]) || hasVargas(teams[3] || []), highlight: false
            });
        }

        schedule.push({
            id: 'final', round: 3,
            team1Name: "VENCEDOR S1", team2Name: "VENCEDOR S2",
            team1Index: -1, team2Index: -1, isVargasGame: true, highlight: true
        });

        return { teams, schedule };
    }

    // MODO RANDOM / VS_VARGAS
    const getTeamTitle = (team: typeof allPlayers) => `TEAM ${getCaptainName(team)}`;
    const vargasIndex = teams.findIndex(team => hasVargas(team));
    
    if (vargasIndex !== -1) {
        const vargasName = (mode === 'VS_VARGAS' && vargasIndex === 0) ? 'PANELA DO VARGÃO' : getTeamTitle(teams[vargasIndex]);
        let round = 1;
        for (let i = 0; i < teams.length; i++) {
            if (i === vargasIndex) continue;
            schedule.push({ 
                id: `gauntlet-${round}`, round: round, 
                team1Name: vargasName, 
                team2Name: getTeamTitle(teams[i]), 
                team1Index: vargasIndex, team2Index: i, 
                isVargasGame: true, highlight: true 
            });
            round++;
        }
    } else {
        let roundCounter = 1;
        for (let i = 0; i < teams.length; i += 2) {
            if (i + 1 < teams.length) {
                schedule.push({ 
                    id: `match-${roundCounter}`, round: roundCounter, 
                    team1Name: getTeamTitle(teams[i]), 
                    team2Name: getTeamTitle(teams[i+1]), 
                    team1Index: i, team2Index: i+1, 
                    isVargasGame: false, highlight: false 
                });
                roundCounter++;
            }
        }
    }
    
    return { teams, schedule };
}

// --- 2. LÓGICA DE SALVAR RESULTADO (ESTAVA FALTANDO) ---
export async function processMatchResult(data: {
    team1Name: string, team2Name: string, score1: number, score2: number, mapName: string,
    team1Ids: string[], team2Ids: string[], roster1Names: string, roster2Names: string
}) {
    // Insere a partida no histórico
    await db.insert(matches).values({
        id: crypto.randomUUID(), team1Name: data.team1Name, team2Name: data.team2Name,
        score1: data.score1, score2: data.score2, mapName: data.mapName, roster1: data.roster1Names, roster2: data.roster2Names,
    });

    const team1Won = data.score1 > data.score2;
    const team2Won = data.score2 > data.score1; 
    const now = new Date().toISOString();

    // Atualiza Stats Time 1
    if (data.team1Ids.length > 0) {
        await db.update(players).set({
            lastPlayed: now, matchesPlayed: sql`${players.matchesPlayed} + 1`,
            wins: team1Won ? sql`${players.wins} + 1` : players.wins,
            losses: team2Won ? sql`${players.losses} + 1` : players.losses,
            currentStreak: team1Won ? sql`${players.currentStreak} + 1` : (team2Won ? 0 : players.currentStreak)
        }).where(inArray(players.id, data.team1Ids));
    }

    // Atualiza Stats Time 2
    if (data.team2Ids.length > 0) {
        await db.update(players).set({
            lastPlayed: now, matchesPlayed: sql`${players.matchesPlayed} + 1`,
            wins: team2Won ? sql`${players.wins} + 1` : players.wins,
            losses: team1Won ? sql`${players.losses} + 1` : players.losses,
            currentStreak: team2Won ? sql`${players.currentStreak} + 1` : (team1Won ? 0 : players.currentStreak)
        }).where(inArray(players.id, data.team2Ids));
    }
}

// --- 3. ESTADO DO TORNEIO (SAVE/LOAD) ---
export async function saveTournamentStateService(jsonState: string) {
    const existing = await db.select().from(tournamentState).where(eq(tournamentState.id, 1)).get();
    if (existing) {
        await db.update(tournamentState)
            .set({ data: jsonState, updatedAt: new Date().toISOString() })
            .where(eq(tournamentState.id, 1));
    } else {
        await db.insert(tournamentState)
            .values({ id: 1, data: jsonState, updatedAt: new Date().toISOString() });
    }
}

export async function getTournamentStateService() {
    const result = await db.select().from(tournamentState).where(eq(tournamentState.id, 1)).get();
    return result ? result.data : null;
}