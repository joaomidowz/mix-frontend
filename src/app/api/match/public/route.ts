import { NextResponse } from "next/server";
import { fetchBackendJsonOrDefault } from "@/lib/backend-api";

export const dynamic = 'force-dynamic';

export async function GET() {
    const matches = await fetchBackendJsonOrDefault<unknown[]>("/matches/public", []);
    return NextResponse.json(matches);
}
