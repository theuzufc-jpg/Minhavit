import "server-only";
import { mpFetch } from "@/lib/mp";
import { HttpError } from "@/lib/auth";
import { dbTier, planState, PLAN_PRICES, PLAN_PRICES_YEAR, type Tier } from "@/lib/app/plano";

// A quantia enviada pelo navegador só serve para detectar uma tela de preços antiga.
export function planQuote(store: any, input: any) {
  if (input?.plan !== "essencial" && input?.plan !== "max") throw new HttpError(400, "Escolha o Essencial ou o Max.");
  const tier: Tier = input.plan;
  const anual = input.anual === true;
  const amount = (anual ? PLAN_PRICES_YEAR : PLAN_PRICES)[tier];
  if (amount !== input.amount) throw new HttpError(409, "Atualize o painel para confirmar o valor do plano.");
  if (planState(store).st === "pago" && dbTier(tier) !== store.plan) {
    throw new HttpError(409, "Seu plano ainda está ativo. Você pode mudar de plano no vencimento.");
  }
  const old = store.config?.sub;
  if (old?.id && old.status !== "cancelled") {
    throw new HttpError(409, "Confira ou cancele a cobrança atual no cartão antes de contratar outro plano.");
  }
  return { tier, amount, per: anual ? "anual" : "mensal", plan: dbTier(tier) };
}

export function subscriptionTerms(pre: any, storeId: number) {
  const ref = /^sub:(\d+):(mensal|anual)(?::(essencial|max):(\d+))?$/.exec(String(pre?.external_reference || ""));
  if (!ref || Number(ref[1]) !== storeId) throw new Error("Assinatura não pertence à loja.");
  const per = ref[2];
  const tier: Tier = ref[3] === "max" ? "max" : "essencial";
  // Preapprovals já emitidos não incluem preço na referência. Mantêm o contrato original.
  const amount = ref[4] ? Number(ref[4]) : per === "anual" ? 39000 : 3900;
  const terms = pre.auto_recurring;
  if (!Number.isSafeInteger(amount) || amount <= 0 || terms?.currency_id !== "BRL" ||
      terms.frequency_type !== "months" || Number(terms.frequency) !== (per === "anual" ? 12 : 1) ||
      Math.round(Number(terms.transaction_amount) * 100) !== amount) {
    throw new Error("Valor ou periodicidade divergente da assinatura.");
  }
  return { tier, amount, per, plan: dbTier(tier) };
}

// O mesmo lançamento e a mesma RPC para Pix e cartão. A transação bloqueia a loja,
// confere o lançamento e ignora duplicatas geradas por cron e webhook simultâneos.
export async function applyPlan(db: any, storeId: number, rowId: number, plan: string, paymentId: string, amount: number, per: string) {
  if (!["essencial", "profissional"].includes(plan) || !["mensal", "anual"].includes(per)) throw new Error("Plano ou período inválido.");
  // Compatível com ambientes que ainda não receberam a migração do piloto.
  const period=await db.from("plan_payments").update({mv_periodo:per}).eq("id",rowId).eq("store_id",storeId).is("mv_periodo",null);
  if(period.error)console.warn("Período não registrado para comissão",rowId,period.error.code);
  const { data, error } = await db.rpc("mv_apply_plan_payment", {
    p_store_id: storeId, p_plan_payment_id: rowId, p_plan: plan, p_payment_id: paymentId,
    p_amount: amount, p_days: per === "anual" ? 365 : 30,
  });
  if (error) throw error;
  if (data === false) {
    const result = await db.from("plan_payments").select("status, mp_payment_id")
      .eq("id", rowId).eq("store_id", storeId).maybeSingle();
    if (result.error) throw result.error;
    if (result.data?.status !== "approved" || result.data.mp_payment_id !== paymentId) throw new Error("A cobrança não foi vinculada ao plano.");
  }
}

