import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const headerStore = await headers();
  const cookie = headerStore.get("cookie") ?? "";
  const body = await request.json().catch(() => ({}));

  const response = await fetch(getBackendApiUrl("/admin/servers"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({ success: false }));
  return NextResponse.json(data, { status: response.status });
}
