/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { adminDb } from "@/lib/admin";
import { docOf, restockCfg, statusColumns } from "@/lib/app/orders";
import { publicConfig, withServerFields } from "@/lib/app/store";
import { checkProof } from "@/lib/proofCheck";
import { mutateConfig } from "@/lib/app/mutateConfig";

export const maxDuration = 60;
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function load(token: string) {
  const db = adminDb();
  const { data: o } = await db.from("orders").select("*").eq("public_token", token).maybeSingle();
  if (!o?.doc) return null;
  const { data: s } = await db.from("stores").select("*").eq("id", o.store_id).single();
  // Pix vencido
  if (o.doc.etapa === 0 && !o.doc.cancelado && o.doc.pixExp && Date.now() > o.doc.pixExp && !o.doc.comp?.ok && o.pay_status !== "pago") {
    o.doc.cancelado = true; o.doc.naoPago = "expirado"; o.doc.pag.status = "expirado"; o.doc.hist.push({ t: Date.now(), s: "Pix expirou sem pagamento" });
    const { data: expired } = await db.from("orders").update({ doc: o.doc, ...statusColumns(o.doc), updated_at: new Date().toISOString() })
      .eq("id", o.id).in("pay_status", ["aguardando", "comprovante_enviado"]).select("id").maybeSingle();
    if (expired) await restockCfg(db, o.store_id, o.cart);
    else {
      const { data: fresh } = await db.from("orders").select("*").eq("id", o.id).single();
      if (fresh) return { db, o: fresh, s };
    }
  }
  return { db, o, s };
}

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const r = await load((await params).token);
  if (!r) return fail("Pedido não encontrado", 404);
  return NextResponse.json({ order: docOf(r.o), store: publicConfig(withServerFields(r.s.config, r.s)) });
}

