/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { docOf, restockCfg, statusColumns } from "@/lib/app/orders";

// O lojista muda etapa, cancela, confirma Pix, adiciona rastreio etc.
export async function PATCH(req: Request) {
  try {
    const { store, db } = await requireStore();
    const { id, doc } = await req.json();
    const dbId = Number(String(id).replace(/^o/, ""));
    const { data: row } = await db.from("orders").select("*").eq("id", dbId).eq("store_id", store.id).maybeSingle();
    if (!row || !row.doc) throw new HttpError(404, "Pedido não encontrado.");
    const cur = row.doc;
    const keep = ["itens", "subtotal", "frete", "total", "desconto", "cupom", "cliente", "codigo", "criado", "storeId", "num", "comp"];
    const next: any = { ...cur, ...doc };
    for (const k of keep) next[k] = cur[k];
    next.pag = { ...cur.pag, status: doc?.pag?.status ?? cur.pag?.status };
    delete next.token; delete next.dbId; delete next.pixCopy; delete next.checkoutUrl; next.id = cur.id;
    const cols = statusColumns(next);
    const patch: any = { doc: next, ...cols, updated_at: new Date().toISOString() };
    if (cols.pay_status === "pago" && row.pay_status !== "pago") patch.paid_at = new Date().toISOString();
    await db.from("orders").update(patch).eq("id", row.id);
    if (cols.status === "cancelado" && row.status !== "cancelado" && row.pay_status !== "expirado") await restockCfg(db, store.id, row.cart);
    return NextResponse.json({ order: docOf({ ...row, ...patch }) });
  } catch (e) { return errorResponse(e); }
}
