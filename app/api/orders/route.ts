import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { pixBrCode } from "@/lib/pixBrCode";
import type { OrderItem } from "@/lib/types";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const db = adminDb();
    const { data: store } = await db.from("stores").select("*").eq("id", Number(b.storeId)).maybeSingle();
    if (!store) return fail("Loja não encontrada", 404);
    if (!store.is_open) return fail("A loja está fechada agora.");
    const name = String(b.customerName ?? "").trim().slice(0, 80);
    const phone = String(b.customerPhone ?? "").replace(/\D/g, "").slice(0, 13);
    if (name.length < 2 || phone.length < 10) return fail("Confira seu nome e WhatsApp.");
    const ff = String(b.fulfillment);
    if (!["entrega", "retirada", "envio"].includes(ff)) return fail("Forma de receber inválida.");
    if (ff === "entrega" && !store.allow_delivery) return fail("Esta loja não faz entrega.");
    if (ff === "retirada" && !store.allow_pickup) return fail("Esta loja não tem retirada.");
    if (ff === "envio" && !store.allow_shipping) return fail("Esta loja não faz envio.");
    const address = String(b.address ?? "").trim().slice(0, 300);
    if ((ff === "entrega" || ff === "envio") && address.length < 5) return fail("Digite o endereço.");

    const pay = String(b.payMethod);
    const allowed: Record<string, boolean> = {
      pix_chave: store.receive_mode === "pix_key" && !!store.pix_key,
      dinheiro: store.accept_cash && ff !== "envio", cartao_entrega: store.accept_card_on_delivery && ff !== "envio",
      mp_pix: false, mp_cartao: false, // Mercado Pago: entra na próxima etapa da migração
    };
    if (!allowed[pay]) return fail("Essa forma de pagamento não está disponível nesta loja.");

    const raw = (Array.isArray(b.items) ? b.items : []) as { productId: number; quantity: number }[];
    if (!raw.length || raw.length > 60) return fail("Sacola vazia.");
    const ids = [...new Set(raw.map((i) => Number(i.productId)))];
    const { data: prods } = await db.from("products").select("*").eq("store_id", store.id).eq("is_active", true).in("id", ids);
    const byId = new Map((prods ?? []).map((p) => [p.id as number, p]));
    const items: OrderItem[] = [];
    for (const it of raw) {
      const p = byId.get(Number(it.productId));
      const q = Math.max(1, Math.min(99, Math.floor(Number(it.quantity) || 1)));
      if (!p) return fail("Um produto da sacola não está mais disponível. Atualize a página.");
      if (p.stock !== null && p.stock < q) return fail(p.stock <= 0 ? `${p.name} esgotou.` : `Só restam ${p.stock} de ${p.name}.`);
      const unit = p.promo_price_cents && p.promo_price_cents < p.price_cents ? p.promo_price_cents : p.price_cents;
      items.push({ productId: p.id, name: p.name, priceCents: unit, quantity: q });
    }
    const subtotal = items.reduce((s, i) => s + i.priceCents * i.quantity, 0);
    if (subtotal < store.min_order_cents) return fail("O pedido não atingiu o valor mínimo da loja.");
    const fee = ff === "entrega" ? store.delivery_fee_cents : 0;
    const total = subtotal + fee;
    const isOnline = pay === "pix_chave";
    const publicToken = randomBytes(18).toString("base64url");

    let order: { id: number; code: string } | null = null;
    for (let attempt = 0; attempt < 5 && !order; attempt++) {
      const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("store_id", store.id);
      const code = String(1001 + (count ?? 0) + attempt);
      const { data, error } = await db.from("orders").insert({
        store_id: store.id, code, public_token: publicToken, customer_name: name, customer_phone: phone,
        fulfillment: ff, address: ff === "retirada" ? null : address, notes: String(b.notes ?? "").slice(0, 300) || null,
        items, subtotal_cents: subtotal, delivery_fee_cents: fee, total_cents: total,
        pay_method: pay, pay_status: isOnline ? "aguardando" : "na_entrega",
        pix_expires_at: isOnline ? new Date(Date.now() + 30 * 60 * 1000).toISOString() : null,
      }).select("id, code").single();
      if (data) order = data;
      else if (error && error.code !== "23505") throw error;
    }
    if (!order) return fail("Não foi possível registrar o pedido. Tente de novo.");

    for (const it of items) {
      const p = byId.get(it.productId);
      if (p && p.stock !== null) await db.from("products").update({ stock: p.stock - it.quantity }).eq("id", p.id);
    }
    if (pay === "pix_chave") {
      const copy = pixBrCode({ key: store.pix_key, name: store.pix_name || store.name, city: store.pix_city || store.city || "BRASIL", amountCents: total, txid: `MV${order.code}${store.id}` });
      await db.from("orders").update({ pix_copy_paste: copy }).eq("id", order.id);
    }
    return NextResponse.json({ publicToken, checkoutUrl: null });
  } catch (e) {
    console.error(e);
    return fail(e instanceof Error ? e.message : "Erro ao criar pedido", 500);
  }
}
