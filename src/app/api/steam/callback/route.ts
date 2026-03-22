import { NextRequest, NextResponse } from "next/server";
import { signIn } from "@/auth/auth";
import { AuthError } from "next-auth";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const params = url.searchParams;

  const validationParams = new URLSearchParams(params);
  validationParams.set("openid.mode", "check_authentication");

  try {
    const response = await fetch("https://steamcommunity.com/openid/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: validationParams.toString(),
    });
    
    const text = await response.text();
    if (!text.includes("is_valid:true")) {
        return NextResponse.json({ error: "Steam invalida" }, { status: 401 });
    }

    const claimedId = params.get("openid.claimed_id");
    if (!claimedId) return NextResponse.json({ error: "Sem ID" }, { status: 400 });

    const steamId = claimedId.split("/").pop();

    // TENTA LOGAR
    try {
        // Agora o nome "credentials" bate com o padrão do auth.ts
        await signIn("credentials", { 
            steamId: steamId, 
            redirectTo: "/home" 
        });

    } catch (err: any) {
        // Se for redirecionamento de sucesso, deixa passar
        if (err.message === "NEXT_REDIRECT" || 
            err.message?.includes("NEXT_REDIRECT") ||
            err.digest?.toString().includes("NEXT_REDIRECT")) {
            throw err;
        }

        // Se for erro de autenticação (Authorize retornou null)
        if (err instanceof AuthError) {
             console.error("Authorize falhou:", err);
             return NextResponse.json({ 
                erro: "Login Falhou", 
                motivo: "O authorize retornou null. Verifique o terminal para ver o console.log" 
            }, { status: 401 });
        }

        console.error("Erro interno:", err);
        return NextResponse.json({ erro: "Erro Interno", detalhe: err.message }, { status: 500 });
    }

    return NextResponse.redirect(new URL("/home", req.url));

  } catch (error: any) {
    if (error.message?.includes("NEXT_REDIRECT")) throw error;
    return NextResponse.json({ error: "Erro Fatal", details: error.message }, { status: 500 });
  }
}