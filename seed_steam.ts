// seed_steam.ts
import { config } from 'dotenv';
config({ path: '.env.local' }); // Carrega as senhas primeiro

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { steamPlayer, Queue } from './src/db/schema'; // Ajuste o caminho se necessário
import { eq } from 'drizzle-orm';

// Cria a conexão localmente para garantir que o env já carregou
const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

const db = drizzle(client);

const FAKE_NAMES = [
  "FalleN", "fer", "coldzera", "TACO", "fnx", "s1mple", "ZywOo", "NiKo","ropz",
];

async function main() {
  console.log("🌱 Iniciando a plantação de dados fake...");

  // 1. Criar 40 Jogadores Fake na tabela steam_players
  for (const name of FAKE_NAMES) {
    // Gera um SteamID fake (tem que ser string)
    const fakeSteamId = "7656" + Math.floor(Math.random() * 10000000000000).toString();
    
    // Verifica se já existe pelo nome (pra não duplicar se rodar 2x)
    const exists = await db.select().from(steamPlayer).where(eq(steamPlayer.name, name)).get();
    
    if (!exists) {
      await db.insert(steamPlayer).values({
        id: fakeSteamId,
        name: name,
        avatarUrl: `https://api.dicebear.com/9.x/avataaars/svg?seed=${name}`, // Gera avatar automático
        mmr: 1000 + Math.floor(Math.random() * 1500),
        wins: Math.floor(Math.random() * 50),
        matchesPlayed: Math.floor(Math.random() * 100),
        isAdmin: false
      });
      console.log(`+ Player Criado: ${name}`);
    }
  }

  // 2. Colocar 15 aleatórios na Fila (Queue)
  console.log("🎲 Colocando jogadores na fila...");
  
  // Limpa a fila atual
  await db.delete(Queue);

  // Pega 15 jogadores aleatórios do banco
  const allPlayers = await db.select().from(steamPlayer).limit(10);
  
  for (const player of allPlayers) {
    await db.insert(Queue).values({
      playerId: player.id,
      joinedAt: new Date(Date.now() - Math.floor(Math.random() * 10000000)) // Entrou em tempos diferentes
    });
  }

  console.log("✅ Seed concluído! Fila cheia com bots.");
}

main().catch((err) => { 
    console.error("❌ Erro ao rodar seed:", err); 
    process.exit(1); 
});