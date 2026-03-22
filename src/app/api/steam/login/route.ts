import { NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function GET() {
  return NextResponse.redirect(getBackendApiUrl("/auth/steam/login"));
}
