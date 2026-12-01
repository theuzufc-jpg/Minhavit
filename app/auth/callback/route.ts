import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON } from "@/lib/supabase";

// Volta do login com Google: troca o código pela sessão (cookies) e manda para o painel.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const code = u.searchParams.get("code");
  const nx = u.searchParams.get("next") || "/painel";
  const next = nx.startsWith("/") && !nx.startsWith("//") ? nx : "/painel";
  const erro = (m: string) => NextResponse.redirect(new URL("/entrar?erro=" + encodeURIComponent(m), u.origin));
  if (u.searchParams.get("error")) return erro(u.searchParams.get("error_description") || "Não foi possível entrar com o Google.");
  if (!code) return erro("Não foi possível entrar com o Google.");
  const store = await cookies();
  const db = createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: { getAll: () => store.getAll(), setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)) },
  });
  const { error } = await db.auth.exchangeCodeForSession(code);
  if (error) return erro("O login com o Google expirou. Tente de novo.");
  return NextResponse.redirect(new URL(next, u.origin));
}
