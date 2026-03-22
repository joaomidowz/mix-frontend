import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { fetchBackendJsonOrDefault, getBackendApiUrl } from "@/lib/backend-api";

export const dynamic = 'force-dynamic';

export async function GET() {
  const queue = await fetchBackendJsonOrDefault<{ data: unknown[]; count: number }>("/queue", { data: [], count: 0 });
  return NextResponse.json(queue.data);
}

export async function POST(req: NextRequest) {
  const headerStore = await headers();
  const cookie = headerStore.get("cookie") ?? "";
  const body = await req.json().catch(() => ({ action: "join" }));
  const action = body?.action === "leave" ? "leave" : "join";

  const response = await fetch(getBackendApiUrl(`/queue/${action}`), {
    method: "POST",
    headers: {
      Cookie: cookie,
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({ success: false }));
  return NextResponse.json(data, { status: response.status });
}
