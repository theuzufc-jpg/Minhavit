/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { closeOrder, docOf, statusColumns } from "@/lib/app/orders";
import { deliveryOrderMode, deliveryStageError } from "@/lib/app/deliveryPayment";

// O lojista muda etapa, cancela, confirma Pix, adiciona rastreio etc.
export async function PATCH(req: Request) {
  try {
    const { store, db } = await requireStore();
    const { id, doc, bankVerified, receivedAtHandover } = await req.json();
    const dbId = Number(String(id).replace(/^o/, ""));
    const { data: row } = await db.from("orders").select("*").eq("id", dbId).eq("store_id", store.id).maybeSingle();
    if (!row || !row.doc) throw new HttpError(404, "Pedido não encontrado.");
    const cur = row.doc;
    const keep = ["tentativa","autoAceite","prova","avisoPix","enviosPix","itens", "subtotal", "frete", "total", "desconto", "cupom", "cliente", "codigo", "criado", "storeId", "num", "comp", "custoItens", "custoCompleto", "observacao", "nascimento"];
    const next: any = { ...cur, ...doc };
    for (const k of keep) next[k] = cur[k];
    // o que o app do entregador decide não volta atrás por uma tela antiga do painel
    for (const k of ["drvPos", "ausente", "entregueEm", "saiuEm"]) { if (cur[k] !== undefined) next[k] = cur[k]; else delete next[k]; }
    if (!("drvSet" in (doc || {}))) { if (cur.drv !== undefined) { next.drv = cur.drv; next.drvEt = cur.drvEt; } else { delete next.drv; delete next.drvEt; } }
    delete next.drvSet;
    if (!next.cancelado && (cur.etapa ?? 0) > (next.etapa ?? 0)) next.etapa = cur.etapa;
    next.pag = { ...cur.pag, status: doc?.pag?.status ?? cur.pag?.status };
    next.entrega = cur.entrega;
    if(row.table_session_id) {
      if(row.pay_status==="pago"&&next.cancelado&&!cur.cancelado)throw new HttpError(409,"A comanda já foi paga. Confira o acerto no caixa.");
      next.pag=cur.pag;
    }
    if(cur.cancelado && !next.cancelado)throw new HttpError(409,"Pedido encerrado.");
    if(row.pay_status==="pago")next.pag.status="pago";
    else if(["pixmanual","pix","cartao"].includes(cur.pag?.metodo)){
      const manual=cur.pag.metodo==="pixmanual";
      if(next.pag.status==="pago"){
        if(!manual || bankVerified!==true)throw new HttpError(409,"Confirme o crédito no banco.");
        if(cur.prova==="obrigatorio"&&!row.proof_url&&!cur.cancelado)throw new HttpError(409,"Aguardando o comprovante do cliente.");
      }else if(!next.cancelado && next.etapa>0)throw new HttpError(409,"Pagamento pendente.");
    }
    const deliveryMode = deliveryOrderMode(row);
    if(deliveryMode && cur.cancelado && !next.cancelado) throw new HttpError(409,"Este delivery já foi encerrado.");
    if(deliveryMode && !next.cancelado) {
      const prevStage = Number(cur.etapa || 0), nextStage = Number(next.etapa || 0);
      if(!Number.isInteger(nextStage) || nextStage < 0 || nextStage > 4) throw new HttpError(400,"Etapa inválida.");
      if(row.pay_status === "pago") next.pag.status = "pago";
      else if(next.pag.status === "pago" && deliveryMode === "manual-pix" && bankVerified === true && prevStage <= 1 && nextStage === 1) {
        const err = deliveryStageError(row, 1, { bankVerified });
        if(err) throw new HttpError(409, err);
      } else if(deliveryMode === "handover" && prevStage === 3 && nextStage === 4) {
        const err = deliveryStageError(row, 4, { receivedAtHandover });
        if(err) throw new HttpError(409,err);
        next.pag.status="pago";
      } else {
        if(next.pag.status === "pago") throw new HttpError(409,"Use a confirmação de pagamento deste delivery.");
        if(nextStage > prevStage) {
          const err = deliveryStageError(row, nextStage);
          if(err) throw new HttpError(409,err);
        }
        next.pag.status=cur.pag?.status;
      }
    }
    if(deliveryMode && next.cancelado && next.pag.status === "pago" && row.pay_status !== "pago") {
      if(!(cur.cancelado && row.pay_status === "expirado" && deliveryMode === "manual-pix" && bankVerified === true))
        throw new HttpError(409, "Esta entrega não tem pagamento confirmado.");
    }
    if (cur.cancelado && row.pay_status === "expirado" && next.pag.status === "pago") {
      next.cancelado = true; next.naoPago = cur.naoPago; next.tarde = true; next.etapa = cur.etapa;
    }
    delete next.token; delete next.dbId; delete next.pixCopy; delete next.checkoutUrl; next.id = cur.id;
    if(cur.autoAceite && !next.cancelado && next.pag.status==="pago" && next.etapa===1)next.etapa=2;
    const cols = statusColumns(next);
    const patch: any = { doc: next, ...cols, updated_at: new Date().toISOString() };
    if(deliveryMode && next.tarde && row.pay_status==="expirado" && cols.pay_status==="pago")patch.paid_late=true;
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
