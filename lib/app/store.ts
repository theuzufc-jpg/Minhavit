import { directReviewLink } from "@/lib/app/reviewLinks";
/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { mpConfigured } from "@/lib/mp";
import { THEMES } from "@/lib/themes";
import NICHES from "@/lib/niches.json";

export const cfgId = (dbId: number) => "s" + dbId;
import { restringirBiblioteca } from "./model3d";
import { planState, max } from "./plano";
import { mePainel, meOn } from "@/lib/melhorenvio";
const PLAN_NAME: Record<string, string> = { gratis: "Teste grátis", essencial: "Essencial", profissional: "Max" };
export const PLAN_KEY: Record<string, string> = { "Grátis": "gratis", Essencial: "essencial", Max: "profissional", Profissional: "profissional" };

/** Loja antiga (sem config) → formato do app. */
export function configFromColumns(row: any, products: any[]): any {
  const th = THEMES[row.template as string];
  const food = th ? th.tipo === "comida" : /acai|hamb|pizz|bolo|doce|marmit|salgad|lanche|restaur|sorvet|cafe|padar|churras|comida|bebida|sushi|pastel|tapioc/i.test(String(row.segment ?? ""));
  const KT: Record<string, string> = { telefone: "Celular", cpf: "CPF", cnpj: "CNPJ", email: "E-mail", aleatoria: "Aleatória" };
  const cats: { id: string; n: string }[] = [];
  for (const p of products) { const n = p.category?.trim() || "Outros"; if (!cats.find((c) => c.n === n)) cats.push({ id: "c" + (cats.length + 1), n }); }
  return {
    nome: row.name, slug: row.slug, tipo: food ? "comida" : "produtos", segmento: (NICHES as Record<string, string>)[row.segment ?? ""] ?? row.segment ?? "", cidade: row.city ?? "", whatsapp: row.whatsapp ?? "",
    bio: row.description ?? "", template: th ? row.template : food ? "cardapio" : "vitrine", pal: row.palette ?? th?.pal ?? { p: "#E8A10C", a: "#1F1300", bg: "#FFF9EC", tx: "#231A07" },
    logo: { estilo: "selo", icone: food ? "panela" : "sacola", ...(row.logo_url ? { img: row.logo_url } : {}) },
    banner: row.banner_url ? { tipo: "foto", img: row.banner_url } : { tipo: "padrao" },
    plano: "Grátis", pausada: !row.is_open, horarios: { abre: "00:00", fecha: "23:59", dias: [0, 1, 2, 3, 4, 5, 6] }, agendamento: true, preparo: food ? "30–45 min" : "",
    entrega: {
      local: { on: !!row.allow_delivery, minimo: row.min_order_cents ?? 0, gratisAcima: 0, bairros: [{ n: (row.city || "Cidade").split(/[/-]/)[0].trim() + " (toda a cidade)", taxa: row.delivery_fee_cents ?? 0, tempo: "30–50 min" }] },
      brasil: { on: !!row.allow_shipping, conectado: false, transp: ["PAC", "SEDEX"], prazo: 1 },
      retirada: { on: !!row.allow_pickup, endereco: row.address ?? "", tempo: "30 min" },
    },
    pag: { mp: false, pixManual: row.receive_mode === "pix_key", dinheiro: !!row.accept_cash, cartaoEntrega: !!row.accept_card_on_delivery },
    receb: { modo: "chave", mpOk: false, auto: {}, chave: { tipo: KT[row.pix_key_type] ?? "Celular", v: row.pix_key ?? "", nome: row.pix_name ?? row.name } },
    cats, prods: products.map((p) => ({
      id: "p" + p.id, n: p.name, d: p.description ?? "", preco: p.price_cents, ...(p.promo_price_cents ? { promo: p.promo_price_cents } : {}),
      img: p.image_url ?? "", imgs: p.images?.length ? p.images : p.image_url ? [p.image_url] : [], cat: cats.find((c) => c.n === (p.category?.trim() || "Outros"))!.id,
      dest: !!p.is_featured, ativo: p.is_active !== false, grupos: [],
    })),
    rec: { cupons: { on: false, list: [] }, fid: { on: false, meta: 10, premio: "", min: 0, resg: {} }, aval: { on: true, list: [] }, mesa: { on: false, qtd: 8 }, comanda: { on: food, auto: false, imp: "Sem impressora (PDF no celular)", copias: 1, con: false }, som: { on: true, tipo: "campainha" } },
  };
}

