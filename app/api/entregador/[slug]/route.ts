import { deliveryOrderMode, deliveryReadyForKitchen, deliveryStageError } from "@/lib/app/deliveryPayment";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { errorResponse, HttpError } from "@/lib/auth";
import { findDriver, ganho } from "@/lib/entregador";
import { statusColumns } from "@/lib/app/orders";
import { enqueueOrderEvent } from "@/lib/whatsapp/server";

export const dynamic = "force-dynamic";

async function loja(slug: string, k: string | null) {
  const db = adminDb();
  const { data: row } = await db.from("stores").select("*").eq("slug", slug).maybeSingle();
  const me = row ? findDriver(row, k) : null;
  if (!row || !me) throw new HttpError(404, "Link do entregador inválido. Peça um link novo para a loja.");
  return { db, row, me };
}

const view = (o: any, cfg: any) => {
  const d = o.doc || {}, e = d.entrega || {};
  return {
    id: o.id, num: d.numDia && d.dn ? String(d.dn).padStart(4, "0") : o.code, etapa: d.etapa ?? 0, et: d.drvEt || null, drv: d.drv || null,
    nome: d.cliente?.n || o.customer_name, fone: d.cliente?.tel || o.customer_phone,
    end: e.end || o.address || "", bairro: e.bairro || "", ref: e.ref || "", mapa: e.mapa || null, lat: e.lat ?? null, lng: e.lng ?? null, km: e.km ?? null,
    itens: (d.itens || []).map((i: any) => ({ n: i.n, q: i.qtd, ops: i.ops || [] })), obs: (d.itens || []).map((i: any) => i.obs).filter(Boolean).join(" · "),
    total: d.total ?? o.total_cents, frete: d.frete ?? o.delivery_fee_cents ?? 0, ganho: ganho(cfg, d.frete ?? o.delivery_fee_cents ?? 0),
    pago: o.pay_status === "pago", forma: d.pag?.metodo || "", troco: d.pag?.troco || 0,
    criado: d.criado || new Date(o.created_at).getTime(), aceitoEm: d.drv?.t || null, entregueEm: d.entregueEm || null, ausente: d.ausente ? { motivo: d.ausente.motivo, t: d.ausente.t } : null,
    agendado: d.agendado || "", enc: d.enc || null,
  };
};

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const { db, row, me } = await loja(slug, new URL(req.url).searchParams.get("k"));
    const cfg = row.config || {};
    const since = new Date(Date.now() - 8 * 864e5).toISOString();
    const { data } = await db.from("orders").select("id, code, doc, customer_name, customer_phone, address, total_cents, delivery_fee_cents, created_at, fulfillment, pay_status, pay_method")
      .eq("store_id", row.id).eq("fulfillment", "entrega").gte("created_at", since).order("created_at", { ascending: true }).limit(500);
    const all = (data ?? []).filter((o: any) => o.doc && !o.doc.cancelado && deliveryReadyForKitchen(o));
    const livres = all.filter((o: any) => (o.doc.etapa >= 1 && o.doc.etapa <= 3) && !o.doc.drv).map((o: any) => view(o, cfg));
    const meus = all.filter((o: any) => o.doc.drv?.id === me.id && o.doc.etapa < 4).map((o: any) => view(o, cfg));
    const feitos = all.filter((o: any) => o.doc.drv?.id === me.id && o.doc.etapa >= 4).map((o: any) => view(o, cfg)).reverse();
    return NextResponse.json({
      me: { id: me.id, nome: me.nome }, codigo: cfg.drv?.codigo !== false,
      loja: { nome: cfg.nome || row.name, geo: cfg.geo || null, end: cfg.entrega?.retirada?.endereco || row.address || "", wa: String(cfg.whatsapp || row.whatsapp || "").replace(/\D/g, "") },
      livres, meus, feitos, agora: Date.now(),
    });
  } catch (e) { return errorResponse(e); }
}

