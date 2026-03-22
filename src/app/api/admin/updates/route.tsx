import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { fetchBackendJsonOrDefault } from "@/lib/backend-api";

export const dynamic = 'force-dynamic';

export async function GET() {
    const headerStore = await headers();
    const cookie = headerStore.get("cookie") ?? "";

    const data = await fetchBackendJsonOrDefault<{
        queue: unknown[];
        matches: unknown[];
        autoQueueEnabled: boolean;
        servers: unknown[];
    }>(
        "/admin/updates",
        {
            queue: [],
            matches: [],
            autoQueueEnabled: false,
            servers: []
        },
        {
            headers: {
                Cookie: cookie
            }
        }
    );

    return NextResponse.json(data);
}
