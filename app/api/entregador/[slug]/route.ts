/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { errorResponse, HttpError } from "@/lib/auth";
import { planoPago, tokenOk } from "@/lib/entregador";

export const dynamic = "force-dynamic";

async function loja(slug: string, k: string | null) {
  const db = adminDb();
  const { data: row } = await db.from("stores").select("*").eq("slug", slug).maybeSingle();
  if (!row || !tokenOk(row, k)) throw new HttpError(404, "Link do entregador inválido. Peça um link novo para a loja.");
  if (!planoPago(row)) throw new HttpError(403, "O app do entregador está pausado. A loja precisa ativar o plano Essencial.");
  return { db, row };
}

const docOf = (o: any) => ({
  id: o.id, code: o.doc?.numDia && o.doc?.dn ? String(o.doc.dn).padStart(4, "0") : o.code, mapa: o.doc?.entrega?.mapa || null, troco: o.change_for_cents || null, status: o.status, nome: o.customer_name, fone: o.customer_phone, endereco: o.doc?.entrega?.end ? [o.doc.entrega.end, o.doc.entrega.bairro].filter(Boolean).join(" · ") : o.address, ref: o.doc?.entrega?.ref || "", obs: o.notes,
  itens: (o.items || []).map((i: any) => ({ n: i.name, q: i.quantity })), total: o.total_cents, taxa: o.delivery_fee_cents,
  pago: o.pay_status === "pago", forma: o.pay_method, criado: o.created_at, atualizado: o.updated_at,
});

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const { db, row } = await loja(slug, new URL(req.url).searchParams.get("k"));
    const since = new Date(Date.now() - 36 * 3600e3).toISOString();
    const { data } = await db.from("orders").select("*").eq("store_id", row.id).eq("fulfillment", "entrega")
      .in("status", ["novo", "preparando", "saiu", "concluido"]).gte("created_at", since).order("created_at", { ascending: true }).limit(200);
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const list = (data ?? []).filter((o: any) => o.status !== "concluido" || new Date(o.updated_at || o.created_at) >= hoje).filter((o: any) => o.pay_status !== "expirado" && o.pay_status !== "aguardando");
    return NextResponse.json({ orders: list.map(docOf) });
  } catch (e) { return errorResponse(e); }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const b = await req.json();
    const { db, row } = await loja(slug, String(b.k ?? ""));
    const st = String(b.status);
    if (!["saiu", "concluido"].includes(st)) throw new HttpError(400, "Ação inválida.");
    const { data: o } = await db.from("orders").select("id, status, pay_status, pay_method, cash_session_id").eq("id", Number(b.id)).eq("store_id", row.id).eq("fulfillment", "entrega").maybeSingle();
    if (!o) throw new HttpError(404, "Pedido não encontrado.");
    if (o.status === "cancelado") throw new HttpError(400, "Esse pedido foi cancelado pela loja.");
    const patch: any = { status: st, updated_at: new Date().toISOString() };
    if (st === "concluido" && b.recebido && o.pay_status !== "pago") {
      patch.pay_status = "pago"; patch.paid_at = new Date().toISOString();
      const { data: c } = await db.from("cash_sessions").select("id").eq("store_id", row.id).is("closed_at", null).maybeSingle();
      if (c && !o.cash_session_id) patch.cash_session_id = c.id;
    }
    await db.from("orders").update(patch).eq("id", o.id);
    return NextResponse.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
