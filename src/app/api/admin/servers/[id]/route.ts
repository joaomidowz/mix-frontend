import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { getBackendApiUrl } from "@/lib/backend-api";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const headerStore = await headers();
  const cookie = headerStore.get("cookie") ?? "";
  const body = await request.json().catch(() => ({}));

  const response = await fetch(getBackendApiUrl(`/admin/servers/${id}`), {
    method: "PATCH",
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

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const headerStore = await headers();
  const cookie = headerStore.get("cookie") ?? "";

  const response = await fetch(getBackendApiUrl(`/admin/servers/${id}`), {
    method: "DELETE",
    headers: {
      Cookie: cookie,
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({ success: false }));
  return NextResponse.json(data, { status: response.status });
}
