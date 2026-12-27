import { recursosEssencial } from "@/lib/app/plano";
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { store, db } = await requireStore();
    if (!recursosEssencial(store)) throw new HttpError(403, "Reative sua loja para acessar este recurso.");
    const u = new URL(req.url);
    const from = u.searchParams.get("from") ?? new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const to = u.searchParams.get("to") ?? new Date().toISOString().slice(0, 10);
    const { data } = await db.from("orders").select("id, code, customer_name, customer_phone, fulfillment, items, subtotal_cents, delivery_fee_cents, discount_cents, total_cents, pay_method, pay_status, status, source, platform_fee_cents, paid_at, created_at")
      .eq("store_id", store.id).gte("created_at", `${from}T00:00:00-03:00`).lte("created_at", `${to}T23:59:59-03:00`).order("created_at").limit(5000);
    return NextResponse.json({ orders: data ?? [], from, to, storeName: store.name });
  } catch (e) { return errorResponse(e); }
}
