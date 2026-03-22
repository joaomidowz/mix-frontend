import { db } from "@/lib/db";
import {
    Queue,
    steamMatches,
    steamMatchPlayers,
    steamMatchSubstitutions,
    steamPlayer
} from "@/db/schema";
import { notifyMatchUpdated, notifyQueueUpdated } from "@/lib/realtime-notify";
import { and, asc, desc, eq, inArray } from "drizzle-orm";

export type MatchTeam = "TEAM_A" | "TEAM_B";
export type SubstitutionStatus = "PENDING" | "COMPLETED" | "CANCELLED";

const ACTIVE_MATCH_STATUSES = ["ACCEPTING", "VETO", "LIVE"] as const;

type MatchStatus = typeof ACTIVE_MATCH_STATUSES[number] | "SCHEDULED" | "FINISHED";

interface MatchPlayerRow {
    id: number;
    playerId: string;
    team: string | null;
    isCaptain: boolean | null;
    hasAccepted: boolean | null;
    isSubstitute: boolean | null;
    replacedPlayerId: string | null;
}

export interface EligibleSubstitute {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    mmr: number | null;
    isSub: boolean | null;
    joinedAt: Date | null;
    lastPlayed: Date | null;
}

export interface ExecuteCaptainSubstitutionInput {
    matchId: string;
    requestedByPlayerId: string;
    replacedPlayerId: string;
    substitutePlayerId?: string;
    reason?: string;
}

export interface CaptainSubstitutionResult {
    matchId: string;
    team: MatchTeam;
    requestedByPlayerId: string;
    replacedPlayerId: string;
    substitutePlayerId: string;
    substituteName: string | null;
    status: SubstitutionStatus;
}

function assertTeam(team: string | null): MatchTeam {
    if (team !== "TEAM_A" && team !== "TEAM_B") {
        throw new Error("Time inválido para substituição.");
    }

    return team;
}

async function getMatchOrThrow(matchId: string) {
    const match = await db.select().from(steamMatches).where(eq(steamMatches.id, matchId)).get();

    if (!match) {
        throw new Error("Partida não encontrada.");
    }

    return match as typeof match & { status: MatchStatus | null };
}

async function getMatchPlayers(matchId: string): Promise<MatchPlayerRow[]> {
    return db.select({
        id: steamMatchPlayers.id,
        playerId: steamMatchPlayers.playerId,
        team: steamMatchPlayers.team,
        isCaptain: steamMatchPlayers.isCaptain,
        hasAccepted: steamMatchPlayers.hasAccepted,
        isSubstitute: steamMatchPlayers.isSubstitute,
        replacedPlayerId: steamMatchPlayers.replacedPlayerId
    })
    .from(steamMatchPlayers)
    .where(eq(steamMatchPlayers.matchId, matchId));
}

async function getUnavailablePlayerIds() {
    const activePlayers = await db.select({
        playerId: steamMatchPlayers.playerId
    })
    .from(steamMatchPlayers)
    .innerJoin(steamMatches, eq(steamMatchPlayers.matchId, steamMatches.id))
    .where(inArray(steamMatches.status, [...ACTIVE_MATCH_STATUSES]));

    return new Set(activePlayers.map((player) => player.playerId));
}

export async function listEligibleSubstitutes(matchId: string, team: MatchTeam, limit = 10): Promise<EligibleSubstitute[]> {
    const match = await getMatchOrThrow(matchId);
    assertTeam(team);

    if (match.status !== "LIVE") {
        throw new Error("Substituição só pode ser feita com a partida ao vivo.");
    }

    const [matchPlayers, unavailablePlayerIds, queuePlayers] = await Promise.all([
        getMatchPlayers(matchId),
        getUnavailablePlayerIds(),
        db.select({
            id: steamPlayer.id,
            name: steamPlayer.name,
            avatarUrl: steamPlayer.avatarUrl,
            mmr: steamPlayer.mmr,
            isSub: steamPlayer.isSub,
            joinedAt: Queue.joinedAt,
            lastPlayed: steamPlayer.lastPlayed
        })
        .from(Queue)
        .innerJoin(steamPlayer, eq(Queue.playerId, steamPlayer.id))
        .orderBy(desc(steamPlayer.isSub), asc(Queue.joinedAt), asc(steamPlayer.lastPlayed))
    ]);

    const currentMatchPlayerIds = new Set(matchPlayers.map((player) => player.playerId));

    return queuePlayers
        .filter((player) => !currentMatchPlayerIds.has(player.id))
        .filter((player) => !unavailablePlayerIds.has(player.id))
        .slice(0, limit)
        .map((player) => ({
            ...player,
            joinedAt: player.joinedAt ?? null,
            lastPlayed: player.lastPlayed ?? null
        }));
}

