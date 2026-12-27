import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { mpFetch, sellerToken } from "@/lib/mp";
import { syncPix } from "@/lib/planBilling";
import { sincronizar } from "@/lib/assinatura";
import { markPaidDoc, statusColumns } from "@/lib/app/orders";

// Avisos do Mercado Pago. ?s=<loja> para pedidos; ?k=plan para assinatura (conta da plataforma).
export async function POST(req: Request) {
  const u = new URL(req.url);
  const body = await req.json().catch(() => ({}));
  const id = String(body?.data?.id ?? u.searchParams.get("data.id") ?? u.searchParams.get("id") ?? "");
  const type = body?.type ?? u.searchParams.get("type") ?? u.searchParams.get("topic");
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(id)) return NextResponse.json({ ok: true });
  const db = adminDb();
  // assinatura no cartão (preapproval): descobre a loja e sincroniza as cobranças
  if (id && type && /preapproval|authorized_payment/.test(String(type))) {
    try {
      const T = process.env.MP_PLATFORM_ACCESS_TOKEN!;
      const preId = /authorized_payment/.test(String(type)) ? String((await mpFetch(`/authorized_payments/${id}`, T)).preapproval_id ?? "") : id;
      const pre = preId ? await mpFetch(`/preapproval/${preId}`, T) : null;
      const [kind, sid] = String(pre?.external_reference ?? "").split(":");
      if (kind === "sub" && Number(sid)) await sincronizar(db, Number(sid));
    } catch (e) { console.error("webhook sub", e); return NextResponse.json({ ok: false }, { status: 500 }); }
    return NextResponse.json({ ok: true });
  }
  if (!id || (type && type !== "payment")) return NextResponse.json({ ok: true });
  try {
    if (u.searchParams.get("k") === "plan") {
      await syncPix(db, id);
      return NextResponse.json({ ok: true });
    }
    const storeId = Number(u.searchParams.get("s"));
    if (!Number.isSafeInteger(storeId) || storeId <= 0) return NextResponse.json({ ok: true });
    const { data: store, error: storeError } = await db.from("stores").select("*").eq("id", storeId).maybeSingle();
    if (storeError) throw storeError;
    if (!store) return NextResponse.json({ ok: true });
    const p = await mpFetch(`/v1/payments/${id}`, await sellerToken(db, store));
    const [kind, orderId] = String(p.external_reference ?? "").split(":");
    const numericOrderId = Number(orderId);
    if (kind !== "order" || !Number.isSafeInteger(numericOrderId) || numericOrderId <= 0) return NextResponse.json({ ok: true });
    const { data: o, error: orderError } = await db.from("orders").select("id, pay_status, status, items, doc, total_cents, mp_payment_id").eq("store_id", store.id).eq("id", numericOrderId).maybeSingle();
    if (orderError) throw orderError;
    if (!o || p.currency_id !== "BRL" || (store.mp_user_id && String(p.collector_id) !== String(store.mp_user_id)) ||
      o.total_cents !== Math.round(Number(p.transaction_amount) * 100) || (o.mp_payment_id && o.mp_payment_id !== String(p.id))) return NextResponse.json({ ok: true });
    if (p.status === "approved" && o.pay_status !== "pago") {
      if (o.doc) {
        const doc = markPaidDoc(o.doc, "Pagamento confirmado pelo Mercado Pago");
        const { error } = await db.from("orders").update({ doc, ...statusColumns(doc), paid_at: new Date().toISOString(), paid_late: o.pay_status === "expirado", mp_payment_id: String(p.id), updated_at: new Date().toISOString() }).eq("id", o.id).neq("pay_status", "pago");
        if (error) throw error;
      } else {
        const { error } = await db.from("orders").update({ pay_status: "pago", paid_at: new Date().toISOString(), paid_late: o.pay_status === "expirado", mp_payment_id: String(p.id), status: o.status }).eq("id", o.id).neq("pay_status", "pago");
        if (error) throw error;
      }
    } else if (["rejected", "cancelled"].includes(p.status) && o.pay_status === "aguardando") {
      const { error } = await db.from("orders").update({ mp_payment_id: String(p.id) }).eq("id", o.id).eq("pay_status", "aguardando");
      if (error) throw error;
    }
    return NextResponse.json({ ok: true });
  } catch (e) { console.error("webhook", e); return NextResponse.json({ ok: false }, { status: 500 }); }
}
export const GET = POST;
