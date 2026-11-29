import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";

export async function GET() {
  try {
    const { store, db } = await requireStore();
    // Pix na chave vencido vira "expirado" e devolve o estoque
    const { data: overdue } = await db.from("orders").update({ pay_status: "expirado" }).eq("store_id", store.id)
      .eq("pay_status", "aguardando").lt("pix_expires_at", new Date().toISOString()).select("id, items");
    for (const o of overdue ?? []) await restock(db, store.id, o.items);
    const since = new Date(Date.now() - 60 * 86400000).toISOString();
    const { data } = await db.from("orders").select("*").eq("store_id", store.id).gte("created_at", since).order("created_at", { ascending: false }).limit(300);
    const orders = await Promise.all((data ?? []).map(async (o) => {
      let proofViewUrl: string | null = null;
      if (o.proof_url) { const r = await db.storage.from("comprovantes").createSignedUrl(o.proof_url, 3600); proofViewUrl = r.data?.signedUrl ?? null; }
      return { ...o, proofViewUrl };
    }));
    return NextResponse.json({ orders });
  } catch (e) { return errorResponse(e); }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function restock(db: any, storeId: number, items: { productId: number; quantity: number }[]) {
  for (const it of items ?? []) {
    const { data: p } = await db.from("products").select("id, stock").eq("id", it.productId).eq("store_id", storeId).maybeSingle();
    if (p && p.stock !== null) await db.from("products").update({ stock: p.stock + it.quantity }).eq("id", p.id);
  }
}

export async function PATCH(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json();
    const { data: o } = await db.from("orders").select("*").eq("id", Number(b.id)).eq("store_id", store.id).maybeSingle();
    if (!o) throw new HttpError(404, "Pedido não encontrado");
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (b.markPaid && o.pay_status !== "pago") {
      patch.pay_status = "pago"; patch.paid_at = new Date().toISOString(); patch.paid_late = o.pay_status === "expirado";
      if (o.status === "cancelado") patch.status = "novo";
      if (!o.cash_session_id) { const { data: c } = await db.from("cash_sessions").select("id").eq("store_id", store.id).is("closed_at", null).maybeSingle(); if (c) patch.cash_session_id = c.id; }
    }
    if (b.status && ["novo", "preparando", "saiu", "concluido", "cancelado"].includes(b.status)) {
      patch.status = b.status;
      if (b.status === "cancelado" && o.status !== "cancelado" && o.pay_status !== "expirado") await restock(db, store.id, o.items);
    }
    await db.from("orders").update(patch).eq("id", o.id);
    return NextResponse.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}

// Lançar pedido pelo painel (balcão, telefone, WhatsApp)
export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json();
    const raw = (Array.isArray(b.items) ? b.items : []) as { productId?: number; name?: string; priceCents?: number; quantity: number }[];
    if (!raw.length || raw.length > 60) throw new HttpError(400, "Adicione pelo menos um item.");
    const ids = raw.map((i) => Number(i.productId)).filter(Boolean);
    const { data: prods } = ids.length ? await db.from("products").select("*").eq("store_id", store.id).in("id", ids) : { data: [] };
    const byId = new Map((prods ?? []).map((p) => [p.id as number, p]));
    const items = [];
    for (const it of raw) {
      const q = Math.max(1, Math.min(999, Math.floor(Number(it.quantity) || 1)));
      const p = it.productId ? byId.get(Number(it.productId)) : null;
      if (p) {
        const unit = p.promo_price_cents && p.promo_price_cents < p.price_cents ? p.promo_price_cents : p.price_cents;
        items.push({ productId: p.id, name: p.name, priceCents: unit, quantity: q });
      } else {
        const name = String(it.name ?? "").trim().slice(0, 80); const price = Math.round(Number(it.priceCents));
        if (!name || !(price > 0)) throw new HttpError(400, "Confira os itens avulsos (nome e preço).");
        items.push({ productId: 0, name, priceCents: price, quantity: q });
      }
    }
    const pay = ["dinheiro", "pix_chave", "cartao_entrega"].includes(b.payMethod) ? b.payMethod : "dinheiro";
    const ff = ["entrega", "retirada", "mesa"].includes(b.fulfillment) ? b.fulfillment : "retirada";
    const subtotal = items.reduce((s, i) => s + i.priceCents * i.quantity, 0);
    const fee = ff === "entrega" ? Math.max(0, Math.round(Number(b.deliveryFeeCents ?? store.delivery_fee_cents) || 0)) : 0;
    const discount = Math.max(0, Math.min(subtotal, Math.round(Number(b.discountCents) || 0)));
    const total = subtotal + fee - discount;
    const paid = !!b.paid;
    const { data: cash } = await db.from("cash_sessions").select("id").eq("store_id", store.id).is("closed_at", null).maybeSingle();
    let order = null;
    for (let attempt = 0; attempt < 5 && !order; attempt++) {
      const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("store_id", store.id);
      const { data, error } = await db.from("orders").insert({
        store_id: store.id, code: String(1001 + (count ?? 0) + attempt), public_token: randomBytes(18).toString("base64url"),
        customer_name: String(b.customerName ?? "").trim().slice(0, 80) || "Cliente balcão", customer_phone: String(b.customerPhone ?? "").replace(/\D/g, "").slice(0, 13),
        fulfillment: ff, address: ff === "entrega" ? String(b.address ?? "").slice(0, 300) : null, table_label: ff === "mesa" ? String(b.table ?? "").slice(0, 20) : null,
        notes: String(b.notes ?? "").slice(0, 300) || null, items, subtotal_cents: subtotal, delivery_fee_cents: fee, discount_cents: discount, total_cents: total,
        pay_method: pay, pay_status: paid ? "pago" : "na_entrega", paid_at: paid ? new Date().toISOString() : null,
        status: b.done ? "concluido" : "novo", source: String(b.source ?? "balcao").slice(0, 20), cash_session_id: cash?.id ?? null,
      }).select("*").single();
      if (data) order = data; else if (error && error.code !== "23505") throw error;
    }
    if (!order) throw new HttpError(500, "Não deu para salvar. Tente de novo.");
    for (const it of items) {
      const p = byId.get(it.productId);
      if (p && p.stock !== null) await db.from("products").update({ stock: Math.max(0, p.stock - it.quantity) }).eq("id", p.id);
    }
    return NextResponse.json({ order });
  } catch (e) { return errorResponse(e); }
}
