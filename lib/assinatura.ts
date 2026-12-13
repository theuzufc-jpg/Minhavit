/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { mpFetch, appUrl } from "@/lib/mp";
import { tierName } from "@/lib/app/plano";
import { creditSubscription, planQuote, subscriptionTerms } from "@/lib/planBilling";
import { mutateConfig } from "@/lib/app/mutateConfig";

const tok = () => process.env.MP_PLATFORM_ACCESS_TOKEN!;

export async function criarAssinatura(store: any, email: string, input: unknown) {
  const { tier, amount, per } = planQuote(store, input);
  const pre = await mpFetch("/preapproval", tok(), { body: {
    reason: `Mypeddi ${tierName(tier)} (${per}) · ${store.name}`.slice(0, 120),
    external_reference: `sub:${store.id}:${per}:${tier}:${amount}`,
    payer_email: email,
    auto_recurring: { frequency: per === "anual" ? 12 : 1, frequency_type: "months", transaction_amount: amount / 100, currency_id: "BRL" },
    back_url: `${appUrl()}/painel`,
    status: "pending",
  } });
  const url = String(pre.init_point || pre.sandbox_init_point || "");
  if (!pre.id || !url) throw new Error("O Mercado Pago não retornou os dados da assinatura.");
  return { id: String(pre.id), url, per, amount, plan: tier };
}

export async function cancelarAssinatura(id: string) {
  await mpFetch(`/preapproval/${encodeURIComponent(id)}`, tok(), { method: "PUT", body: { status: "cancelled" } });
}

/** Apenas a cobrança confirmada pelo Mercado Pago concede acesso. */
export async function sincronizar(db: any, storeId: number) {
  const { data: row, error } = await db.from("stores").select("id, config").eq("id", storeId).maybeSingle();
  if (error) throw error;
  const sub = row?.config?.sub; if (!sub?.id) return null;
  const pre = await mpFetch(`/preapproval/${encodeURIComponent(sub.id)}`, tok());
  if (String(pre.id) !== sub.id) throw new Error("Assinatura divergente.");
  const terms = subscriptionTerms(pre, storeId);
  const { per, tier, amount } = terms;
  for (let offset = 0; ; ) {
    const r = await mpFetch(`/authorized_payments/search?preapproval_id=${encodeURIComponent(sub.id)}&offset=${offset}&limit=15`, tok());
    const page = r.results || [];
    for (const c of page) await creditSubscription(db, storeId, sub.id, terms, c);
    offset += page.length;
    if (!page.length || !Number.isFinite(Number(r.paging?.total)) || offset >= Number(r.paging.total)) break;
  }
  const patch = { status: pre.status, per, amount, plan: tier, cartao: pre.payment_method_id || sub.cartao || "", next: pre.next_payment_date || null };
  if (Object.entries(patch).every(([k, v]) => sub[k] === v)) return sub;
  const cfg = await mutateConfig(db, storeId, (cfg) => {
    if (cfg.sub?.id === sub.id) cfg.sub = { ...cfg.sub, ...patch };
    return cfg;
  });
  return cfg.sub || null;
}
