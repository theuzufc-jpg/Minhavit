import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";

// Cria a conta já confirmada (sem esperar e-mail). O navegador faz o login em seguida.
export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    const e = String(email ?? "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
    if (String(password ?? "").length < 6) return NextResponse.json({ error: "A senha precisa de pelo menos 6 caracteres." }, { status: 400 });
    const { error } = await adminDb().auth.admin.createUser({
      email: e, password: String(password), email_confirm: true, user_metadata: { name: String(name ?? "").trim().slice(0, 60) },
    });
    if (error) {
      const msg = /already|registered|exists/i.test(error.message) ? "Já existe uma conta com esse e-mail. Toque em Entrar." : error.message;
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Erro" }, { status: 500 });
  }
}