// Ações do cliente: comprovante, desistir, gerar novo Pix, avaliar
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const r = await load((await params).token);
    if (!r) return fail("Pedido não encontrado", 404);
    const { db, o, s } = r; const doc = o.doc; const b = await req.json();
    const save = async (extra: any = {}) => { await db.from("orders").update({ doc, ...statusColumns(doc), updated_at: new Date().toISOString(), ...extra }).eq("id", o.id); };

    if (b.action === "comp") {
      if (doc.pag.metodo !== "pixmanual") return fail("Este pedido não usa Pix na chave.");
      if (doc.cancelado || doc.pag.status === "pago") return fail("Este pedido não aguarda pagamento. Crie outro pedido ou fale com a loja.");
      const m = String(b.image ?? "").match(/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,(.+)$/);
      if (!m) return fail("Envie a foto do comprovante.");
      const buf = Buffer.from(m[3], "base64"); if (buf.length > 4_000_000) return fail("Arquivo grande demais.");
      const ext = m[1] === "application/pdf" ? "pdf" : m[2] === "png" ? "png" : m[2] === "webp" ? "webp" : "jpg";
      const path = `lojas/${o.store_id}/pedido-${o.id}-${randomBytes(4).toString("hex")}.${ext}`;
      const up = await db.storage.from("comprovantes").upload(path, buf, { contentType: m[1] });
      if (up.error) return fail("Não deu para enviar o comprovante.");
      doc.comp = { checking: true, t: Date.now() };
      const { data: submitted, error: submitError } = await db.from("orders")
        .update({ doc, proof_url: path, pay_status: "comprovante_enviado", updated_at: new Date().toISOString() })
        .eq("id", o.id).eq("pay_status", "aguardando").select("id").maybeSingle();
      if (submitError) throw submitError;
      if (!submitted) return fail("O prazo do pedido terminou. Confira com a loja antes de pagar.", 409);
      const pc: any = await checkProof(db, o.id);
      const { data: fresh } = await db.from("orders").select("*").eq("id", o.id).single();
      const d2 = fresh.doc;
      d2.comp = { checking: false, ok: false, verdict: pc.verdict, reasons: pc.reasons || [], t: Date.now() };
      d2.hist.push({ t: Date.now(), s: "Comprovante enviado · aguardando confirmação da loja no banco" });
      const { data: recorded } = await db.from("orders").update({ doc: d2, ...statusColumns(d2), updated_at: new Date().toISOString() })
        .eq("id", o.id).eq("pay_status", "comprovante_enviado").select("id").maybeSingle();
      if (!recorded) {
        const { data: latest } = await db.from("orders").select("*").eq("id", o.id).single();
        return NextResponse.json({ order: docOf(latest) });
      }
      return NextResponse.json({ order: docOf({ ...fresh, doc: d2 }) });
    }
    if (b.action === "quit" || b.action === "swap") {
      if (doc.etapa === 0 && doc.pag.status !== "pago" && !doc.cancelado) {
        doc.cancelado = true; doc.naoPago = b.action === "swap" ? "trocou" : "desistiu"; doc.pag.status = "cancelado";
        doc.hist.push({ t: Date.now(), s: "Cliente desistiu do pagamento" });
        const { data: canceled } = await db.from("orders").update({ doc, ...statusColumns(doc), updated_at: new Date().toISOString() })
          .eq("id", o.id).in("pay_status", ["aguardando", "comprovante_enviado"]).select("id").maybeSingle();
        if (canceled) await restockCfg(db, o.store_id, o.cart);
      }
      return NextResponse.json({ order: docOf({ ...o, doc }) });
    }
    if (b.action === "renew") {
      if (doc.pag.status === "pago") return NextResponse.json({ order: docOf({ ...o, doc }) });
      if (doc.pag.metodo !== "pixmanual") return fail("Para gerar um novo Pix, faça o pedido de novo.");
      if (doc.cancelado) return fail("Este pedido foi encerrado e o estoque foi liberado. Faça um novo pedido.", 409);
      doc.cancelado = false; doc.naoPago = null; doc.pag.status = "aguardando"; doc.pixExp = Date.now() + 30 * 60000;
      doc.hist.push({ t: Date.now(), s: "Novo Pix gerado" });
      await save({ pix_expires_at: new Date(doc.pixExp).toISOString() });
      return NextResponse.json({ order: docOf({ ...o, doc }) });
    }
    if (b.action === "review") {
      const nota = Math.max(1, Math.min(5, Math.floor(Number(b.nota) || 0)));
      if (doc.avaliado) return fail("Você já avaliou este pedido.");
      if ((doc.etapa ?? 0) < 4) return fail("Você pode avaliar depois de receber o pedido.");
      let img = "";
      const m = String(b.img ?? "").match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
      if (m) {
        const path = `lojas/${o.store_id}/aval-${o.id}-${randomBytes(3).toString("hex")}.jpg`;
        const up = await db.storage.from("public").upload(path, Buffer.from(m[2], "base64"), { contentType: `image/${m[1]}` });
        if (!up.error) img = db.storage.from("public").getPublicUrl(path).data.publicUrl;
      }
      await mutateConfig(db, s.id, (cfg) => {
        cfg.rec = cfg.rec || {}; cfg.rec.aval = cfg.rec.aval || { on: true, list: [] };
        cfg.rec.aval.list.unshift({ n: doc.cliente.n.split(" ")[0] + (doc.cliente.n.split(" ")[1] ? " " + doc.cliente.n.split(" ")[1][0] + "." : ""), nota, txt: String(b.txt ?? "").slice(0, 500), img, t: Date.now(), vis: true, resp: "", oid: doc.id });
        return cfg;
      });
      doc.avaliado = true; await save();
      return NextResponse.json({ order: docOf({ ...o, doc }) });
    }
    return fail("Ação inválida");
  } catch (e) { console.error(e); return fail(e instanceof Error ? e.message : "Erro", 500); }
}
