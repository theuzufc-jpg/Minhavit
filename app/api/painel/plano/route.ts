import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mpFetch, platformConfigured, appUrl } from "@/lib/mp";
import { checkPendingPix, planQuote, syncPix } from "@/lib/planBilling";
import { tierName } from "@/lib/app/plano";

// Compra avulsa por Pix, na conta Mercado Pago da plataforma.
export async function POST(req: Request) {
  try {
    const { store, user, db } = await requireStore();
    if (!platformConfigured()) throw new HttpError(400, "O pagamento da assinatura pelo app ainda não está ativo.");
    const b = await req.json();
    const { plan, tier, per, amount } = planQuote(store, b);
    const { data: pp, error } = await db.from("plan_payments").insert({ store_id: store.id, plan, amount_cents: amount, status: "pending" }).select("id").single();
    if (error) throw error;
    try {
      const pending = await checkPendingPix(db, store.id, pp.id);
      const { data: current, error: readError } = await db.from("stores").select("plan, plan_paid_until, config").eq("id", store.id).single();
      if (readError) throw readError;
      planQuote(current, b);
      if (current.config?.sub?.openingUntil > Date.now()) throw new HttpError(409, "Já existe uma solicitação em andamento.");
      if (pending) {
        const { row, payment } = pending;
        if (row.plan !== plan || row.amount_cents !== amount || payment.status !== "pending") {
          throw new HttpError(409, "Aguarde a confirmação ou o vencimento do Pix anterior antes de mudar de plano ou período.");
        }
        await db.from("plan_payments").update({ status: "cancelled" }).eq("id", pp.id);
        const td = payment.point_of_interaction?.transaction_data ?? {};
        return NextResponse.json({ id: row.id, qr: td.qr_code_base64 ?? null, copy: td.qr_code ?? null, amount });
      }
    } catch (e) {
      await db.from("plan_payments").update({ status: "cancelled" }).eq("id", pp.id);
      throw e;
    }
    const p = await mpFetch("/v1/payments", process.env.MP_PLATFORM_ACCESS_TOKEN!, { idem: `plan-${pp.id}`, body: {
      date_of_expiration: new Date(Date.now() + 35 * 60000).toISOString(),
      transaction_amount: amount / 100, payment_method_id: "pix", description: `Mypeddi plano ${tierName(tier)} (${per === "anual" ? "1 ano" : "30 dias"}) · ${store.name}`,
      payer: { email: user.email ?? `loja${store.id}@minhavit.app` }, external_reference: `plan:${store.id}:${plan}:${pp.id}:${per}`,
      notification_url: `${appUrl()}/api/mp/webhook?k=plan`,
    } });
    const { error: saveError } = await db.from("plan_payments").update({ mp_payment_id: String(p.id) }).eq("id", pp.id);
    if (saveError) throw saveError;
    const td = p.point_of_interaction?.transaction_data ?? {};
    return NextResponse.json({ id: pp.id, qr: td.qr_code_base64 ?? null, copy: td.qr_code ?? null, amount });
  } catch (e) { return errorResponse(e); }
}

export async function GET(req: Request) {
  try {
    const { store, db } = await requireStore();
    const id = Number(new URL(req.url).searchParams.get("id"));
    const { data, error } = await db.from("plan_payments").select("status, mp_payment_id").eq("id", id).eq("store_id", store.id).maybeSingle();
    if (error) throw error;
    // Se o aviso do provedor atrasar, confirme apenas o Pix vinculado à loja da sessão.
    if (data?.status === "pending" && /^\d+$/.test(String(data.mp_payment_id))) {
      const status = await syncPix(db, String(data.mp_payment_id), store.id, id);
      if (status) return NextResponse.json({ status });
    }
    return NextResponse.json({ status: data?.status ?? "pending" });
  } catch (e) { return errorResponse(e); }
}
