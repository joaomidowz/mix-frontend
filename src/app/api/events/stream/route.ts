import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { db } from "@/lib/db";
import { steamPlayer } from "@/db/schema";
import { eq } from "drizzle-orm";
import { subscribeToChannel } from "@/lib/realtime-events";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function createSseHeaders() {
    return {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive"
    };
}

export async function GET(request: NextRequest) {
    const url = new URL(request.url);
    const rawChannel = url.searchParams.get("channel");

    if (!rawChannel) {
        return new Response("Missing channel", { status: 400 });
    }

    let channel = rawChannel;

    if (rawChannel === "user") {
        const session = await auth();
        if (!session?.user?.id) {
            return new Response("Unauthorized", { status: 401 });
        }

        channel = `user:${session.user.id}`;
    }

    if (rawChannel === "admin") {
        const session = await auth();
        if (!session?.user?.id) {
            return new Response("Unauthorized", { status: 401 });
        }

        const adminUser = await db.select({
            isAdmin: steamPlayer.isAdmin
        }).from(steamPlayer)
        .where(eq(steamPlayer.id, session.user.id))
        .get();

        if (!adminUser?.isAdmin) {
            return new Response("Forbidden", { status: 403 });
        }
    }

    const stream = new ReadableStream({
        start(controller) {
            const encoder = new TextEncoder();
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ channel, connected: true })}\n\n`));

            const unsubscribe = subscribeToChannel(channel, (payload) => {
                controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
            });

            const heartbeat = setInterval(() => {
                controller.enqueue(encoder.encode(": ping\n\n"));
            }, 15000);

            request.signal.addEventListener("abort", () => {
                clearInterval(heartbeat);
                unsubscribe();
                controller.close();
            });
        }
    });

    return new Response(stream, {
        headers: createSseHeaders()
    });
}
