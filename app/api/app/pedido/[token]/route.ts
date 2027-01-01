/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { adminDb } from "@/lib/admin";
import { closeOrder, publicDocOf, statusColumns } from "@/lib/app/orders";
import { publicConfig, withServerFields } from "@/lib/app/store";
import { createHash } from "node:crypto";
import { mutateConfig } from "@/lib/app/mutateConfig";

export const maxDuration = 60;
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function load(token: string) {
  const db = adminDb();
  const { data: o } = await db.from("orders").select("*").eq("public_token", token).maybeSingle();
  if (!o?.doc) return null;
  const { data: s } = await db.from("stores").select("*").eq("id", o.store_id).single();
  // Pix vencido
  if (o.doc.etapa === 0 && !o.doc.cancelado && o.doc.pixExp && Date.now() > o.doc.pixExp && !o.proof_url && !o.doc.avisoPix && !o.doc.comp?.verdict && o.pay_status === "aguardando") {
    o.doc.cancelado = true; o.doc.naoPago = "expirado"; o.doc.pag.status = "expirado"; o.doc.hist.push({ t: Date.now(), s: "Pix expirou sem pagamento" });
    let expired = false;
    try { expired = await closeOrder(db, o.store_id, o, o.doc); }
    catch (e) { if (!String(e).includes("O pedido mudou")) throw e; }
    if (!expired) {
      const { data: fresh } = await db.from("orders").select("*").eq("id", o.id).single();
      if (fresh) return { db, o: fresh, s };
    }
  }
  return { db, o, s };
}

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const r = await load((await params).token);
  if (!r) return fail("Pedido não encontrado", 404);
  return NextResponse.json({ order: publicDocOf(r.o), store: publicConfig(withServerFields(r.s.config, r.s)) });
}

