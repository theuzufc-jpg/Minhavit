import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { platformConfigured } from "@/lib/mp";
import { criarAssinatura, cancelarAssinatura, sincronizar } from "@/lib/assinatura";
import { checkPendingPix, planQuote } from "@/lib/planBilling";
import { mutateConfig } from "@/lib/app/mutateConfig";

// Assinar o Essencial ou Max com cobrança automática no cartão (Mercado Pago).
export async function POST(req: Request) {
  try {
    const { store, user, db } = await requireStore();
    if (!platformConfigured()) throw new HttpError(400, "O pagamento da assinatura ainda não está ativo.");
    const b = await req.json().catch(() => ({}));
    const email = String(b.email || user.email || "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, "Informe o e-mail da sua conta do Mercado Pago.");
    planQuote(store, b);
    const key = crypto.randomUUID();
    await mutateConfig(db, store.id, (cfg) => {
      if (cfg.sub?.openingUntil > Date.now() || (cfg.sub?.id && cfg.sub.status !== "cancelled")) {
        throw new HttpError(409, "Já existe uma assinatura em andamento.");
      }
      cfg.sub = { opening: key, openingUntil: Date.now() + 120000 };
      return cfg;
    });
    try {
      if (await checkPendingPix(db, store.id)) throw new HttpError(409, "Aguarde o pagamento ou o vencimento do Pix anterior antes de assinar no cartão.");
      const { data: current, error } = await db.from("stores").select("plan, plan_paid_until, config, id, name").eq("id", store.id).single();
      if (error) throw error;
      if (current.config?.sub?.opening !== key) throw new HttpError(409, "Atualize o painel para continuar.");
      const s = await criarAssinatura(current, email, b);
      await mutateConfig(db, store.id, (cfg) => {
        if (cfg.sub?.opening !== key) throw new HttpError(409, "Já existe uma assinatura em andamento.");
        cfg.sub = { id: s.id, status: "pending", plan: s.plan, amount: s.amount, per: s.per, email };
        return cfg;
      });
      return NextResponse.json({ url: s.url });
    } catch (e) {
      await mutateConfig(db, store.id, (cfg) => { if (cfg.sub?.opening === key) delete cfg.sub; return cfg; });
      throw e;
    }
  } catch (e) { return errorResponse(e); }
}

// Conferir a assinatura (o painel chama ao voltar do Mercado Pago).
export async function GET() {
  try {
    const { store, db } = await requireStore();
    if (!store.config?.sub?.id) return NextResponse.json({ sub: null });
    const sub = await sincronizar(db, store.id);
    return NextResponse.json({ sub: sub ? { status: sub.status, plan: sub.plan, amount: sub.amount, per: sub.per, cartao: sub.cartao, next: sub.next } : null });
  } catch (e) { return errorResponse(e); }
}

// Cancelar a cobrança automática (o plano continua até o vencimento).
export async function DELETE() {
  try {
    const { store, db } = await requireStore();
    const sub = store.config?.sub;
    if (sub?.id && sub.status !== "cancelled") {
      // Confere o vínculo com a loja e credita pagamentos já aprovados antes de desligar a recorrência.
      const active = await sincronizar(db, store.id);
      if (active?.id !== sub.id) throw new HttpError(409, "A assinatura mudou. Atualize o painel.");
      try { if (active.status !== "cancelled") await cancelarAssinatura(sub.id); }
      catch (e) {
        const current = await sincronizar(db, store.id);
        if (current?.id === sub.id && current.status !== "cancelled") throw e;
      }
    }
    await mutateConfig(db, store.id, (cfg) => { if (sub?.id && sub.id === cfg.sub?.id) delete cfg.sub; return cfg; });
    return NextResponse.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
