/* eslint-disable @typescript-eslint/no-explicit-any */
import { lojaAtiva } from "@/lib/app/plano";
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { adminDb } from "@/lib/admin";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { docOf, publicDocOf, expireOverdue, PAY_ENUM, restockCfg, statusColumns } from "@/lib/app/orders";
import { priceOrder } from "@/lib/app/pricing";
import { withServerFields } from "@/lib/app/store";
import { pixBrCode } from "@/lib/pixBrCode";
import { kmRota } from "@/lib/rota";
import { mpConfigured, mpFetch, sellerToken, feeFor, appUrl } from "@/lib/mp";
import { authorizeTable, validTable } from "@/lib/app/tableSessions";
import { mutateConfig } from "@/lib/app/mutateConfig";

// Painel: pedidos atualizados (consulta a cada poucos segundos)
export async function GET(req: Request) {
  try {
    const { store, db } = await requireStore();
    await expireOverdue(db, store.id);
    const now = Date.now();
    const since = Number(new URL(req.url).searchParams.get("since"));
    let q = db.from("orders").select("*").eq("store_id", store.id).not("doc", "is", null).order("created_at", { ascending: false }).limit(300);
    if (Number.isFinite(since) && since > 0) {
      // Uma inserção nova deve ser entregue mesmo antes do primeiro update no registro.
      const cutoff = new Date(Math.min(since, now) - 5000).toISOString();
      q = q.or(`updated_at.gte.${cutoff},created_at.gte.${cutoff}`);
    } else q = q.gte("created_at", new Date(now - 90 * 864e5).toISOString());
    const { data, error } = await q;
    if (error) throw error;
    return NextResponse.json({ orders: (data ?? []).map((o: any) => docOf(o)), now, storeId: "s" + store.id }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) { return errorResponse(e); }
}

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function countCoupon(db: any, storeId: number, code: string) {
  try { await mutateConfig(db, storeId, (cfg) => {
    const coupon = cfg?.rec?.cupons?.list?.find((x: any) => x.cod === code);
    if (coupon) coupon.usos = (coupon.usos || 0) + 1;
    return cfg;
  }); } catch (e) { console.error("Não foi possível atualizar o cupom", e); }
}

// Vitrine: cliente finaliza o pedido
export async function POST(req: Request) {
  let reserved: { db: any; storeId: number; cart: any[] } | null = null;
  try {
    const b = await req.json();
    const db = adminDb();
    const { data: found } = await db.from("stores").select("id").eq("slug", String(b.slug ?? "")).maybeSingle();
    if (!found) return fail("Loja não encontrada", 404);
    const tentativa=typeof b.tentativa==="string"&&/^[a-f0-9-]{36}$/i.test(b.tentativa)?b.tentativa:null;
    async function anterior(){
      if(!tentativa)return null;
      const {data,error}=await db.from("orders").select("*").eq("store_id",found!.id).eq("doc->>tentativa",tentativa).maybeSingle();
      if(error)throw error;
      return data;
    }
    const repetido=await anterior();
    if(repetido)return NextResponse.json({order:publicDocOf(repetido)});
    // Libera reservas de Pix vencidas antes de conferir o estoque desta compra.
    await expireOverdue(db, found.id);
    const { data: row } = await db.from("stores").select("*").eq("id", found.id).single();
    if (!row?.config) return fail("Loja não encontrada", 404);
    if (!lojaAtiva(row)) return fail("Esta loja não está recebendo pedidos no momento.", 403);
    const cfg = withServerFields(row.config, row);
    cfg.me = row.config.me; // cotação real do Melhor Envio
    const mpOk = cfg.receb.modo === "mp" && cfg.receb.mpOk && mpConfigured();
    const ck = { ...(b.ck ?? {}) }; delete ck.kmRua; // a distância pelas ruas só o servidor calcula
    const table = ck.mesa ? validTable(cfg, ck.mesa) : null;
    if (ck.mesa && (table === null || ck.modo !== "mesa")) return fail("Abra o cardápio pelo QR da mesa.", 400);
    const session = table === null ? null : await authorizeTable(db,row.id,table,b.tableToken,true);
    if (ck.modo === "local" && cfg.entrega?.local?.taxaModo === "distancia" && cfg.geo && isFinite(Number(ck.lat)) && isFinite(Number(ck.lng)))
      ck.kmRua = await kmRota(cfg.geo, { lat: Number(ck.lat), lng: Number(ck.lng) });
    let P: any;
    try { P = priceOrder(cfg, b.cart, ck, { mpOk, table: table ?? undefined }); } catch (e) { return fail((e as Error).message); }
    if (P.error) return fail(P.error);

    // encomendas: limite por dia e um pedido por horário
    if (P.enc && cfg.enc?.on) {
      const { data: ja } = await db.from("orders").select("doc").eq("store_id", row.id).neq("status", "cancelado").gte("created_at", new Date(Date.now() - 120 * 864e5).toISOString()).limit(1000);
      const doDia = (ja ?? []).filter((o: any) => o.doc?.enc?.data === P.enc.data && !o.doc?.cancelado);
      if (cfg.enc.limDia && doDia.length >= Number(cfg.enc.limDia)) return fail("Esse dia já está lotado. Escolha outra data.");
      if (cfg.enc.umPorHora && P.enc.hora && doDia.some((o: any) => o.doc?.enc?.hora === P.enc.hora)) return fail("Esse horário já foi reservado. Escolha outro.");
    }
    const online = ["pix", "cartao", "pixmanual"].includes(P.pag);
    const zap = !session && P.entrega.tipo !== "local" && (cfg.fechar === "whats" || cfg.fechar === "ambos" || P.pag === "pixzap");
    // número do pedido do dia (#0001), contado no horário da Bahia
    const ini = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Bahia" })); ini.setHours(0, 0, 0, 0);
    const iniUtc = new Date(ini.getTime() + 3 * 3600e3).toISOString();
    const { count: hoje } = await db.from("orders").select("id", { count: "exact", head: true }).eq("store_id", row.id).gte("created_at", iniUtc);
    const dn = (Number(cfg.numIni) || 1) + (hoje ?? 0);
    const now = Date.now();
    const mins = P.pag === "pixmanual" ? ([5,10,15,30].includes(cfg.turno?.minutos) ? cfg.turno.minutos : 15) : P.pag === "pix" ? 15 : P.pag === "cartao" ? 60 : 0;
    const token = randomBytes(18).toString("base64url");
    const doc: any = {
      ...(tentativa?{tentativa}:{}),storeId: cfg.id, cliente: { n: P.nome, tel: P.tel }, itens: P.itens, subtotal: P.sub, frete: P.fr, total: P.total,
      ...(P.obs?{observacao:P.obs}:{}),...(P.nascimento?{nascimento:P.nascimento}:{}),
      custoItens:Math.round(P.itens.reduce((sum:number,it:any)=>{
        const product=(cfg.prods||[]).find((p:any)=>p.id===it.pid);
        return sum+Math.max(0,Math.round(Number(product?.custoCentavos)||0))*(it.gramas?it.gramas/1000:it.qtd);
      },0)),
      custoCompleto:P.itens.every((it:any)=>{
        const product=(cfg.prods||[]).find((p:any)=>p.id===it.pid);
        return Number(product?.custoCentavos)>0;
      }),
      ...(P.desc ? { desconto: P.desc } : {}), ...(P.cupom ? { cupom: P.cupom } : {}), entrega: P.entrega,
      pag: { metodo: P.pag, status: session ? "na comanda" : online || P.pag === "pixzap" ? "aguardando" : "na entrega", troco: P.troco },
      ...(P.pag==="pixmanual" ? {prova:cfg.turno?.prova || "obrigatorio"} : {}),
      autoAceite: cfg.turno?.auto === true && !P.agendado && !P.enc,
      etapa: online ? 0 : cfg.turno?.auto === true && !P.agendado && !P.enc && P.pag!=="pixzap" ? 2 : 1, codigo: String(1000 + Math.floor(Math.random() * 9000)), criado: now, agendado: P.agendado,
      hist: [{ t: now, s: "Pedido recebido" }, ...(online ? [] : [{ t: now, s: session ? "Adicionado à comanda da mesa" : P.pag === "pixzap" ? "Pix pendente" : "Pagamento na entrega" }])],
      ...(mins ? { pixExp: now + mins * 60000 } : {}),
      dn, ...(cfg.numDia ? { numDia: true } : {}), ...(zap ? { zap: true } : {}), ...(P.enc ? { enc: P.enc } : {}),
      ...(b.ck?.presente ? { presente: String(b.ck.presente).slice(0, 80) } : {}),
    };
    const fee = P.pag === "pix" || P.pag === "cartao" ? feeFor(row, P.total) : 0;
    const ful = P.entrega.mesa ? "mesa" : P.entrega.tipo === "local" ? "entrega" : P.entrega.tipo === "brasil" ? "envio" : "retirada";
    if (P.stock.length) {
      const { error } = await db.rpc("mv_adjust_stock", { p_store_id: row.id, p_lines: P.stock, p_release: false, p_expected_revision: row.updated_at });
      if (error) return fail(error.message.includes("Estoque") ? "Estoque insuficiente. Atualize a loja." : "A loja mudou. Atualize a página e tente novamente.", 409);
      reserved = { db, storeId: row.id, cart: P.stock };
    }
    let order: any = null;
    for (let attempt = 0; attempt < 5 && !order; attempt++) {
      const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("store_id", row.id);
      const code = String(1001 + (count ?? 0) + attempt);
      doc.num = Number(code);
      const { data, error } = await db.from("orders").insert({
        store_id: row.id, code, public_token: token, customer_name: P.nome, customer_phone: P.tel.replace(/\D/g, "").slice(0, 13),
        fulfillment: ful, address: P.entrega.end ? [P.entrega.end, P.entrega.bairro, P.entrega.ref && "Ref.: " + P.entrega.ref, P.entrega.mapa].filter(Boolean).join(" · ").slice(0, 600) : P.entrega.enderecoUnidade||null, table_label: P.entrega.mesa ? String(P.entrega.mesa) : null,
        notes:P.obs||null,
        items: P.itens.map((i: any) => ({ productId: 0, name: i.n + (i.ops.length ? ` (${i.ops.join(", ")})` : ""), priceCents: i.preco + i.extra, quantity: i.qtd })),
        subtotal_cents: P.sub, delivery_fee_cents: P.fr, discount_cents: P.desc, total_cents: P.total, coupon_code: P.cupom,
        change_for_cents: P.troco || null, pay_method: PAY_ENUM[P.pag], ...statusColumns(doc),
        pix_expires_at: mins ? new Date(now + mins * 60000).toISOString() : null, platform_fee_cents: fee,
        source: session ? "mesa" : b.source === "balcao" ? "balcao" : "loja", table_session_id: session?.id ?? null, doc, cart: P.stock,
      }).select("*").single();
      if (data) order = data;
      else if (error?.code==="23505" && tentativa){
        const prev=await anterior();
        if(prev){
          if(reserved){const tmp=reserved;reserved=null;await restockCfg(tmp.db,tmp.storeId,tmp.cart)}
          return NextResponse.json({order:publicDocOf(prev)});
        }
      }else if(error&&error.code!=="23505")throw error;
    }
    if (!order) throw new Error("Não foi possível registrar o pedido. Tente de novo.");
    reserved = null;
    if (P.cupom) await countCoupon(db, row.id, P.cupom);
    doc.id = "o" + order.id;
    const patch: any = { doc };

    if (P.pag === "pixmanual") {
      const R = cfg.receb;
      patch.pix_copy_paste = pixBrCode({ key: row.pix_key || String(R.chave.v), name: R.chave.nome || cfg.nome, city: row.pix_city || "BRASIL", amountCents: P.total, txid: `MV${order.code}${row.id}` });
    } else if (P.pag === "pix" || P.pag === "cartao") {
      try {
        const tk = await sellerToken(db, row);
        const notify = `${appUrl()}/api/mp/webhook?s=${row.id}`; const ref = `order:${order.id}`;
        if (P.pag === "pix") {
          const p = await mpFetch("/v1/payments", tk, { idem: `mv-${order.id}`, body: {
            transaction_amount: P.total / 100, payment_method_id: "pix", description: `${cfg.nome} · pedido #${order.code}`,
            payer: { email: `pedido${order.id}@minhavit.app`, first_name: P.nome.split(" ")[0] }, external_reference: ref, notification_url: notify,
            date_of_expiration: new Date(now + 15 * 60000).toISOString().replace("Z", "-00:00"), ...(fee ? { application_fee: fee / 100 } : {}),
          } });
          patch.mp_payment_id = String(p.id); patch.pix_copy_paste = p.point_of_interaction?.transaction_data?.qr_code ?? null;
        } else {
          const pr = await mpFetch("/checkout/preferences", tk, { body: {
            items: [{ title: `${cfg.nome} · pedido #${order.code}`, quantity: 1, unit_price: P.total / 100, currency_id: "BRL" }],
            external_reference: ref, notification_url: notify, auto_return: "approved",
            back_urls: { success: `${appUrl()}/pedido/${token}`, pending: `${appUrl()}/pedido/${token}`, failure: `${appUrl()}/pedido/${token}` },
            payment_methods: { excluded_payment_types: [{ id: "ticket" }], installments: 12 }, ...(fee ? { marketplace_fee: fee / 100 } : {}),
          } });
          patch.mp_checkout_url = pr.init_point;
        }
      } catch (e) {
        console.error(e);
        doc.cancelado = true; doc.naoPago = "erro"; doc.pag.status = "cancelado";
        await db.from("orders").update({ doc, ...statusColumns(doc) }).eq("id", order.id);
        await restockCfg(db, row.id, P.stock);
        return fail("O pagamento online não está disponível agora. Escolha outra forma de pagamento.");
      }
    }
    // O webhook pode confirmar o Pix antes de a criação terminar; não sobrescrever o pagamento.
    const { data: completed, error: patchError } = await db.from("orders").update(patch).eq("id", order.id)
      .eq("pay_status", "aguardando").select("*").maybeSingle();
    if (patchError) throw patchError;
    if (!completed) {
      const { data: fresh } = await db.from("orders").select("*").eq("id", order.id).single();
      if (fresh) return NextResponse.json({ order: publicDocOf(fresh) });
    }
    return NextResponse.json({ order: publicDocOf(completed ?? { ...order, ...patch }) });
  } catch (e) {
    if (reserved) { try { await restockCfg(reserved.db, reserved.storeId, reserved.cart); } catch (releaseError) { console.error("Falha ao devolver estoque", releaseError); } }
    if(e instanceof HttpError) return errorResponse(e);
    if((e as {code?:string})?.code==="P0001"&&String((e as {message?:string}).message).includes("comanda"))return fail("A comanda não está recebendo pedidos.",409);
    console.error(e); return fail("Erro ao criar pedido. Tente novamente.", 500);
  }
}
