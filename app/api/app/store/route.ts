/* eslint-disable @typescript-eslint/no-explicit-any */
import { essencial, max, recursosEssencial } from "@/lib/app/plano";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { lojaCookie } from "@/lib/curStore";
import { adminDb } from "@/lib/admin";
import { requireUser, requireStore, errorResponse, HttpError } from "@/lib/auth";
import { columnsFromConfig, stripDataUrls, tipoNorm, withServerFields } from "@/lib/app/store";
import { validaBiblioteca } from "@/lib/app/model3d";
import { isBancadaId, TIPOS_BANCADA } from "@/lib/app/bancadas";
import { normalizeItemHours } from "@/lib/app/itemHours";

const slugify = (s: string) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "minha-loja";
const RESERVED = new Set(["painel", "entrar", "loja", "pedido", "api", "app", "admin", "dono", "nova-senha", "img", "exemplo", "entregador", "caixa", "extrato"]);

const numberOrCenter = (value: unknown) => value == null || !Number.isFinite(Number(value))
  ? 50 : Math.max(0, Math.min(100, Math.round(Number(value))));
function frame(raw: any) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  return {
    x: numberOrCenter(raw.x), y: numberOrCenter(raw.y),
    fit: raw.fit === "contain" ? "contain" : "cover",
    shape: ["square", "round", "wide", "portrait"].includes(raw.shape) ? raw.shape : "",
  };
}
function storeCoverVideo(url: unknown, id: number): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || typeof url !== "string" || url.length > 500) return false;
  try {
    const u = new URL(url);
    return u.origin === new URL(base).origin && !u.username && !u.password && !u.search && !u.hash &&
      new RegExp(String.raw`^/storage/v1/object/public/public/lojas/${id}/[0-9]+-[a-f0-9]{8}\.(mp4|webm)$`).test(u.pathname);
  } catch { return false; }
}

