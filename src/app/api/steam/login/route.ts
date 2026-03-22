import { NextResponse } from "next/server";

export async function GET(req: Request) {
  // 1. Pega a URL base do ambiente (Vercel usa AUTH_URL ou NEXTAUTH_URL)
  // Se não houver variável, ele assume localhost por segurança no PC
  const baseUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";

  // 2. Garante que o Realm tenha a barra no final (Exigência da Steam)
  const realm = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const returnTo = `${realm}api/steam/callback`;

  const params = new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "checkid_setup",
    "openid.return_to": returnTo,
    "openid.realm": realm,
    "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
  });

  const steamUrl = `https://steamcommunity.com/openid/login?${params.toString()}`;
  
  return NextResponse.redirect(steamUrl);
}