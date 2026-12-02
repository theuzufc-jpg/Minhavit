/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { mpFetch, PLAN_PRICES, PLAN_PRICES_YEAR, appUrl } from "@/lib/mp";
import { mutateConfig } from "@/lib/app/mutateConfig";

// Mensalidade no cartão: assinatura recorrente do Mercado Pago (preapproval) na conta da plataforma.
// O cartão é cobrado sozinho todo mês (ou todo ano); cada cobrança aprovada estende o plano.
const tok = () => process.env.MP_PLATFORM_ACCESS_TOKEN!;

export async function criarAssinatura(store: any, email: string, anual: boolean) {
  const per = anual ? "anual" : "mensal";
  const amount = (anual ? PLAN_PRICES_YEAR : PLAN_PRICES).essencial;
  const pre = await mpFetch("/preapproval", tok(), { body: {
    reason: `MINHAVIT Essencial (${anual ? "anual" : "mensal"}) · ${store.name}`.slice(0, 120),
    external_reference: `sub:${store.id}:${per}`,
    payer_email: email,
    auto_recurring: { frequency: anual ? 12 : 1, frequency_type: "months", transaction_amount: amount / 100, currency_id: "BRL" },
    back_url: `${appUrl()}/painel`,
    status: "pending",
  } });
  return { id: String(pre.id), url: String(pre.init_point || pre.sandbox_init_point || ""), per };
}

export async function cancelarAssinatura(id: string) {
  await mpFetch(`/preapproval/${id}`, tok(), { method: "PUT", body: { status: "cancelled" } });
}

/** Lê a assinatura no Mercado Pago e estende o plano a cada cobrança aprovada que ainda não foi contada. */
export async function sincronizar(db: any, storeId: number) {
  const { data: row } = await db.from("stores").select("id, config").eq("id", storeId).maybeSingle();
  const sub = row?.config?.sub; if (!sub?.id) return null;
  const pre = await mpFetch(`/preapproval/${sub.id}`, tok());
  if (!String(pre.external_reference ?? "").startsWith(`sub:${storeId}:`)) throw new Error("Assinatura não pertence à loja.");
  const per = String(pre.external_reference ?? "").split(":")[2] === "anual" ? "anual" : "mensal";
  let cobrancas: any[] = [];
  try { const r = await mpFetch(`/authorized_payments/search?preapproval_id=${sub.id}`, tok()); cobrancas = r.results ?? []; } catch { /* sem cobranças ainda */ }
  for (const c of cobrancas) {
    const ok = c.payment?.status === "approved" || (c.status === "processed" && !c.payment);
    if (!ok) continue;
    const ref = `ap${c.id}`;
    const amount = (per === "anual" ? PLAN_PRICES_YEAR : PLAN_PRICES).essencial;
    const { error } = await db.rpc("mv_apply_recurring_payment", { p_store_id: storeId, p_payment_id: ref, p_amount: amount, p_days: per === "anual" ? 365 : 30 });
    if (error) throw error;
  }
  const cfg = await mutateConfig(db, storeId, (cfg) => {
    if (cfg.sub?.id !== sub.id) return cfg;
    cfg.sub = { ...cfg.sub, status: pre.status, per, cartao: pre.payment_method_id || cfg.sub.cartao || "", next: pre.next_payment_date || null };
    return cfg;
  });
  return cfg.sub || null;
}
