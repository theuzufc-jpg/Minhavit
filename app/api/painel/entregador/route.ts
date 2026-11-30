/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { drvList, planoPago } from "@/lib/entregador";
import { statusColumns } from "@/lib/app/orders";

const tok = () => randomBytes(18).toString("base64url");
async function saveDrv(db: any, store: any, drv: any) {
  const { data: fresh } = await db.from("stores").select("config").eq("id", store.id).single();
  const cfg = { ...(fresh?.config || store.config || {}), drv };
  const { error } = await db.from("stores").update({ config: cfg }).eq("id", store.id);
  if (error) throw error;
  return drv;
}
function base(store: any) { const D = { ...(store.config?.drv || {}) }; D.list = drvList(store.config); delete D.token; delete D.criado; return D; }

// Novo entregador (ou o primeiro link, do jeito antigo)
export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    if (!planoPago(store)) throw new HttpError(403, "O app do entregador faz parte do plano Essencial.");
    const b = await req.json().catch(() => ({}));
    const D = base(store);
    if (D.list.filter((x: any) => x.ativo !== false).length >= 20) throw new HttpError(400, "Limite de 20 entregadores.");
    const nome = String(b.nome || "").trim().slice(0, 40) || "Entregador " + (D.list.length + 1);
    const d = { id: "d" + randomBytes(4).toString("hex"), nome, tel: String(b.tel || "").replace(/\D/g, "").slice(0, 13), token: tok(), ativo: true, criado: new Date().toISOString() };
    D.list.push(d);
    return NextResponse.json({ drv: await saveDrv(db, store, D), novo: d, slug: store.slug });
  } catch (e) { return errorResponse(e); }
}

// Ajustes: trocar link, renomear, remover, exigir código, pagamento e quem leva cada pedido
export async function PATCH(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json();
    if (b.order != null) {
      const { data: o } = await db.from("orders").select("*").eq("id", Number(String(b.order).replace(/^o/, ""))).eq("store_id", store.id).maybeSingle();
      if (!o?.doc) throw new HttpError(404, "Pedido não encontrado.");
      const d = o.doc, now = Date.now();
      if (d.etapa >= 4 || d.cancelado) throw new HttpError(400, "Esse pedido já foi encerrado.");
      if (b.drv) {
        const x = drvList(store.config).find((y) => y.id === b.drv && y.ativo !== false);
        if (!x) throw new HttpError(404, "Entregador não encontrado.");
        d.drv = { id: x.id, nome: x.nome, t: now, loja: true }; d.drvEt = d.etapa >= 3 ? "rota" : "aceito";
        d.hist = d.hist || []; d.hist.push({ t: now, s: "Entrega passada para " + x.nome });
      } else { delete d.drv; delete d.drvEt; delete d.drvPos; }
      await db.from("orders").update({ doc: d, ...statusColumns(d), updated_at: new Date().toISOString() }).eq("id", o.id);
      return NextResponse.json({ ok: true, drv: d.drv || null, drvEt: d.drvEt || null });
    }
    const D = base(store);
    if (b.codigo != null) D.codigo = !!b.codigo;
    if (b.pago) D.pago = { modo: b.pago.modo === "fixo" ? "fixo" : "taxa", v: Math.max(0, Math.round(Number(b.pago.v) || 0)) };
    if (b.id) {
      const x = D.list.find((y: any) => y.id === b.id); if (!x) throw new HttpError(404, "Entregador não encontrado.");
      if (b.novoLink) x.token = tok();
      if (b.nome != null) x.nome = String(b.nome).trim().slice(0, 40) || x.nome;
      if (b.tel != null) x.tel = String(b.tel).replace(/\D/g, "").slice(0, 13);
      if (b.remover) D.list = D.list.filter((y: any) => y.id !== b.id);
    }
    return NextResponse.json({ drv: await saveDrv(db, store, D), slug: store.slug });
  } catch (e) { return errorResponse(e); }
}
