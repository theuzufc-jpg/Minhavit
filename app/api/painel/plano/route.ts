import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mpFetch, platformConfigured, PLAN_PRICES, PLAN_PRICES_YEAR, appUrl } from "@/lib/mp";

// Pagar a mensalidade (30 dias) por Pix, recebido na conta Mercado Pago da plataforma.
export async function POST(req: Request) {
  try {
    const { store, user, db } = await requireStore();
    if (!platformConfigured()) throw new HttpError(400, "O pagamento da assinatura pelo app ainda não está ativo.");
    const b = await req.json();
    const plan = String(b.plan).toLowerCase().replace("grátis", "gratis"); const per = b.anual ? "anual" : "mensal";
    const amount = (per === "anual" ? PLAN_PRICES_YEAR : PLAN_PRICES)[plan];
    if (!amount) throw new HttpError(400, "Plano inválido.");
    const { data: pp, error } = await db.from("plan_payments").insert({ store_id: store.id, plan, amount_cents: amount, status: "pending" }).select("id").single();
    if (error) throw error;
    const p = await mpFetch("/v1/payments", process.env.MP_PLATFORM_ACCESS_TOKEN!, { idem: `plan-${pp.id}`, body: {
      transaction_amount: amount / 100, payment_method_id: "pix", description: `MINHAVIT plano ${plan} (${per === "anual" ? "1 ano" : "30 dias"}) · ${store.name}`,
      payer: { email: user.email ?? `loja${store.id}@minhavit.app` }, external_reference: `plan:${store.id}:${plan}:${pp.id}:${per}`,
      notification_url: `${appUrl()}/api/mp/webhook?k=plan`,
    } });
    await db.from("plan_payments").update({ mp_payment_id: String(p.id) }).eq("id", pp.id);
    const td = p.point_of_interaction?.transaction_data ?? {};
    return NextResponse.json({ id: pp.id, qr: td.qr_code_base64 ?? null, copy: td.qr_code ?? null, amount });
  } catch (e) { return errorResponse(e); }
}

export async function GET(req: Request) {
  try {
    const { store, db } = await requireStore();
    const id = Number(new URL(req.url).searchParams.get("id"));
    const { data } = await db.from("plan_payments").select("status").eq("id", id).eq("store_id", store.id).maybeSingle();
    return NextResponse.json({ status: data?.status ?? "pending" });
  } catch (e) { return errorResponse(e); }
}
