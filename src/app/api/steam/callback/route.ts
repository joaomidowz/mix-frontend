import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function GET(req: NextRequest) {
  const currentUrl = new URL(req.url);
  const backendCallbackUrl = new URL(getBackendApiUrl("/auth/steam/callback"));
  backendCallbackUrl.search = currentUrl.search;

  const backendResponse = await fetch(backendCallbackUrl, {
    method: "GET",
    redirect: "manual",
    headers: {
      Cookie: req.headers.get("cookie") ?? "",
    },
    cache: "no-store",
  });

  const redirectLocation = backendResponse.headers.get("location") ?? new URL("/home", req.url).toString();
  const response = NextResponse.redirect(redirectLocation);
  const setCookie = backendResponse.headers.get("set-cookie");

  if (setCookie) {
    response.headers.set("set-cookie", setCookie);
  }

  return response;
}
