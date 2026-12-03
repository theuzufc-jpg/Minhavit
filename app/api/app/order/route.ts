/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { closeOrder, docOf, statusColumns } from "@/lib/app/orders";

// O lojista muda etapa, cancela, confirma Pix, adiciona rastreio etc.
export async function PATCH(req: Request) {
  try {
    const { store, db } = await requireStore();
    const { id, doc } = await req.json();
    const dbId = Number(String(id).replace(/^o/, ""));
    const { data: row } = await db.from("orders").select("*").eq("id", dbId).eq("store_id", store.id).maybeSingle();
    if (!row || !row.doc) throw new HttpError(404, "Pedido não encontrado.");
    const cur = row.doc;
    const keep = ["itens", "subtotal", "frete", "total", "desconto", "cupom", "cliente", "codigo", "criado", "storeId", "num", "comp", "custoItens", "custoCompleto", "observacao", "nascimento"];
    const next: any = { ...cur, ...doc };
    for (const k of keep) next[k] = cur[k];
    // o que o app do entregador decide não volta atrás por uma tela antiga do painel
    for (const k of ["drvPos", "ausente", "entregueEm", "saiuEm"]) { if (cur[k] !== undefined) next[k] = cur[k]; else delete next[k]; }
    if (!("drvSet" in (doc || {}))) { if (cur.drv !== undefined) { next.drv = cur.drv; next.drvEt = cur.drvEt; } else { delete next.drv; delete next.drvEt; } }
    delete next.drvSet;
    if (!next.cancelado && (cur.etapa ?? 0) > (next.etapa ?? 0)) next.etapa = cur.etapa;
    next.pag = { ...cur.pag, status: doc?.pag?.status ?? cur.pag?.status };
    if (cur.cancelado && row.pay_status === "expirado" && next.pag.status === "pago") {
      next.cancelado = true; next.naoPago = cur.naoPago; next.tarde = true; next.etapa = cur.etapa;
    }
    delete next.token; delete next.dbId; delete next.pixCopy; delete next.checkoutUrl; next.id = cur.id;
    const cols = statusColumns(next);
    const patch: any = { doc: next, ...cols, updated_at: new Date().toISOString() };
    if (cols.pay_status === "pago" && row.pay_status !== "pago") patch.paid_at = new Date().toISOString();
    if (cols.status === "cancelado" && row.status !== "cancelado") {
      const closed = await closeOrder(db, store.id, row, next);
      if (!closed) throw new HttpError(409, "Pedido já encerrado. Atualize o painel.");
      return NextResponse.json({ order: docOf({ ...row, ...patch }) });
    }
    const { data: updated } = await db.from("orders").update(patch).eq("id", row.id)
      .eq("updated_at", row.updated_at).select("id").maybeSingle();
    if (!updated) throw new HttpError(409, "Este pedido mudou em outra tela. Atualize o painel.");
    return NextResponse.json({ order: docOf({ ...row, ...patch }) });
  } catch (e) { return errorResponse(e); }
}
