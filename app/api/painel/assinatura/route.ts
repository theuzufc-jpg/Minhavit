import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { platformConfigured } from "@/lib/mp";
import { criarAssinatura, cancelarAssinatura, sincronizar } from "@/lib/assinatura";

// Assinar o Essencial com cobrança automática no cartão (Mercado Pago).
export async function POST(req: Request) {
  try {
    const { store, user, db } = await requireStore();
    if (!platformConfigured()) throw new HttpError(400, "O pagamento da assinatura ainda não está ativo.");
    const b = await req.json().catch(() => ({}));
    const old = store.config?.sub;
    if (old?.id && old.status === "authorized") throw new HttpError(400, "Você já tem a cobrança no cartão ativa.");
    if (old?.id && old.status === "pending") { try { await cancelarAssinatura(old.id); } catch { /* já vencida */ } }
    const email = String(b.email || user.email || "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, "Informe o e-mail da sua conta do Mercado Pago.");
    const s = await criarAssinatura(store, email, !!b.anual);
    const cfg = { ...store.config, sub: { id: s.id, status: "pending", per: s.per, email } };
    await db.from("stores").update({ config: cfg }).eq("id", store.id);
    return NextResponse.json({ url: s.url });
  } catch (e) { return errorResponse(e); }
}

// Conferir a assinatura (o painel chama ao voltar do Mercado Pago).
export async function GET() {
  try {
    const { store, db } = await requireStore();
    if (!store.config?.sub?.id) return NextResponse.json({ sub: null });
    const sub = await sincronizar(db, store.id);
    return NextResponse.json({ sub: sub ? { status: sub.status, per: sub.per, cartao: sub.cartao, next: sub.next } : null });
  } catch (e) { return errorResponse(e); }
}

// Cancelar a cobrança automática (o plano continua até o vencimento).
export async function DELETE() {
  try {
    const { store, db } = await requireStore();
    const sub = store.config?.sub;
    if (sub?.id) { try { await cancelarAssinatura(sub.id); } catch { /* já cancelada */ } }
    const cfg = { ...store.config }; delete cfg.sub;
    await db.from("stores").update({ config: cfg }).eq("id", store.id);
    return NextResponse.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