// Ações do cliente: comprovante, desistir, gerar novo Pix, avaliar
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const r = await load((await params).token);
    if (!r) return fail("Pedido não encontrado", 404);
    const { db, o, s } = r; const doc = o.doc; const b = await req.json();
    const save = async (extra: any = {}) => { await db.from("orders").update({ doc, ...statusColumns(doc), updated_at: new Date().toISOString(), ...extra }).eq("id", o.id); };

    if (b.action === "aviso") {
      if(doc.pag.metodo!=="pixmanual" || !["sem","opcional"].includes(doc.prova) || doc.cancelado || o.pay_status!=="aguardando") return fail("Confira o estado do pedido.",409);
      doc.avisoPix=Date.now();
      doc.hist.push({t:Date.now(),s:"Cliente informou o pagamento. Aguardando conferência no banco."});
      const {data}=await db.from("orders").update({doc,...statusColumns(doc),updated_at:new Date().toISOString()}).eq("id",o.id).eq("updated_at",o.updated_at).select("*").maybeSingle();
      return data?NextResponse.json({order:publicDocOf(data)}):fail("Pedido alterado, atualize a tela.",409);
    }
    if (b.action === "comp") {
      if(doc.prova==="sem" || !["aguardando","comprovante_enviado"].includes(o.pay_status)) return fail("Envio indisponível.");
      if((doc.enviosPix||0)>=4) return fail("Limite de reenvios atingido. Fale com a loja.");
      if (doc.pag.metodo !== "pixmanual") return fail("Este pedido não usa Pix na chave.");
      if (doc.cancelado || doc.pag.status === "pago") return fail("Este pedido não aguarda pagamento. Crie outro pedido ou fale com a loja.");
      const m = String(b.image ?? "").match(/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,(.+)$/);
      if (!m) return fail("Envie a foto do comprovante.");
      const buf = Buffer.from(m[3], "base64"); if (!buf.length || buf.length > 3_000_000) return fail("Arquivo grande demais.");
      const ext = m[1] === "application/pdf" ? "pdf" : m[2] === "png" ? "png" : m[2] === "webp" ? "webp" : "jpg";
      const magic=buf.subarray(0,12).toString("hex");
      if(!(ext==="pdf"?magic.startsWith("255044462d"):ext==="png"?magic.startsWith("89504e470d0a1a0a"):ext==="webp"?magic.startsWith("52494646")&&magic.endsWith("57454250"):magic.startsWith("ffd8ff")))return fail("Arquivo inválido.");
      const digest=createHash("sha256").update(buf).digest("hex");
      const dup=await db.from("orders").select("id").eq("store_id",o.store_id).neq("id",o.id).contains("proof_check",{digest}).limit(1);
      if(dup.error)throw dup.error;
      const path = `lojas/${o.store_id}/pedido-${o.id}-${randomBytes(4).toString("hex")}.${ext}`;
      const up = await db.storage.from("comprovantes").upload(path, buf, { contentType: m[1] });
      if (up.error) return fail("Não deu para enviar o comprovante.");
      doc.enviosPix=(doc.enviosPix||0)+1;
      doc.comp={checking:false,ok:false,verdict:"manual",t:Date.now()};
      doc.hist.push({t:Date.now(),s:"Comprovante recebido. Aguardando conferência no banco."});
      const proof_check={digest,verdict:"manual",reasons:dup.data?.length?["Arquivo já usado em outro pedido. Confira a transação."]:[]};
      const {data:updated,error}=await db.from("orders").update({doc,proof_url:path,proof_check,pay_status:"comprovante_enviado",updated_at:new Date().toISOString()}).eq("id",o.id).eq("updated_at",o.updated_at).select("*").maybeSingle();
      if(error||!updated){
        await db.storage.from("comprovantes").remove([path]);
        return fail("Pedido alterado, atualize antes de reenviar.",409);
      }
      if(o.proof_url) await db.storage.from("comprovantes").remove([o.proof_url]);
      return NextResponse.json({order:publicDocOf(updated)});
    }
    if (o.pay_status==="comprovante_enviado" && ["quit","swap","renew"].includes(b.action)) return fail("Pagamento em conferência. Fale com a loja.",409);
    if (b.action === "quit" || b.action === "swap") {
      if (doc.etapa === 0 && doc.pag.status !== "pago" && !doc.cancelado) {
        doc.cancelado = true; doc.naoPago = b.action === "swap" ? "trocou" : "desistiu"; doc.pag.status = "cancelado";
        doc.hist.push({ t: Date.now(), s: "Cliente desistiu do pagamento" });
        await closeOrder(db, o.store_id, o, doc);
      }
      return NextResponse.json({ order: publicDocOf({ ...o, doc }) });
    }
    if (b.action === "renew") {
      if (doc.pag.status === "pago") return NextResponse.json({ order: publicDocOf({ ...o, doc }) });
      if (doc.pag.metodo !== "pixmanual") return fail("Para gerar um novo Pix, faça o pedido de novo.");
      if (doc.cancelado) return fail("Este pedido foi encerrado e o estoque foi liberado. Faça um novo pedido.", 409);
      doc.cancelado = false; doc.naoPago = null; doc.pag.status = "aguardando"; doc.pixExp = Date.now() + 30 * 60000;
      doc.hist.push({ t: Date.now(), s: "Novo Pix gerado" });
      await save({ pix_expires_at: new Date(doc.pixExp).toISOString() });
      return NextResponse.json({ order: publicDocOf({ ...o, doc }) });
    }
    if (b.action === "review") {
      const nota = Math.max(1, Math.min(5, Math.floor(Number(b.nota) || 0)));
      if (doc.avaliado) return fail("Você já avaliou este pedido.");
      if ((doc.etapa ?? 0) < 4) return fail("Você pode avaliar depois de receber o pedido.");
      let img = "";
      const m = String(b.img ?? "").match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
      if (m) {
        const magic=buf.subarray(0,12).toString("hex");
      if(!(ext==="pdf"?magic.startsWith("255044462d"):ext==="png"?magic.startsWith("89504e470d0a1a0a"):ext==="webp"?magic.startsWith("52494646")&&magic.endsWith("57454250"):magic.startsWith("ffd8ff")))return fail("Arquivo inválido.");
      const digest=createHash("sha256").update(buf).digest("hex");
      const dup=await db.from("orders").select("id").eq("store_id",o.store_id).neq("id",o.id).contains("proof_check",{digest}).limit(1);
      if(dup.error)throw dup.error;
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
      return NextResponse.json({ order: publicDocOf({ ...o, doc }) });
    }
    return fail("Ação inválida");
  } catch (e) { console.error(e); return fail(e instanceof Error ? e.message : "Erro", 500); }
}