function clean(cfg: any, storeId?: number) {
  if (!cfg || typeof cfg !== "object") throw new HttpError(400, "Dados inválidos.");
  const c = tipoNorm(stripDataUrls(cfg));
  c.turno = {
    prova: ["opcional","sem"].includes(cfg.turno?.prova) ? cfg.turno.prova : "obrigatorio",
    minutos: [5,10,15,30].includes(cfg.turno?.minutos) ? cfg.turno.minutos : 15,
    auto: cfg.turno?.auto === true
  };
  delete c.id; delete c.sub; delete c.max; delete c.recursosEssencial; delete c.plano; delete c.assin; delete c.revision; delete c.food3dUsage; delete c.food3dWait;
  delete c.operacao;
  delete c.mvIndicacao;
  if (c.nicheSuggestions !== true || c.tipo !== "comida") delete c.nicheSuggestions;
  if (c.logo?.frame) c.logo.frame = frame(c.logo.frame);
  if (c.banner && typeof c.banner === "object") {
    if (c.banner.frame) c.banner.frame = frame(c.banner.frame);
    if (c.banner.video && (!storeId || !storeCoverVideo(c.banner.video, storeId))) throw new HttpError(400, "Envie um vídeo pelo painel desta loja.");
    if (c.banner.tipo === "video" && !c.banner.video) c.banner.tipo = c.banner.img ? "foto" : "padrao";
  }
  if (c.rec?.fid && typeof c.rec.fid === "object") {
    for (const key of ["sealImage", "rewardImage"]) {
      const raw = c.rec.fid[key];
      if (raw === undefined) continue;
      let allowed = false;
      if (typeof raw === "string" && raw.length <= 500 && process.env.NEXT_PUBLIC_SUPABASE_URL) {
        try {
          const url = new URL(raw);
          allowed = url.protocol === "https:" && url.origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin && !url.username && !url.password && !url.hash && !url.search && !!storeId && new RegExp(String.raw`^/storage/v1/object/public/public/lojas/${storeId}/[0-9]+-[a-f0-9]{8}\.(jpg|png|webp)$`).test(url.pathname);
        } catch {}
      }
      if (!allowed) delete c.rec.fid[key];
    }
  }
  delete c.pushSubs; // inscrições antigas; avisos agora são só internos
  if(c.unidades!==undefined){
    if(!Array.isArray(c.unidades)||c.unidades.length>10)throw new HttpError(400,"Cadastre até 10 pontos de retirada.");
    const ids=new Set<string>();
    c.unidades=c.unidades.map((u:any)=>{const id=String(u.id||"").slice(0,30),nome=String(u.nome||"").trim().slice(0,60),endereco=String(u.endereco||"").trim().slice(0,180);
      if(!/^[a-z0-9-]{2,30}$/i.test(id)||ids.has(id)||nome.length<2||endereco.length<8)throw new HttpError(400,"Confira os pontos de retirada.");
      ids.add(id);return{id,nome,endereco,ativa:u.ativa!==false};});
  }
  if (Array.isArray(c.nicheProfiles) && c.tipo === "comida") {
    c.nicheProfiles = [...new Set(c.nicheProfiles.filter((v: unknown) => typeof v === "string" && /^[a-z][a-z0-9-]{1,49}$/.test(v)))].slice(0, 4);
  } else delete c.nicheProfiles;
  if (Array.isArray(c.prods)) for (const p of c.prods) {
    delete p.modelJob;
    if (p.mediaFrames && typeof p.mediaFrames === "object") {
      const card = frame(p.mediaFrames.card), detail = frame(p.mediaFrames.detail);
      if (card || detail) p.mediaFrames = { card, detail };
      else delete p.mediaFrames;
    } else delete p.mediaFrames;
    if (c.tipo === "comida" && p.itemHours?.on === true) {
      const hours = normalizeItemHours(p.itemHours);
      if (!hours) throw new HttpError(400, "Selecione os dias e dois horários diferentes para a disponibilidade do item.");
      p.itemHours = hours;
    } else delete p.itemHours;
    p.custoCentavos=Math.max(0,Math.min(100000000,Math.round(Number(p.custoCentavos)||0)));
    p.porPeso=!!p.porPeso&&c.tipo==="comida"&&!(p.vars||[]).length&&!p.mt&&!(p.pz||[]).length;
    p.passoGramas=[50,100,250,500].includes(Number(p.passoGramas))?Number(p.passoGramas):100;
    if(p.promoAgenda){const a=p.promoAgenda;p.promoAgenda={
      on:!!a.on,dias:[...new Set<number>((Array.isArray(a.dias)?a.dias:[]).map(Number).filter((x:number)=>Number.isInteger(x)&&x>=0&&x<=6))],
      inicio:/^([01]\d|2[0-3]):[0-5]\d$/.test(a.inicio)?a.inicio:"10:00",
      fim:/^([01]\d|2[0-3]):[0-5]\d$/.test(a.fim)?a.fim:"18:00"
    };}
    for (const field of ["modelWidthCm", "modelHeightCm"]) {
      const value = Number(p[field]);
      if (!Number.isFinite(value) || value <= 0 || value > 300) delete p[field];
      else p[field] = Math.round(value * 10) / 10;
    }
  }
  // Apenas a rota autenticada que consulta o Google grava a nota e o link verificados.
  if (c.marketing && typeof c.marketing === "object" && !Array.isArray(c.marketing)) {
    delete c.marketing.google;
    delete c.marketing.reviewRequest;
    if (Array.isArray(c.marketing.promos)) {
      const iso = (raw: unknown) => {
        const ms = typeof raw === "string" && raw.length <= 32 ? Date.parse(raw) : NaN;
        return Number.isFinite(ms) ? new Date(ms).toISOString() : "";
      };
      const hex = (raw: unknown, fallback: string) => typeof raw === "string" && /^#[0-9a-f]{6}$/i.test(raw) ? raw : fallback;
      if (c.marketing.promos.length > 20) throw new HttpError(400, "Cadastre até 20 campanhas com temporizador.");
      c.marketing.promos = c.marketing.promos.filter((promo: any) => promo && typeof promo === "object").map((promo: any, idx: number) => ({
        id: typeof promo.id === "string" && /^[a-z0-9-]{1,24}$/i.test(promo.id) ? promo.id : `of-${idx + 1}`,
        on: promo.on === true, product: String(promo.product ?? "").slice(0, 80),
        title: String(promo.title ?? "").trim().slice(0, 80), subtitle: String(promo.subtitle ?? "").trim().slice(0, 160),
        startsAt: iso(promo.startsAt), endsAt: iso(promo.endsAt),
        bg: hex(promo.bg, "#19264A"), fg: hex(promo.fg, "#FFFFFF"), accent: hex(promo.accent, "#FFD166"),
      }));
      delete c.marketing.promo;
    } else delete c.marketing.promos;
  } else delete c.marketing;
  if (!Number.isInteger(c.freteBanner) || c.freteBanner < 1 || c.freteBanner > 11) delete c.freteBanner;
  if (JSON.stringify(c).length > 900_000) throw new HttpError(400, "A loja ficou grande demais. Use menos fotos.");
  return c;
}

