import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { mpFetch, sellerToken } from "@/lib/mp";
import { sincronizar } from "@/lib/assinatura";
import { markPaidDoc, statusColumns } from "@/lib/app/orders";

// Avisos do Mercado Pago. ?s=<loja> para pedidos; ?k=plan para assinatura (conta da plataforma).
export async function POST(req: Request) {
  const u = new URL(req.url);
  const body = await req.json().catch(() => ({}));
  const id = String(body?.data?.id ?? u.searchParams.get("data.id") ?? u.searchParams.get("id") ?? "");
  const type = body?.type ?? u.searchParams.get("type") ?? u.searchParams.get("topic");
  const db = adminDb();
  // assinatura no cartão (preapproval): descobre a loja e sincroniza as cobranças
  if (id && type && /preapproval|authorized_payment/.test(String(type))) {
    try {
      const T = process.env.MP_PLATFORM_ACCESS_TOKEN!;
      const preId = /authorized_payment/.test(String(type)) ? String((await mpFetch(`/authorized_payments/${id}`, T)).preapproval_id ?? "") : id;
      const pre = preId ? await mpFetch(`/preapproval/${preId}`, T) : null;
      const [kind, sid] = String(pre?.external_reference ?? "").split(":");
      if (kind === "sub" && Number(sid)) await sincronizar(db, Number(sid));
    } catch (e) { console.error("webhook sub", e); }
    return NextResponse.json({ ok: true });
  }
  if (!id || (type && type !== "payment")) return NextResponse.json({ ok: true });
  try {
    if (u.searchParams.get("k") === "plan") {
      const p = await mpFetch(`/v1/payments/${id}`, process.env.MP_PLATFORM_ACCESS_TOKEN!);
      const [kind, sid, plan, ppid, per] = String(p.external_reference ?? "").split(":");
      if (kind !== "plan") return NextResponse.json({ ok: true });
      const { data: pp } = await db.from("plan_payments").select("status").eq("id", Number(ppid)).maybeSingle();
      if (!pp || pp.status === "approved") return NextResponse.json({ ok: true });
      await db.from("plan_payments").update({ status: p.status, mp_payment_id: String(p.id) }).eq("id", Number(ppid));
      if (p.status === "approved") {
        const { data: s } = await db.from("stores").select("plan_paid_until").eq("id", Number(sid)).single();
        const base = Math.max(Date.now(), s?.plan_paid_until ? new Date(s.plan_paid_until).getTime() : 0);
        await db.from("stores").update({ plan, plan_status: "ativo", plan_paid_until: new Date(base + (per === "anual" ? 365 : 30) * 86400000).toISOString() }).eq("id", Number(sid));
      }
      return NextResponse.json({ ok: true });
    }
    const { data: store } = await db.from("stores").select("*").eq("id", Number(u.searchParams.get("s"))).maybeSingle();
    if (!store) return NextResponse.json({ ok: true });
    const p = await mpFetch(`/v1/payments/${id}`, await sellerToken(db, store));
    const { data: o } = await db.from("orders").select("id, pay_status, status, items, doc").eq("store_id", store.id).eq("id", Number(String(p.external_reference ?? "").split(":")[1])).maybeSingle();
    if (!o) return NextResponse.json({ ok: true });
    if (p.status === "approved" && o.pay_status !== "pago") {
      if (o.doc) {
        const doc = markPaidDoc(o.doc, "Pagamento confirmado pelo Mercado Pago");
        await db.from("orders").update({ doc, ...statusColumns(doc), paid_at: new Date().toISOString(), paid_late: o.pay_status === "expirado", mp_payment_id: String(p.id), updated_at: new Date().toISOString() }).eq("id", o.id);
      } else
      await db.from("orders").update({ pay_status: "pago", paid_at: new Date().toISOString(), paid_late: o.pay_status === "expirado", mp_payment_id: String(p.id), status: o.status === "cancelado" ? "novo" : o.status }).eq("id", o.id);
    } else if (["rejected", "cancelled"].includes(p.status) && o.pay_status === "aguardando") {
      await db.from("orders").update({ mp_payment_id: String(p.id) }).eq("id", o.id);
    }
    return NextResponse.json({ ok: true });
  } catch (e) { console.error("webhook", e); return NextResponse.json({ ok: false }, { status: 500 }); }
}
export const GET = POST;
