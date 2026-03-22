import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { steamPlayer } from "@/db/schema";
import { eq } from "drizzle-orm";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Steam",
      credentials: {
        steamId: { label: "Steam ID", type: "text" },
      },
      async authorize(credentials) {
        console.log("--- AUTHORIZE INICIADO ---");

        if (!credentials?.steamId) return null;
        const steamId = credentials.steamId as string;

        try {
          const apiKey = process.env.STEAM_SECRET;
          const url = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${apiKey}&steamids=${steamId}`;
          
          const res = await fetch(url);
          const data = await res.json();
          const player = data.response?.players?.[0];

          if (!player) {
            console.error("Steam API retornou vazio.");
            return null;
          }

          // === CORREÇÃO AQUI ===
          // Antes: steamPlayer.steamId
          // Agora: steamPlayer.id (Pois removemos a coluna duplicada no schema novo)
          const existingPlayer = await db.select().from(steamPlayer).where(eq(steamPlayer.id, steamId)).get();

          const playerData = {
            id: steamId,
            name: player.personaname,
            avatarUrl: player.avatarmedium,
            // Não precisamos mais passar 'steamId' aqui, pois o 'id' já é ele
          };

          if (!existingPlayer) {
            await db.insert(steamPlayer).values(playerData);
          } else {
            // === E AQUI TAMBÉM ===
            await db.update(steamPlayer).set(playerData).where(eq(steamPlayer.id, steamId));
          }

          console.log("--- LOGIN SUCESSO NO AUTHORIZE ---");
          
          return {
            id: steamId,
            name: player.personaname,
            image: player.avatarmedium,
          };

        } catch (error) {
          console.error("ERRO NO AUTHORIZE:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    }
  },
  secret: process.env.AUTH_SECRET, 
});