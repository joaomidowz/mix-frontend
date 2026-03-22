import { NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
    const url = new URL(request.url);
    const rawChannel = url.searchParams.get("channel");

    if (!rawChannel) {
        return new Response("Missing channel", { status: 400 });
    }

    const backendResponse = await fetch(getBackendApiUrl(`/events?channel=${encodeURIComponent(rawChannel)}`), {
        headers: {
            Accept: "text/event-stream",
        },
        cache: "no-store",
    });

    if (!backendResponse.ok || !backendResponse.body) {
        return new Response("Erro ao conectar SSE", { status: 502 });
    }

    request.signal.addEventListener("abort", () => {
        backendResponse.body?.cancel().catch(() => undefined);
    });

    return new Response(backendResponse.body, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
        },
    });
}
