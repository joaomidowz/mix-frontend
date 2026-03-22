import { headers } from "next/headers";
import { fetchBackendJsonOrDefault } from "@/lib/backend-api";

export interface FrontendSessionUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  isAdmin: boolean;
  mmr: number;
  wins: number;
  losses: number;
  matchesPlayed: number;
  currentStreak: number;
  bestStreak: number;
  isSub: boolean;
}

export interface FrontendSession {
  authenticated: boolean;
  user: FrontendSessionUser | null;
}

export async function getFrontendSession(): Promise<FrontendSession> {
  const headerStore = await headers();
  const cookie = headerStore.get("cookie") ?? "";

  return fetchBackendJsonOrDefault<FrontendSession>(
    "/auth/session",
    { authenticated: false, user: null },
    {
      headers: {
        Cookie: cookie,
      },
    },
  );
}
