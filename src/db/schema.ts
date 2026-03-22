import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// =========================================================
// 1. SISTEMA LEGADO (Panela Antiga - NÃO MEXER)
// =========================================================
export const players = sqliteTable('players', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  rating: integer('rating').default(3),
  matchesPlayed: integer('matches_played').default(0),
  lastPlayed: text('last_played'),
  wins: integer('wins').default(0),
  losses: integer('losses').default(0),
  currentStreak: integer('current_streak').default(0),
  isSub: integer('is_sub', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const maps = sqliteTable('maps', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  imageUrl: text('image_url').notNull(),
});

export const matches = sqliteTable('matches', {
  id: text('id').primaryKey(),
  date: text('date').default(sql`CURRENT_TIMESTAMP`),
  mapName: text('map_name'),
  team1Name: text('team1_name'),  
  team2Name: text('team2_name'),  
  score1: integer('score1'),      
  score2: integer('score2'),      
  roster1: text('roster1'), 
  roster2: text('roster2'),
});

export const tournamentState = sqliteTable("tournament_state", {
  id: integer("id").primaryKey(),
  data: text("data"),
  updatedAt: text("updated_at"),
});

// =========================================================
// 2. NOVO SISTEMA STEAM (Admin Vargão V2)
// =========================================================

// Tabela de Jogadores Steam (Sem "test_")
export const steamPlayer = sqliteTable("steam_players", {
  id: text("id").primaryKey(), // SteamID64
  name: text("name"),
  avatarUrl: text("avatar_url"),
  isAdmin: integer("is_admin", { mode: "boolean" }).default(false),
  
  // Stats
  mmr: integer("mmr").default(1000),
  sigma: integer("sigma").default(0),
  wins: integer("wins").default(0),
  losses: integer("losses").default(0),
  matchesPlayed: integer("matches_played").default(0),
  currentStreak: integer("current_streak").default(0),
  bestStreak: integer("best_streak").default(0),
  
  // === NOVOS CAMPOS PARA A LÓGICA DE FILA ===
  isSub: integer("is_sub", { mode: "boolean" }).default(false), // Prioridade 1
  lastPlayed: integer("last_played", { mode: 'timestamp' }), // Prioridade 2 (Quem jogou há mais tempo entra antes)
  
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Fila de Espera (Agora oficial)
export const Queue = sqliteTable("queue", {
  playerId: text("player_id").references(() => steamPlayer.id).primaryKey(),
  joinedAt: integer("joined_at", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Partidas Steam (Nome diferente para não conflitar com a antiga 'matches')
export const steamMatches = sqliteTable("steam_matches", {
    id: text("id").primaryKey(),
    mode: text("mode"), 
    status: text("status"), 
    map: text("map"),
    team1Name: text("team1_name"),
    team2Name: text("team2_name"),
    serverIp: text("server_ip"),
    
    // NOVO: Controle de Fila Estável
    sequenceNumber: integer("sequence_number"), 
    
    winnerTeam: text("winner_team"),
    scoreA: integer("score_a"),
    scoreB: integer("score_b"),
    finishedAt: integer("finished_at", { mode: 'timestamp' }),
    
    createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const steamMatchPlayers = sqliteTable("steam_match_players", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    matchId: text("match_id").references(() => steamMatches.id).notNull(),
    playerId: text("player_id").references(() => steamPlayer.id).notNull(),
    team: text("team"), 
    isCaptain: integer("is_captain", { mode: "boolean" }).default(false),
    hasAccepted: integer("has_accepted", { mode: "boolean" }).default(false), 

    // NOVO: Salva quanto o player ganhou/perdeu NESTA partida
    mmrDelta: integer("mmr_delta"),

    // NOVO: Marca se o jogador entrou como substituto e quem ele substituiu
    isSubstitute: integer("is_substitute", { mode: "boolean" }).default(false),
    replacedPlayerId: text("replaced_player_id").references(() => steamPlayer.id),
});

export const steamMatchSubstitutions = sqliteTable("steam_match_substitutions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  matchId: text("match_id").references(() => steamMatches.id).notNull(),
  team: text("team").notNull(), // TEAM_A ou TEAM_B
  requestedByPlayerId: text("requested_by_player_id").references(() => steamPlayer.id).notNull(),
  replacedPlayerId: text("replaced_player_id").references(() => steamPlayer.id).notNull(),
  substitutePlayerId: text("substitute_player_id").references(() => steamPlayer.id).notNull(),
  status: text("status").notNull().default("PENDING"),
  reason: text("reason"),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  resolvedAt: integer("resolved_at", { mode: 'timestamp' }),
});

export const steamMatchVeto = sqliteTable("steam_match_veto", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  matchId: text("match_id").references(() => steamMatches.id).notNull(),
  mapName: text("map_name").notNull(), // Ex: 'de_mirage'
  team: text("team").notNull(), // 'TEAM_A' ou 'TEAM_B'
  action: text("action").notNull(), // 'BAN' ou 'PICK' (Geralmente BAN para BO1)
  pickOrder: integer("pick_order").notNull(), // 1, 2, 3... para saber a ordem
});

export const systemSettings = sqliteTable("system_settings", {
  key: text("key").primaryKey(), // Ex: 'auto_queue_enabled'
  value: text("value").notNull(), // 'true' ou 'false'
});

export const ipServer = sqliteTable("ip_servers", {
  id: integer("id").primaryKey({ autoIncrement: true }), // ID numérico facilita edição
  name: text("name").notNull(), // Ex: "Servidor Principal"
  ipAddress: text("ip_address").notNull(), // Ex: "connect 177.x.x.x:27015"
  password: text("password").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).default(true), // Switch Liga/Desliga
});