async function getPendingSubstitution(matchId: string, replacedPlayerId: string) {
    return db.select()
        .from(steamMatchSubstitutions)
        .where(and(
            eq(steamMatchSubstitutions.matchId, matchId),
            eq(steamMatchSubstitutions.replacedPlayerId, replacedPlayerId),
            eq(steamMatchSubstitutions.status, "PENDING")
        ))
        .get();
}

export async function executeCaptainSubstitution(input: ExecuteCaptainSubstitutionInput): Promise<CaptainSubstitutionResult> {
    const match = await getMatchOrThrow(input.matchId);

    if (match.status !== "LIVE") {
        throw new Error("Substituição só pode ser aplicada durante a partida.");
    }

    const matchPlayers = await getMatchPlayers(input.matchId);

    const requester = matchPlayers.find((player) => player.playerId === input.requestedByPlayerId);
    if (!requester) {
        throw new Error("Capitão não encontrado na partida.");
    }

    if (!requester.isCaptain) {
        throw new Error("Apenas o capitão pode solicitar substituição.");
    }

    const replacedPlayerRow = matchPlayers.find((player) => player.playerId === input.replacedPlayerId);
    if (!replacedPlayerRow) {
        throw new Error("Jogador a ser substituído não encontrado.");
    }

    const requesterTeam = assertTeam(requester.team);
    const replacedPlayerTeam = assertTeam(replacedPlayerRow.team);

    if (requesterTeam !== replacedPlayerTeam) {
        throw new Error("O capitão só pode substituir jogadores do próprio time.");
    }

    const existingPendingSubstitution = await getPendingSubstitution(input.matchId, input.replacedPlayerId);
    if (existingPendingSubstitution) {
        throw new Error("Já existe uma substituição pendente para este jogador.");
    }

    const eligibleSubstitutes = await listEligibleSubstitutes(input.matchId, requesterTeam, 20);

    const selectedSubstitute = input.substitutePlayerId
        ? eligibleSubstitutes.find((player) => player.id === input.substitutePlayerId)
        : eligibleSubstitutes[0];

    if (!selectedSubstitute) {
        throw new Error("Nenhum substituto elegível disponível na fila.");
    }

    await db.transaction(async (tx) => {
        await tx.insert(steamMatchSubstitutions).values({
            matchId: input.matchId,
            team: requesterTeam,
            requestedByPlayerId: input.requestedByPlayerId,
            replacedPlayerId: input.replacedPlayerId,
            substitutePlayerId: selectedSubstitute.id,
            status: "COMPLETED",
            reason: input.reason?.trim() || null,
            resolvedAt: new Date()
        });

        await tx.update(steamMatchPlayers)
            .set({
                playerId: selectedSubstitute.id,
                isCaptain: false,
                hasAccepted: true,
                isSubstitute: true,
                replacedPlayerId: input.replacedPlayerId,
                mmrDelta: null
            })
            .where(eq(steamMatchPlayers.id, replacedPlayerRow.id));

        await tx.delete(Queue).where(eq(Queue.playerId, selectedSubstitute.id));
    });

    notifyQueueUpdated({
        type: "substitution:completed",
        matchId: input.matchId,
        team: requesterTeam
    });

    await notifyMatchUpdated(input.matchId, {
        type: "substitution:completed",
        matchId: input.matchId,
        team: requesterTeam,
        requestedByPlayerId: input.requestedByPlayerId,
        replacedPlayerId: input.replacedPlayerId,
        substitutePlayerId: selectedSubstitute.id
    });

    return {
        matchId: input.matchId,
        team: requesterTeam,
        requestedByPlayerId: input.requestedByPlayerId,
        replacedPlayerId: input.replacedPlayerId,
        substitutePlayerId: selectedSubstitute.id,
        substituteName: selectedSubstitute.name,
        status: "COMPLETED"
    };
}

export async function cancelPendingSubstitution(matchId: string, replacedPlayerId: string) {
    const pendingSubstitution = await getPendingSubstitution(matchId, replacedPlayerId);

    if (!pendingSubstitution) {
        throw new Error("Nenhuma substituição pendente encontrada.");
    }

    await db.update(steamMatchSubstitutions)
        .set({
            status: "CANCELLED",
            resolvedAt: new Date()
        })
        .where(eq(steamMatchSubstitutions.id, pendingSubstitution.id));

    await notifyMatchUpdated(matchId, {
        type: "substitution:cancelled",
        matchId,
        replacedPlayerId
    });
}

export async function getMatchSubstitutionHistory(matchId: string) {
    return db.select()
        .from(steamMatchSubstitutions)
        .where(eq(steamMatchSubstitutions.matchId, matchId))
        .orderBy(desc(steamMatchSubstitutions.createdAt));
}