/** Cada tipo de loja só usa as funções que servem para ele: cardápio não envia pelos Correios; vitrine não tem mesa nem montador. */
export function tipoNorm(c: any) {
  if (!c || typeof c !== "object") return c;
  if (c.tipo === "comida") {
    if (c.entrega?.brasil?.on) c.entrega = { ...c.entrega, brasil: { ...c.entrega.brasil, on: false } };
  } else if (c.tipo) {
    if (c.rec?.mesa?.on) c.rec = { ...c.rec, mesa: { ...c.rec.mesa, on: false } };
    if (c.pz?.on) c.pz = { ...c.pz, on: false };
    if (c.mt && typeof c.mt === "object") for (const k of Object.keys(c.mt)) if (c.mt[k]?.on) c.mt[k] = { ...c.mt[k], on: false };
  }
  return c;
}

/** Aplica o que só o servidor decide (plano, Mercado Pago, id) por cima do que o lojista salvou. */
export function withServerFields(cfg: any, row: any) {
  const c = tipoNorm({ ...cfg, id: cfgId(row.id), slug: row.slug });
  c.revision = row.updated_at;
  const P = planState({ ...row, config: cfg });
  c.max = max(row);
  c.plano = c.max ? "Max" : P.st === "pago" || P.st === "atrasado" ? "Essencial" : "Teste grátis";
  const sub = cfg.sub || {}, subOn = sub.status === "authorized";
  c.assin = { ...(cfg.assin || {}), status: P.st === "pago" ? "ok" : P.st, venc: P.venc || P.testeFim, testeFim: P.testeFim, metodo: subOn ? "cartao" : "pix", cartao: sub.cartao || "", subAmount: sub.amount || (subOn ? (sub.per === "anual" ? 39000 : 3900) : 0), subPlan: sub.plan || (subOn ? "essencial" : ""), subStatus: sub.status || "", periodo: subOn ? (sub.per || "mensal") : (cfg.assin?.periodo || "mensal"), hist: cfg.assin?.hist || [] };
  delete c.sub;
  delete c.pushSubs; // não enviar inscrições obsoletas ao navegador
  c.me = mePainel(cfg.me); /* o token do Melhor Envio nunca sai do servidor */
  c.entrega = { ...(cfg.entrega || {}) };
  if (c.entrega.brasil) c.entrega.brasil = { ...c.entrega.brasil, me: meOn(cfg), conectado: meOn(cfg) };
  const R = { ...(cfg.receb || { modo: "chave", auto: {}, chave: { tipo: "Celular", v: "", nome: "" } }) };
  R.mpOk = !!row.mp_access_token_enc && mpConfigured();
  if (R.modo === "mp" && !R.mpOk) R.modo = "chave";
  if (R.modo === "auto") R.modo = "chave";
  R.auto = R.auto || {};
  c.receb = R;
  c.pag = { ...(cfg.pag || {}), mp: R.modo === "mp" && R.mpOk, pixManual: !(R.modo === "mp" && R.mpOk) };
  return c;
}

/** O que vai para a vitrine pública (sem dados internos). */
export function publicConfig(cfg: any) {
  const c = tipoNorm(JSON.parse(JSON.stringify(cfg)));
  delete c.revision;
  delete c.operacao;
  delete c.food3dUsage;
  delete c.food3dWait;
  delete c.nicheSuggestions;
  delete c.nicheProfiles; // Preferências de configuração são apenas do painel.
  if (c.mt && typeof c.mt === "object") for (const model of Object.values(c.mt) as any[]) if (model && typeof model === "object") {
    if (model.bancada && Array.isArray(model.bancadaBackup?.etapas)) model.simples = { etapas: model.bancadaBackup.etapas };
    delete model.bancadaBackup;
  }
  if (c.max !== true || c.tipo !== "comida") delete c.bancadas;
  if (Array.isArray(c.prods)) {
    c.prods = c.prods.filter((p: any) => !p.nicheDraft || p.ativo !== false);
    for (const p of c.prods) { delete p.modelJob; delete p.custoCentavos; delete p.nicheDraft; }
  }
  if (c.marketing) {
    delete c.marketing.reviewRequest;
    const direct = directReviewLink(c.marketing.reviewUrl);
    const g = c.marketing.google;
    if (direct) c.marketing.reviewUrl = direct;
    else delete c.marketing.reviewUrl;
    delete c.marketing.google;
    if (direct && directReviewLink(g?.reviewUrl) === direct &&
        typeof g?.rating === "number" && g.rating >= 1 && g.rating <= 5 &&
        Number.isInteger(g.count) && g.count > 0) {
      c.marketing.google = { reviewUrl: direct, rating: g.rating, count: g.count };
    }
    if (Array.isArray(c.marketing.promos)) {
      const now = Date.now();
      c.marketing.promos = c.marketing.promos.filter((p: any) => p?.on === true && Date.parse(p.endsAt || "") > now);
      delete c.marketing.promo;
    }
  }
  if (c.rec?.cupons?.list) c.rec.cupons.list = c.rec.cupons.list.filter((x: any) => x.on && x.pub).map((x: any) => ({ ...x, usos: 0 }));
  if (c.rec?.fid) c.rec.fid.resg = {};
  restringirBiblioteca(c, c.plano === "Essencial" || c.max === true, c.max === true);
  if (!c.max) {
    // Preservar configurações no painel sem vender montagens incompletas após downgrade.
    if (c.mt) { delete c.mt.pizza; delete c.mt.sushi; }
    if (Array.isArray(c.prods)) c.prods = c.prods.filter((p:any)=>p.mt !== "pizza" && p.mt !== "sushi");
  }
  if (c.plano !== "Essencial" && !c.max) { /* no teste grátis, recursos do Essencial não aparecem para o cliente */
    if (c.mt) delete c.mt.sushi_base;
    if (Array.isArray(c.prods)) c.prods = c.prods.filter((p:any)=>p.mt !== "sushi_base");
    if (c.rec?.cupons) c.rec.cupons.list = [];
    if (c.rec?.fid) c.rec.fid.on = false;
    if (c.rec?.mesa) c.rec.mesa.on = false;
    if (c.lp) { c.lp.pixOff = 0; delete c.lp.promo; }
  }
  if (c.receb) c.receb = { modo: c.receb.modo, mpOk: c.receb.mpOk, auto: {}, chave: c.receb.modo === "chave" ? c.receb.chave : { tipo: "", v: "", nome: c.receb.chave?.nome || c.nome } };
  delete c.assin; delete c.drv; delete c.pushSubs; delete c.me; delete c.sub;
  return c;
}

