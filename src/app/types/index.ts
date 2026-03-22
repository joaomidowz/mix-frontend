// src/types/index.ts

// Tipos básicos vindos do Banco (Você pode inferir do Drizzle, mas aqui vamos explicitar para o Front)
export interface Player {
    id: string;
    name: string;
    rating: number; // No banco pode ser null, mas no app tratamos como 0
    matchesPlayed: number;
    wins: number;
    losses: number;
    currentStreak: number;
    isSub?: boolean; // Opcional
    lastPlayed?: string | null;
}

export interface MapData {
    id: string;
    name: string;
    imageUrl: string | null;
}

// Tipos do Torneio / Mix
export type GameMode = 'RANDOM' | 'VS_VARGAS' | 'BRACKET' | '1V1';

export interface ScheduleItem {
    id: string;
    round: number;
    team1Name: string;
    team2Name: string;
    team1Index: number;
    team2Index: number;
    isVargasGame: boolean;
    highlight?: boolean;
    // Resultados (Opcionais pois o jogo pode não ter acontecido)
    score1?: number;
    score2?: number;
    mapName?: string;
}

export interface BracketWinners {
    q1: Player[] | null;
    q2: Player[] | null;
    semi1: Player[] | null;
    semi2: Player[] | null;
    champion: Player[] | null;
}

// O Estado completo salvo no JSON do Banco
export interface TournamentState {
    teams: Player[][] | null;
    schedule: ScheduleItem[];
    activeMatchIndex: number;
    decidedMap: string | null;
    bracketWinners: BracketWinners;
    mode: GameMode;
    selectedIds?: string[];
    lockedIds?: string[];
}

export interface Match {
    id: string;
    date: string | null;
    mapName: string | null;
    team1Name: string | null;
    team2Name: string | null;
    score1: number | null;
    score2: number | null;
    roster1: string | null;
    roster2: string | null;
}

export interface HistoryCardProps {
    match: Match;
    isOpen: boolean;
    isAdmin?: boolean;
    onToggle: () => void;
    onDeleteClick: (id: string) => void;
}

export interface HistoryListProps {
    history: Match[];
    isAdmin?: boolean; 
}

export interface HistoryDetailsProps {
    match: Match;
    isOpen: boolean;
    isAdmin?: boolean; // <--- ADICIONE ESTA LINHA AQUI
    onDelete: () => void;
}

export interface QueueCardProps {
  name: string | null;
  avatarUrl: string | null;
  steamId: string;
  position: number;
  isCurrentUser?: boolean;
}

export interface SteamPlayer {
  id: string; // SteamID
  name: string | null;
  avatarUrl: string | null;
  mmr: number;
  wins: number;
  matchesPlayed: number;
  currentStreak?: number | null;
  bestStreak?: number | null;
}

export interface SteamLeaderboardPlayer {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    mmr: number | null;
    wins: number | null;
    losses: number | null;
    matchesPlayed: number | null;
    currentStreak?: number | null;
    bestStreak?: number | null;
}

export interface QueueData {
  id: string; // SteamID do jogador
  name: string | null;
  avatarUrl: string | null;
  joinedAt: Date | null;
}

export interface QueueCardProps {
  name: string | null;
  avatarUrl: string | null;
  steamId: string;
  position: number;
  isCurrentUser?: boolean;
}

export interface Player_v2 {
    id: string; // SteamID
    name: string | null;
    avatarUrl: string | null;
    mmr: number | null;
}

export const CS2_MAPS = [
    { id: 'de_mirage', name: 'Mirage', img: '/maps/mirage.jpg' },
    { id: 'de_inferno', name: 'Inferno', img: '/maps/inferno.jpg' },
    { id: 'de_nuke', name: 'Nuke', img: '/maps/nuke.jpg' },
    { id: 'de_overpass', name: 'Overpass', img: '/maps/overpass.jpg' },
    { id: 'de_vertigo', name: 'Vertigo', img: '/maps/vertigo.jpg' },
    { id: 'de_ancient', name: 'Ancient', img: '/maps/ancient.jpg' },
    { id: 'de_anubis', name: 'Anubis', img: '/maps/anubis.jpg' },
];

export interface MatchPlayer {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    mmr: number | null;
    mmrBefore?: number | null;
    mmrAfter?: number | null;
    team: string | null;
    isCaptain: boolean | null;
    hasAccepted: boolean; // Corrigido para boolean obrigatório
    isSubstitute?: boolean | null;
    replacedPlayerId?: string | null;
    isAdmin?: boolean | null;
    mmrDelta?: number | null;
}

export interface MatchData {
    id: string;
    team1Name: string | null;
    team2Name: string | null;
    status: string; 
    mode: string; // Mudado para string obrigatória para evitar erro de null
    map: string | null;
    winnerTeam?: string | null;
    scoreA?: number | null;
    scoreB?: number | null;
    createdAt?: Date | null;
    finishedAt?: Date | null;
    serverIp?: string | null;
}

export interface MatchVetoEntry {
    id: number;
    matchId: string;
    mapName: string;
    team: string;
    action: string;
    pickOrder: number;
}

export interface MatchSubstitutionHistoryEntry {
    id: number;
    matchId: string;
    team: string;
    requestedByPlayerId: string;
    replacedPlayerId: string;
    substitutePlayerId: string;
    status: string;
    reason: string | null;
    createdAt: Date | null;
    resolvedAt: Date | null;
    requestedBy: {
        id: string;
        name: string | null;
        avatarUrl: string | null;
    } | null;
    replacedPlayer: {
        id: string;
        name: string | null;
        avatarUrl: string | null;
    } | null;
    substitutePlayer: {
        id: string;
        name: string | null;
        avatarUrl: string | null;
    } | null;
}

export interface EligibleSubstituteOption {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    mmr: number | null;
    isSub: boolean | null;
    joinedAt: Date | null;
    lastPlayed: Date | null;
}

export interface MatchSubstitutionsResponse {
    canManageSubstitutions: boolean;
    currentUserTeam: string | null;
    history: MatchSubstitutionHistoryEntry[];
    eligibleSubstitutes: EligibleSubstituteOption[];
}

export interface MatchWithPlayers {
    id: string;
    team1Name: string | null;
    team2Name: string | null;
    status: string; 
    mode: string; // Forçamos string para evitar erros de tipagem
    map: string | null;
    winnerTeam?: string | null;
    scoreA?: number | null;
    scoreB?: number | null;
    createdAt?: Date | null;
    finishedAt?: Date | null;
    serverIp?: string | null;
    players: MatchPlayer[];
}

export interface MatchInterfaceProps {
    match: MatchData;
    players: MatchPlayer[];
    currentUserId: string;
    userTeam: string | null;   // <--- ADICIONADO PARA RESOLVER O ERRO
    isCaptain: boolean;       // <--- ADICIONADO PARA RESOLVER O ERRO
    isAdmin: boolean;
    vetoHistory: MatchVetoEntry[];
}

export interface LobbyManagerProps {
    playersInQueue: LobbyPlayer[];
    currentAdminId: string;
    isAutoQueueEnabled: boolean;
    mode?: 'operations' | 'subs';
}


export interface LobbyPlayer extends Omit<SteamPlayer, 'mmr' | 'wins' | 'matchesPlayed'> {
  mmr: number | null;
  isSub?: boolean | null;
  joinedAt?: Date | null;
  lastPlayed?: Date | null;
}

export interface IpServer {
    id: number;
    name: string;
    ipAddress: string;
    password: string;
    isActive: boolean | null;
}

export interface IpConfigProps {
    servers: IpServer[];
}