export async function creditSubscription(db: any, storeId: number, preId: string, terms: ReturnType<typeof subscriptionTerms>, charge: any) {
  // 'processed' também inclui tentativas esgotadas. É indispensável o pagamento aprovado.
  if (charge?.payment?.status !== "approved" || !/^\d+$/.test(String(charge.id)) ||
      String(charge.preapproval_id) !== preId || charge.currency_id !== "BRL" ||
      Math.round(Number(charge.transaction_amount) * 100) !== terms.amount) return;
  const paymentId = 'ap' + charge.id;
  const lookup = () => db.from("plan_payments").select("id, status, plan, amount_cents")
    .eq("store_id", storeId).eq("mp_payment_id", paymentId).maybeSingle();
  const found = await lookup();
  if (found.error) throw found.error;
  let pp = found.data;
  if (!pp) {
    const insert = await db.from("plan_payments").insert({
      store_id: storeId, plan: terms.plan, amount_cents: terms.amount, status: "pending", mp_payment_id: paymentId,
    }).select("id, status, plan, amount_cents").single();
    if (insert.error && insert.error.code !== "23505") throw insert.error;
    pp = insert.data || (await lookup()).data;
  }
  if (!pp || pp.plan !== terms.plan || pp.amount_cents !== terms.amount) throw new Error("Lançamento de assinatura inconsistente.");
  if (pp.status !== "approved") await applyPlan(db, storeId, pp.id, terms.plan, paymentId, terms.amount, terms.per);
}

// Webhook e consulta do painel passam pela mesma verificação, sem confiar no corpo do aviso.
export async function syncPix(db: any, id: string, store?: number, rowId?: number) {
  if (!/^\d+$/.test(id)) return;
  const p = await mpFetch(`/v1/payments/${id}`, process.env.MP_PLATFORM_ACCESS_TOKEN!);
  const ref = /^plan:(\d+):(essencial|profissional):(\d+):(mensal|anual)$/.exec(String(p.external_reference || ""));
  if (!ref || String(p.id) !== id || p.currency_id !== "BRL" || p.payment_method_id !== "pix") return;
  const sid = Number(ref[1]), plan = ref[2], ppid = Number(ref[3]), per = ref[4];
  if ((store !== undefined && sid !== store) || (rowId !== undefined && ppid !== rowId)) return;
  const { data: pp, error } = await db.from("plan_payments").select("status, store_id, plan, amount_cents, mp_payment_id")
    .eq("id", ppid).maybeSingle();
  if (error) throw error;
  if (!pp || pp.store_id !== sid || pp.plan !== plan || pp.amount_cents !== Math.round(Number(p.transaction_amount) * 100) ||
      (pp.mp_payment_id && pp.mp_payment_id !== id)) return;
  if (pp.status === "approved") return "approved";
  if (p.status === "approved") {
    await applyPlan(db, sid, ppid, plan, id, pp.amount_cents, per);
  } else if (p.status !== pp.status) {
    const { error } = await db.from("plan_payments").update({ status: p.status, mp_payment_id: id })
      .eq("id", ppid).neq("status", "approved");
    if (error) throw error;
  }
  return p.status;
}

// A RPC soma a nova vigência ao saldo. Não permita que duas abas emitam cobranças
// de categorias diferentes antes da primeira aprovação. A reserva Pix entra na
// tabela antes da checagem. A reserva de cartão usa o controle de versão da loja.
export async function checkPendingPix(db: any, storeId: number, pixId?: number) {
  const cutoff = new Date(Date.now() - 25 * 3600e3).toISOString();
  const { data, error } = await db.from("plan_payments").select("id, mp_payment_id, created_at, plan, amount_cents")
    .eq("store_id", storeId).in("status", ["pending", "in_process"]).gte("created_at", cutoff);
  if (error) throw error;
  for (const row of data || []) {
    if (row.id === pixId || String(row.mp_payment_id).startsWith("ap")) continue;
    if (!row.mp_payment_id) {
      if (Date.now() - Date.parse(row.created_at) < 120000) throw new HttpError(409, "Já existe uma solicitação em andamento. Tente de novo em instantes.");
      continue;
    }
    if (!/^\d+$/.test(row.mp_payment_id)) continue;
    const p = await mpFetch(`/v1/payments/${row.mp_payment_id}`, process.env.MP_PLATFORM_ACCESS_TOKEN!);
    if (p.status === "approved") {
      await syncPix(db, String(row.mp_payment_id), storeId, row.id);
      throw new HttpError(409, "Já recebemos um pagamento. Atualize o painel para ver o plano.");
    }
    if (p.status === "pending" && Date.parse(p.date_of_expiration) < Date.now()) continue;
    if (p.status === "pending" || p.status === "in_process") return { row, payment: p };
  }
  return null;
}