/** Colunas do banco que acompanham a config (para relatórios, painel do dono e vitrine). */
export function columnsFromConfig(c: any) {
  const R = c.receb || {};
  const keyType: Record<string, string> = { Celular: "telefone", CPF: "cpf", CNPJ: "cnpj", "E-mail": "email", "Aleatória": "aleatoria" };
  let pixKey = String(R.chave?.v || "").trim();
  const kt = keyType[R.chave?.tipo] ?? "aleatoria";
  if (kt === "cpf" || kt === "cnpj") pixKey = pixKey.replace(/\D/g, "");
  if (kt === "telefone") { const d = pixKey.replace(/\D/g, ""); pixKey = d ? (d.startsWith("55") && d.length > 11 ? `+${d}` : `+55${d}`) : ""; }
  if (kt === "email") pixKey = pixKey.toLowerCase();
  return {
    name: String(c.nome || "Minha loja").slice(0, 80), description: String(c.bio || "").slice(0, 300) || null,
    whatsapp: String(c.whatsapp || "").replace(/\D/g, "").slice(0, 13) || null, city: String(c.cidade || "").slice(0, 60) || null,
    segment: String(c.segmento || "").slice(0, 60) || null, template: String(c.template || "vitrine").slice(0, 40), palette: c.pal ?? null,
    logo_url: typeof c.logo?.img === "string" && !c.logo.img.startsWith("data:") ? c.logo.img : null,
    banner_url: typeof c.banner?.img === "string" && !c.banner.img.startsWith("data:") ? c.banner.img : null,
    is_open: !c.pausada, allow_delivery: !!c.entrega?.local?.on, allow_pickup: !!c.entrega?.retirada?.on, allow_shipping: !!c.entrega?.brasil?.on,
    accept_cash: !!c.pag?.dinheiro, accept_card_on_delivery: !!c.pag?.cartaoEntrega,
    receive_mode: R.modo === "mp" && R.mpOk ? "mercado_pago" : pixKey ? "pix_key" : "none",
    pix_key_type: kt, pix_key: pixKey || null, pix_name: String(R.chave?.nome || c.nome || "").slice(0, 25) || null,
    pix_city: String(c.cidade || "").split(/[/-]/)[0].trim().slice(0, 15) || null, hours_text: c.horarios ? `${c.horarios.abre} às ${c.horarios.fecha}` : null,
    updated_at: new Date().toISOString(),
  };
}

/** Remove fotos em base64 (o app sobe as fotos para o armazenamento; base64 deixaria a config enorme). */
export function stripDataUrls(x: any): any {
  if (typeof x === "string") return x.startsWith("data:") && x.length > 2000 ? "" : x;
  if (Array.isArray(x)) return x.filter((v) => !(typeof v === "string" && v.startsWith("data:") && v.length > 2000)).map(stripDataUrls);
  if (x && typeof x === "object") { const o: any = {}; for (const k of Object.keys(x)) o[k] = stripDataUrls(x[k]); return o; }
  return x;
}
