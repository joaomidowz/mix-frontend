import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { fetchBackendJsonOrDefault } from "@/lib/backend-api";
import type { FrontendSession } from "@/lib/frontend-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const headerStore = await headers();
  const cookie = headerStore.get("cookie") ?? "";

  const session = await fetchBackendJsonOrDefault<FrontendSession>(
    "/auth/session",
    { authenticated: false, user: null },
    {
      headers: {
        Cookie: cookie,
      },
    },
  );

  return NextResponse.json(session);
}
