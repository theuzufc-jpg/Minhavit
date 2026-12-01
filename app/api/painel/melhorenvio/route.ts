import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { meFetch, mergeMe, mePainel, meToken } from "@/lib/melhorenvio";

// Conectar a conta do Melhor Envio da loja (token pessoal) e salvar remetente e caixa padrão.
export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json().catch(() => ({}));
    const me = mergeMe(store.config?.me, b);
    if (!me.tok) throw new HttpError(400, "Cole o token do Melhor Envio.");
    if (b.token) {
      try { const u = await meFetch(meToken({ me }), "/api/v2/me"); me.conta = [u.firstname, u.lastname].filter(Boolean).join(" ") || u.email || "Conta conectada"; }
      catch { throw new HttpError(400, "Esse token não funcionou. Gere um novo no Melhor Envio (Gerenciar › Tokens) com todas as permissões e cole aqui."); }
    }
    if (String(me.cep || "").length !== 8) throw new HttpError(400, "Informe o CEP de onde os pacotes saem.");
    const cfg = { ...store.config, me };
    cfg.entrega = { ...(cfg.entrega || {}), brasil: { ...(cfg.entrega?.brasil || {}), on: true } };
    await db.from("stores").update({ config: cfg, allow_shipping: true }).eq("id", store.id);
    return NextResponse.json({ me: mePainel(me) });
  } catch (e) { return errorResponse(e); }
}

// Saldo da carteira do Melhor Envio (é dele que sai o pagamento das etiquetas).
export async function GET() {
  try {
    const { store } = await requireStore();
    if (!store.config?.me?.tok) return NextResponse.json({ me: { ok: false } });
    let saldo: number | null = null;
    try { const r = await meFetch(meToken(store.config), "/api/v2/me/balance"); saldo = Math.round(Number(r.balance ?? 0) * 100); } catch { /* sem permissão de saldo */ }
    return NextResponse.json({ me: mePainel(store.config.me), saldo });
  } catch (e) { return errorResponse(e); }
}

export async function DELETE() {
  try {
    const { store, db } = await requireStore();
    const cfg = { ...store.config }; delete cfg.me;
    await db.from("stores").update({ config: cfg }).eq("id", store.id);
    return NextResponse.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
