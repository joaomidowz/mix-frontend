import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

export const dynamic = "force-dynamic";

export async function POST() {
  const headerStore = await headers();
  const cookie = headerStore.get("cookie") ?? "";

  const response = await fetch(getBackendApiUrl("/admin/settings/auto-queue/toggle"), {
    method: "POST",
    headers: {
      Cookie: cookie,
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({ success: false }));
  return NextResponse.json(data, { status: response.status });
}
