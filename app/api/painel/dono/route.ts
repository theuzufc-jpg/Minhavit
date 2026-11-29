import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { requireUser, errorResponse, HttpError } from "@/lib/auth";

// Painel do dono do MINHAVIT: lojas, assinaturas e taxas ganhas.
export async function GET() {
  try {
    const user = await requireUser();
    const db = adminDb();
    const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (prof?.role !== "admin") throw new HttpError(403, "Só o dono do MINHAVIT pode ver esta tela.");
    const month = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Bahia" }).slice(0, 7);
    const [{ data: stores }, { data: orders }, { data: plans }] = await Promise.all([
      db.from("stores").select("id, slug, name, city, segment, plan, plan_status, plan_paid_until, is_open, receive_mode, created_at").order("created_at", { ascending: false }),
      db.from("orders").select("store_id, total_cents, platform_fee_cents, pay_status, status, created_at").gte("created_at", `${month}-01T00:00:00-03:00`),
      db.from("plan_payments").select("amount_cents, status, created_at").gte("created_at", `${month}-01T00:00:00-03:00`),
    ]);
    const per: Record<number, { n: number; v: number; fee: number }> = {};
    let fees = 0, gmv = 0;
    for (const o of orders ?? []) {
      if (o.status === "cancelado") continue;
      const p = (per[o.store_id] ??= { n: 0, v: 0, fee: 0 }); p.n++;
      if (o.pay_status === "pago") { p.v += o.total_cents; gmv += o.total_cents; p.fee += o.platform_fee_cents ?? 0; fees += o.platform_fee_cents ?? 0; }
    }
    const subs = (plans ?? []).filter((p) => p.status === "pago" || p.status === "approved").reduce((a, p) => a + p.amount_cents, 0);
    const now = Date.now();
    const list = (stores ?? []).map((s) => ({ ...s, month: per[s.id] ?? { n: 0, v: 0, fee: 0 }, late: s.plan !== "gratis" && (!s.plan_paid_until || new Date(s.plan_paid_until).getTime() < now) }));
    return NextResponse.json({ stores: list, totals: { stores: list.length, paying: list.filter((s) => s.plan !== "gratis" && !s.late).length, late: list.filter((s) => s.late).length, fees, subs, gmv } });
  } catch (e) { return errorResponse(e); }
}
