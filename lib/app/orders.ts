/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";

export const ETAPAS = (o: any, food: boolean) => {
  const t = o.entrega?.tipo;
  const pay = o.pag?.status === "pago" ? "Pagamento confirmado" : o.pag?.metodo === "comanda" ? "Na comanda · pague no fim" : o.pag?.metodo === "pixzap" ? "Pix pendente" : "Pagamento na entrega";
  if (o.entrega?.mesa) return ["Pedido recebido", pay, "Em preparo", "Pronto · levando à mesa", "Servido na mesa"];
  return ["Pedido recebido", pay, food ? "Em preparo" : "Separando", t === "retirada" ? "Pronto para retirar" : t === "local" ? "Saiu para entrega" : "Enviado", t === "retirada" ? "Retirado" : "Entregue"];
};

export const PAY_ENUM: Record<string, string> = { comanda: "dinheiro", pix: "mp_pix", cartao: "mp_cartao", pixmanual: "pix_chave", pixzap: "pix_chave", dinheiro: "dinheiro", cartaoentrega: "cartao_entrega" };

/** Colunas espelhadas a partir do documento do pedido. */
export function statusColumns(doc: any) {
  const status = doc.cancelado ? "cancelado" : doc.etapa >= 4 ? "concluido" : doc.etapa === 3 ? "saiu" : doc.etapa === 2 ? "preparando" : "novo";
  const ps = doc.pag?.status;
  const pay_status = ps === "pago" ? "pago" : ps === "na entrega" ? (doc.etapa >= 4 && doc.entrega?.tipo !== "local" ? "pago" : "na_entrega") : ps === "expirado" || ps === "cancelado" ? "expirado" : (doc.comp?.verdict || doc.comp?.checking || doc.avisoPix) ? "comprovante_enviado" : "aguardando";
  return { status, pay_status };
}

/** Documento do pedido como o app espera, com o que o servidor guarda por fora. */
export function docOf(row: any, withToken = true) {
  const d = { ...(row.doc || {}) };
  d.id = "o" + row.id; d.dbId = row.id; d.num = Number(row.code) || d.num;
  if (d.numDia && d.dn) { d.codigoGeral = d.num; d.num = String(d.dn).padStart(4, "0"); }
  if (withToken) d.token = row.public_token;
  if (row.pix_copy_paste) d.pixCopy = row.pix_copy_paste;
  if (row.mp_checkout_url) d.checkoutUrl = row.mp_checkout_url;
  if (row.proof_check?.verdict) d.comp = { ...(d.comp || {}), checking: false, ok: false, verdict: row.proof_check.verdict, reasons: row.proof_check.reasons || [], t: d.comp?.t || Date.now() };
  return d;
}
export function publicDocOf(row: any) {
  const d=docOf(row);delete d.tentativa;if(d.comp)delete d.comp.reasons;delete d.custoItens;delete d.custoCompleto;return d;
}

/** Devolve ao estoque as variações de um pedido cancelado ou vencido. */
export async function restockCfg(db: any, storeId: number, cart: any[]) {
  const lines = (cart || []).filter((l) => l.v !== null && l.v !== undefined)
    .map((l) => ({ pid: String(l.pid), v: Number(l.v), qtd: Number(l.qtd) }));
  if (!lines.length) return;
  const { error } = await db.rpc("mv_adjust_stock", { p_store_id: storeId, p_lines: lines, p_release: true });
  if (error) throw error;
}

/** Encerra e devolve o estoque atomicamente; false significa pedido já encerrado. */
export async function closeOrder(db: any, storeId: number, row: any, doc: any): Promise<boolean> {
  const { data, error } = await db.rpc("mv_close_order", {
    p_store_id: storeId, p_order_id: row.id, p_doc: doc,
    p_expected_revision: row.updated_at,
  });
  if (error) throw error;
  return data === true;
}

/** Pix vencido: marca expirado e devolve o estoque (chamado ao ler pedidos). */
export async function expireOverdue(db: any, storeId: number) {
  const { data: rows } = await db.from("orders").select("id, doc, cart, updated_at").eq("store_id", storeId).eq("pay_status","aguardando").is("proof_url",null).lt("pix_expires_at", new Date().toISOString()).not("doc", "is", null);
  for (const r of rows ?? []) {
    const doc = r.doc; if (doc.avisoPix || doc.comp?.verdict || doc.comp?.ok || doc.etapa > 0) continue;
    doc.cancelado = true; doc.naoPago = "expirado"; doc.pag.status = "expirado"; doc.hist = [...(doc.hist || []), { t: Date.now(), s: "Pix expirou sem pagamento" }];
    try { await closeOrder(db, storeId, r, doc); }
    catch (e) { if (!String(e).includes("O pedido mudou")) throw e; }
  }
}

/** Marca como pago (Mercado Pago, comprovante conferido ou lojista). */
export function markPaidDoc(doc: any, why: string) {
  if (doc.pag?.status === "pago") return doc;
  const late = !!doc.cancelado;
  doc.pag = { ...(doc.pag || {}), status: "pago" };
  if (late) doc.tarde = true;
  doc.hist = [...(doc.hist || []), { t: Date.now(), s: late ? "Pagamento após o prazo · loja precisa conferir estoque e atender ou reembolsar" : why }];
  if (!late && (doc.etapa ?? 0) === 0) { doc.etapa = doc.autoAceite ? 2 : 1; doc.hist.push({ t: Date.now(), s: "Pagamento confirmado" }); }
  return doc;
}