function cleanBancadas(dict:any) {
  const safe:Record<string,any> = {};
  for (const k of TIPOS_BANCADA) {
    const m = dict?.[k];
    if (!m || m.bancada !== true || !Array.isArray(m.etapas) || !m.etapas.length || m.etapas.length > 7) continue;
    const etap = m.etapas.filter((e:any) => e && /^[a-z0-9]{1,12}$/.test(e.id) && Array.isArray(e.ops) && e.ops.length).map((e:any) => ({
      id:e.id, n:String(e.n || "").slice(0,42), min:Math.max(0,Math.min(144,Math.floor(Number(e.min)||0))),
      max:Math.max(1,Math.min(e.id==="sides"?4:144,Math.floor(Number(e.max)||1))), free:0, repeat:e.repeat===true,
      ops:e.ops.slice(0,180).filter((o:any)=>o && typeof o.r==="string" && /^[a-z0-9:]{1,24}$/.test(o.r)).map((o:any)=>({r:o.r,n:String(o.n||"").slice(0,90),p:Math.max(0,Math.min(100000000,Math.round(Number(o.p)||0))),off:o.off===true,img:""})),
    }));
    const expected = k==="burger"?["bread","fill","sauces","sides"]:k==="pizza"?["size","crust","sauce","q0","q1","q2","q3"]:["pieces","extras","temakis","tops"];
    if (etap.map((e:any)=>e.id).join(",") !== expected.join(",") || etap.some((e:any)=>!e.ops.length || new Set(e.ops.map((o:any)=>o.r)).size!==e.ops.length)) throw new HttpError(400,"O catálogo da bancada é inválido. Reabra o painel.");
    const limit = k === "burger" ? 15 : 10;
    const validHex = (v:unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
    safe[k] = {
      ...(m.cardSize === "ultra" || m.cardSize === "compact" ? { cardSize:m.cardSize } : {}),
      ...(Number.isInteger(m.cardPattern) && m.cardPattern >= 0 && m.cardPattern < limit ? { cardPattern:m.cardPattern } : {}),
      ...(validHex(m.cardBackground) ? { cardBackground:m.cardBackground.toLowerCase() } : {}),
      ...(validHex(m.cardButton) ? { cardButton:m.cardButton.toLowerCase() } : {}),
      ...(validHex(m.accent)?{accent:m.accent}:{}),...(validHex(m.surface)?{surface:m.surface}:{}),font:["rounded","serif","sans"].includes(m.font)?m.font:"sans",shape:m.shape==="square"?"square":"round",
      edition:m.edition==="max"?"max":"essential",on:m.on===true,bancada:true,classic:false,etapas:etap,bancadaBase:Math.max(0,Math.min(100000000,Math.round(Number(m.bancadaBase)||0))),bancadaTema:Math.max(0,Math.min(k==="sushi"?7:3,Math.floor(Number(m.bancadaTema)||0))),bancadaBandeja:["r0","t0","t1","t2","t3","t4","t5"].includes(m.bancadaBandeja)?m.bancadaBandeja:"r0",bancadaPecas:[4,8,12,16,20,24].includes(+m.bancadaPecas)?+m.bancadaPecas:8,bancadaModo:["combo","unit","group"].includes(m.bancadaModo)?m.bancadaModo:"combo"};
  }
  return safe;
}
const menusEssencial=new Set(["limpo-roxo", "limpo-bistro", "limpo-jardim", "limpo-feira", "limpo-caderno", "limpo-mar", "limpo-vila", "limpo-urbano", "limpo-casa", "limpo-linha", "xc-frame-num-ov-0", "xc-strip-chips-thumb-0", "xc-big-chips-v-0", "xc-center-tile-min-0", "xc-collage-tile-row-0", "xc-center-sq-thumb-0", "xc-card-circ-plate-0", "xc-frame-sq-plate-0", "xc-big-hcard-v-0", "xc-full-tile-min-0", "xc-split-sq-row-1", "xc-card-sq-min-1", "xc-full-chips-ov-1", "xc-strip-hcard-row-1", "xc-split-hcard-plate-1", "xc-full-circ-ov-1", "xc-card-chips-row-1", "xc-split-tile-thumb-1", "xc-big-num-plate-1", "xc-split-tile-big-1", "xc-strip-chips-row-2", "xc-strip-hcard-plate-2", "xc-split-circ-row-2", "xc-split-num-thumb-2", "xc-full-circ-plate-2", "xc-full-num-thumb-2", "xc-center-tile-v-2", "xc-card-sq-ov-2", "xc-circle-tile-v-2", "xc-circle-sq-row-2", "xc-frame-chips-min-3", "xc-full-num-row-3", "xc-frame-hcard-min-3", "xc-split-num-min-3", "xc-full-hcard-ov-3", "xc-strip-chips-plate-3", "xc-center-num-plate-3", "xc-collage-hcard-ov-3", "xc-collage-chips-min-3", "xc-card-chips-big-3", "xc-strip-chips-v-4", "xc-circle-num-plate-4", "xc-big-sq-min-4", "xc-frame-sq-min-4", "xc-center-chips-thumb-4", "xc-frame-num-v-4", "xc-big-tile-thumb-4", "xc-frame-circ-row-4", "xc-circle-chips-big-4", "xc-split-circ-plate-4", "xc-big-hcard-min-5", "xc-collage-hcard-big-5", "xc-frame-hcard-big-5", "xc-strip-tile-min-5", "xc-strip-num-v-5", "xc-strip-hcard-ov-5", "xc-frame-tile-big-5", "xc-card-tile-thumb-5", "xc-full-chips-row-5", "xc-split-circ-big-5", "xc-full-circ-thumb-6", "xc-collage-chips-row-6", "xc-big-num-big-6", "xc-strip-num-thumb-6", "xc-center-hcard-plate-6", "xc-full-tile-big-6", "xc-frame-circ-big-6", "xc-collage-circ-v-6", "xc-collage-chips-thumb-6", "xc-full-num-plate-6", "xc-center-chips-ov-7", "xc-circle-num-v-7", "xc-center-hcard-thumb-7", "xc-big-circ-thumb-7", "xc-card-hcard-min-7", "xc-full-chips-min-7", "xc-full-num-big-7", "xc-full-hcard-plate-7", "xc-collage-tile-v-7", "xc-big-hcard-row-7"]);
function validarRecursos(c:any, row:any) {
  const temMax = !!row && max(row);
  if (!Number.isInteger(c.menuFont) || c.menuFont<0 || c.menuFont>=12) delete c.menuFont;
  if (!temMax && c.tipo==="comida" && c.template!==row?.config?.template && !menusEssencial.has(c.template)) {
    if (row && c.tipo===row.config?.tipo && /^xc-/.test(c.template)) throw new HttpError(403,"Este modelo faz parte do Max.");
    c.template="limpo-roxo";
  }
  if(c.bancadas?.sushi?.on && !row?.config?.bancadas?.sushi?.on && !row?.config?.mt?.sushi?.on)delete c.bancadas.sushi;
  if(c.mt?.sushi?.on && !row?.config?.mt?.sushi?.on)delete c.mt.sushi;
  if (row && recursosEssencial(row) && c.tipo === "comida") { if (c.bancadas) c.bancadas = cleanBancadas(c.bancadas); }
  else if (row?.config?.bancadas) c.bancadas = row.config.bancadas;
  else delete c.bancadas;
  if(!temMax && c.bancadas)for(const m of Object.values(c.bancadas) as any[])m.edition="essential";
  const erro = validaBiblioteca(c, row, recursosEssencial(row), temMax);
  if (erro) throw new HttpError(403, erro);
  if (!temMax) {
    for (const key of ["sushi", "pizza"]) {
      const anterior = row?.config?.mt?.[key];
      if (c.mt?.[key] && !anterior) throw new HttpError(403,"Esse montador está disponível no Max.");
      if (anterior && c.mt?.[key]) c.mt[key] = anterior;
    }
    for (const item of c.prods || []) {
      if (["pizza","sushi"].includes(item.mt) && !row?.config?.prods?.some((p:any)=>p.id===item.id && p.mt===item.mt))
        throw new HttpError(403,"Esse montador está disponível no Max.");
    }
  }
}
async function freeSlug(db: any, wanted: string, selfId?: number) {
  const base = slugify(wanted); let slug = RESERVED.has(base) ? `${base}-loja` : base;
  for (let i = 2; i < 60; i++) {
    const { data } = await db.from("stores").select("id").eq("slug", slug).maybeSingle();
    if (!data || data.id === selfId) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now() % 100000}`;
}

// Criar a loja (fim do cadastro guiado)
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const db = adminDb();
    const { config } = await req.json();
    const { data: has } = await db.from("stores").select("id").eq("owner_id", user.id);
    if (has?.length) throw new HttpError(400, "Você já tem uma loja.");
    const c = clean(config);
    validarRecursos(c, null);
    if (c.tipo !== "comida" && c.tipo !== "produtos") throw new HttpError(400, "Escolha entre Loja e Delivery para continuar.");
    if (String(c.nome || "").trim().length < 2) throw new HttpError(400, "Digite o nome da loja.");
    const slug = await freeSlug(db, c.slug || c.nome);
    c.slug = slug; c.plano = "Teste grátis"; c.criadoEm = Date.now(); c.receb = { ...(c.receb || {}), mpOk: false };
    const visita=(await cookies()).get("mv_ref")?.value;
    let codigo=String(config?.codigoParceiro||"").trim().toUpperCase();
    delete c.codigoParceiro;
    if(visita){
      const {data}=await db.from("mv_visitas").select("codigo").eq("id",visita).gt("criado",new Date(Date.now()-2592000000).toISOString()).maybeSingle();
      if(data)codigo=data.codigo;
    }
    if(codigo){
      const {data:p}=await db.from("mv_parceiros").select("titular").eq("codigo",codigo).eq("estado","ativo").maybeSingle();
      if(p&&p.titular!==user.id)c.mvIndicacao=codigo;
      else if(!visita)throw new HttpError(400,"Código de indicação inválido.");
    }
    const { data: row, error } = await db.from("stores").insert({ owner_id: user.id, slug, config: c, ...columnsFromConfig(c) }).select("*").single();
    if (error) throw error;
    const res = NextResponse.json({ store: withServerFields(c, row) });
    res.cookies.set(lojaCookie(row.id));res.cookies.delete("mv_ref");
    return res;
  } catch (e) { return errorResponse(e); }
}

// Salvar alterações do painel
export async function PUT(req: Request) {
  try {
    const { store: row, db } = await requireStore();
    const { config } = await req.json();
    if (!config?.revision || config.revision !== row.updated_at) throw new HttpError(409, "A loja mudou em outra tela ou recebeu pedidos. Atualize o painel e confira antes de salvar.");
    const c = clean(config, row.id);
    validarRecursos(c, row);
    const patch: any = {};
    if (c.slug && slugify(c.slug) !== row.slug) { patch.slug = await freeSlug(db, c.slug, row.id); }
    c.slug = patch.slug ?? row.slug;
    c.receb = { ...(c.receb || {}), mpOk: !!row.mp_access_token_enc };
    c.drv = row.config?.drv ?? undefined; // o link do entregador só o servidor cria
    c.criadoEm = row.config?.criadoEm ?? c.criadoEm; // quem decide o início do teste é o servidor
    c.me = row.config?.me ?? undefined; // Melhor Envio: só pela rota própria
    c.sub = row.config?.sub ?? undefined; // assinatura no cartão: só o servidor
    c.food3dUsage = row.config?.food3dUsage ?? undefined;
    c.food3dWait = row.config?.food3dWait ?? undefined;
    if (Array.isArray(c.prods)) for (const p of c.prods) {
      const previous = row.config?.prods?.find((x: any) => x.id === p.id);
      if (previous?.modelJob) p.modelJob = previous.modelJob;
    }
    if (c.marketing && c.marketing.mapsUrl === row.config?.marketing?.mapsUrl && row.config?.marketing?.google) {
      c.marketing.google = row.config.marketing.google;
    }
    if (c.marketing && row.config?.marketing?.reviewRequest) c.marketing.reviewRequest = row.config.marketing.reviewRequest;
    // limite de produtos no teste grátis
    if (!recursosEssencial(row)) {
      const n = (c.prods || []).length, before = (row.config?.prods || []).length;
      if (n > 15 && n > before) throw new HttpError(400, "Reative o plano para adicionar produtos.");
    }
    const { data, error } = await db.from("stores").update({ config: c, ...columnsFromConfig(c), ...patch }).eq("id", row.id).eq("updated_at", config.revision).select("*").maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(409, "A loja mudou enquanto você salvava. Atualize o painel e tente novamente.");
    return NextResponse.json({ store: withServerFields(c, data) });
  } catch (e) { return errorResponse(e); }
}

