import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { gerarEtiqueta, meOn } from "@/lib/melhorenvio";
import { docOf } from "@/lib/app/orders";

// Gera (compra) a etiqueta do Melhor Envio de um pedido com envio para o Brasil.
export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    if (!meOn(store.config)) throw new HttpError(400, "Conecte o Melhor Envio em Entrega › Envio para todo o Brasil.");
    const b = await req.json().catch(() => ({}));
    const { data: o } = await db.from("orders").select("*").eq("id", Number(b.id)).eq("store_id", store.id).maybeSingle();
    if (!o?.doc) throw new HttpError(404, "Pedido não encontrado");
    const doc = { ...o.doc, entrega: { ...(o.doc.entrega || {}) } };
    if (doc.entrega.tipo !== "brasil") throw new HttpError(400, "Este pedido não é de envio pelos Correios.");
    if (doc.entrega.etiqueta?.url) return NextResponse.json({ order: docOf({ ...o, doc }) });
    if (doc.pag?.status !== "pago" && !b.forcar) throw new HttpError(400, "O pagamento deste pedido ainda não foi confirmado.");
    const et = await gerarEtiqueta(store.config, { ...doc, num: o.code ?? doc.num });
    doc.entrega.etiqueta = { id: et.id, url: et.url, t: Date.now() };
    if (et.rastreio) doc.entrega.rastreio = et.rastreio;
    doc.hist = [...(doc.hist || []), { t: Date.now(), s: "Etiqueta gerada no Melhor Envio" }];
    await db.from("orders").update({ doc, updated_at: new Date().toISOString() }).eq("id", o.id);
    return NextResponse.json({ order: docOf({ ...o, doc }) });
  } catch (e) { return errorResponse(e); }
}