// Ações do entregador num pedido
export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const b = await req.json();
    const { db, row, me } = await loja(slug, String(b.k ?? ""));
    const cfg = row.config || {};
    const { data: o } = await db.from("orders").select("*").eq("id", Number(b.id)).eq("store_id", row.id).eq("fulfillment", "entrega").maybeSingle();
    if (!o?.doc) throw new HttpError(404, "Pedido não encontrado.");
    const d = o.doc, now = Date.now(), act = String(b.act || "");
    if (d.cancelado) throw new HttpError(400, "Esse pedido foi cancelado pela loja.");
    if (!deliveryReadyForKitchen(o) || (d.etapa ?? 0) < 1) throw new HttpError(409,"Este delivery ainda aguarda confirmação de pagamento.");
    const mine = d.drv?.id === me.id;
    d.hist = d.hist || [];
    const patch: any = {};
    if (act === "aceitar") {
      if (d.drv && !mine) throw new HttpError(409, "Outro entregador já pegou esse pedido.");
      if (d.etapa >= 4) throw new HttpError(400, "Esse pedido já foi entregue.");
      d.drv = { id: me.id, nome: me.nome, t: now }; d.drvEt = d.etapa >= 3 ? "rota" : "aceito";
      d.hist.push({ t: now, s: me.nome + " vai fazer a entrega" });
    } else {
      if (!mine) throw new HttpError(403, "Esse pedido não está com você.");
      if (act === "soltar") {
        if (d.etapa >= 3) throw new HttpError(400, "Você já saiu com o pedido. Fale com a loja.");
        d.hist.push({ t: now, s: me.nome + " liberou a entrega" }); delete d.drv; delete d.drvEt; delete d.drvPos;
      } else if (act === "loja") { d.drvEt = "loja"; d.hist.push({ t: now, s: me.nome + " chegou na loja" }); }
      else if (act === "peguei") { if (d.etapa < 3) { d.etapa = 3; d.saiuEm = now; } d.drvEt = "rota"; d.hist.push({ t: now, s: "Saiu para entrega com " + me.nome }); }
      else if (act === "cliente") { d.drvEt = "cliente"; d.hist.push({ t: now, s: me.nome + " chegou no endereço" }); }
      else if (act === "denovo") { d.drvEt = "rota"; d.hist.push({ t: now, s: "Nova tentativa de entrega" }); }
      else if (act === "ausente") {
        const foto = typeof b.foto === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(b.foto) && b.foto.length < 220_000 ? b.foto : null;
        d.ausente = { motivo: String(b.motivo || "Cliente ausente").slice(0, 120), foto, t: now, por: me.nome }; d.drvEt = "ausente";
        d.hist.push({ t: now, s: "Não entregue: " + d.ausente.motivo });
      } else if (act === "entregar") {
        if (cfg.drv?.codigo !== false && d.codigo && String(b.codigo || "").trim() !== String(d.codigo)) throw new HttpError(400, "Código errado. Peça de novo ao cliente.");
        if (d.etapa !== 3) throw new HttpError(409,"O pedido precisa estar em rota antes de concluir a entrega.");
        const paymentError=deliveryStageError(o,4,{receivedAtHandover:b.recebido});
        if(paymentError)throw new HttpError(409,paymentError);
        d.etapa = 4; d.drvEt = "fim"; d.entregueEm = now; delete d.drvPos;
        if (o.pay_status === "pago" || (deliveryOrderMode(o) === "handover" && b.recebido === true)) { d.pag = { ...(d.pag || {}), status: "pago" }; }
        d.hist.push({ t: now, s: "Entregue por " + me.nome });
        if (!o.cash_session_id) { const { data: c } = await db.from("cash_sessions").select("id").eq("store_id", row.id).is("closed_at", null).maybeSingle(); if (c) patch.cash_session_id = c.id; }
      } else throw new HttpError(400, "Ação inválida.");
    }
    const cols = statusColumns(d);
    if (cols.pay_status === "pago" && o.pay_status !== "pago") patch.paid_at = new Date().toISOString();
    const {data: updated, error: updateError}=await db.from("orders").update({ doc: d, ...cols, ...patch, updated_at: new Date().toISOString() }).eq("id", o.id).eq("updated_at",o.updated_at).select("id").maybeSingle();
    if(updateError)throw updateError;
    if(!updated)throw new HttpError(409,"Este pedido mudou. Atualize e tente de novo.");
    if(act==="peguei") await enqueueOrderEvent(db, { ...o, ...cols, doc: d }, "saiu");
    if(act==="entregar") await enqueueOrderEvent(db, { ...o, ...cols, doc: d }, "concluido");
    return NextResponse.json({ ok: true, o: view({ ...o, ...cols, doc: d }, cfg) });
  } catch (e) { return errorResponse(e); }
}

// Localização do entregador (enquanto está com entregas)
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const b = await req.json();
    const { db, row, me } = await loja(slug, String(b.k ?? ""));
    const lat = Number(b.lat), lng = Number(b.lng);
    if (!isFinite(lat) || !isFinite(lng)) throw new HttpError(400, "Localização inválida.");
    const since = new Date(Date.now() - 2 * 864e5).toISOString();
    const { data } = await db.from("orders").select("id, doc, updated_at").eq("store_id", row.id).eq("fulfillment", "entrega").in("status", ["novo", "preparando", "saiu"]).gte("created_at", since).limit(50);
    const hd = Number(b.h); const pos: any = { lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5, t: Date.now() }; if (b.h != null && isFinite(hd)) pos.h = Math.round(hd);
    let n = 0;
    for (const o of data ?? []) {
      if (o.doc?.drv?.id !== me.id || o.doc.etapa >= 4 || o.doc.cancelado) continue;
      o.doc.drvPos = pos; n++;
      await db.from("orders").update({ doc: o.doc, updated_at: new Date().toISOString() }).eq("id", o.id).eq("updated_at", o.updated_at); // não pisa numa mudança feita no meio
    }
    return NextResponse.json({ ok: true, n });
  } catch (e) { return errorResponse(e); }
}
