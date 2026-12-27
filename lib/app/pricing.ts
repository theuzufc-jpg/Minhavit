import { configEssencial } from "./plano";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { meOn, lerCotacao } from "@/lib/melhorenvio";
import { precoMontado } from "@/lib/app/montar";
import { isBancadaId, produtoBancada } from "@/lib/app/bancadas";
import { deliveryPaymentDecision } from "@/lib/app/deliveryPayment";
import { itemOrderable } from "@/lib/app/itemHours";
// Recalcula no servidor tudo o que o cliente montou na vitrine (preço, adicionais, frete, cupom).
// Espelha a lógica do app (loja.js / v3.js / v6.js) para o total nunca depender do navegador.

export type CartLine = { pid: string; qtd: number; sel?: Record<string, Record<string, number>>; v?: number | null; obs?: string; gramas?: number };
export type Ck = {
  nome?: string; tel?: string; modo?: string; bairro?: number | string; end?: string; ref?: string; cep?: string; quote?: number;
  pag?: string; troco?: string; agendar?: string; cupom?: string; mesa?: number;
  bairroTxt?: string; lat?: number; lng?: number; kmRua?: number | null; encData?: string; encHora?: string; presente?: string;
  unidade?: string; observacao?: string; nascimento?: string;
};

/** Distância em km entre dois pontos (linha reta, com um acréscimo para o caminho pelas ruas). */
export function kmEntre(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, r = (x: number) => (x * Math.PI) / 180;
  const dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.3 * 10) / 10;
}
/** Taxa de entrega na cidade: por bairro, fixa ou por distância. */
export function taxaLocal(s: any, ck: Ck): { taxa: number; bairro: string; tempo: string; km?: number } | { error: string } {
  const L = s.entrega?.local || {}, modo = L.taxaModo || "bairro";
  if (modo === "fixa") return { taxa: Number(L.fixa ?? (L.bairros?.[0]?.taxa || 0)) || 0, bairro: String(ck.bairroTxt || "").slice(0, 80), tempo: L.tempo || L.bairros?.[0]?.tempo || "" };
  if (modo === "distancia") {
    const g = s.geo, D = L.dist || {};
    if (!g || typeof g.lat !== "number") return { error: "A loja ainda não marcou o endereço dela. Escolha retirada ou fale com a loja." };
    const lat = Number(ck.lat), lng = Number(ck.lng);
    if (!isFinite(lat) || !isFinite(lng) || (!lat && !lng)) return { error: "Toque em “Usar minha localização” para calcular a taxa de entrega." };
    const km = typeof ck.kmRua === "number" && ck.kmRua > 0 ? ck.kmRua : kmEntre(g, { lat, lng });
    if (D.raio && km > Number(D.raio)) return { error: "Seu endereço fica a " + km.toFixed(1).replace(".", ",") + " km. A loja entrega até " + D.raio + " km." };
    const taxa = Math.round((Number(D.base) || 0) + Math.max(0, km - (Number(D.ate) || 0)) * (Number(D.km) || 0));
    return { taxa, bairro: String(ck.bairroTxt || "").slice(0, 80), tempo: L.tempo || "", km };
  }
  const b = (L.bairros || [])[Number(ck.bairro)];
  if (!b) return { error: "Escolha o seu bairro." };
  return { taxa: b.taxa || 0, bairro: b.n, tempo: b.tempo || "" };
}

const brl = (c: number) => "R$ " + (c / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const toMin = (h: string) => { const [a, b] = String(h || "0:0").split(":"); return +a * 60 + +b; };
/** Recalcula promoções no servidor no fuso da loja, inclusive após a meia-noite. */
export function priceForProduct(p: any, date = new Date()) {
  const base=Math.max(0,Math.round(Number(p.preco)||0)),promo=Math.round(Number(p.promo)||0),sc=p.promoAgenda;
  if(!(promo>0&&promo<base))return base;
  if(!sc?.on)return promo;
  const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"America/Bahia",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date);
  const find=(k:string)=>parts.find(x=>x.type===k)?.value||"";
  const days:Record<string,number>={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6},day=days[find("weekday")],hm=find("hour")+":"+find("minute");
  if(!Array.isArray(sc.dias)||!/^\d\d:\d\d$/.test(sc.inicio)||!/^\d\d:\d\d$/.test(sc.fim))return base;
  if(sc.inicio<=sc.fim)return sc.dias.includes(day)&&hm>=sc.inicio&&hm<sc.fim?promo:base;
  return sc.dias.includes(day)&&hm>=sc.inicio||sc.dias.includes((day+6)%7)&&hm<sc.fim?promo:base;
}

export function nowBahia() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Bahia" }));
  return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
}
export function isOpenCfg(s: any) {
  if (s.pausada) return false;
  const h = s.horarios || { dias: [0, 1, 2, 3, 4, 5, 6], abre: "00:00", fecha: "23:59" };
  const { day, min } = nowBahia();
  const a = toMin(h.abre), f = toMin(h.fecha), dias = h.dias || [];
  if (f < a) return (dias.indexOf(day) >= 0 && min >= a) || (dias.indexOf((day + 6) % 7) >= 0 && min <= f); /* passa da meia-noite */
  if (dias.indexOf(day) < 0) return false;
  return min >= a && min <= f;
}
export function quotes(s: any, cep: string) {
  const d = parseInt(String(cep).replace(/\D/g, "").slice(0, 2) || "44", 10), far = Math.abs(d - 44);
  const base: Record<string, [number, number]> = { PAC: [1690, 5], SEDEX: [2190, 2], Jadlog: [1580, 3], Loggi: [1870, 2] };
  return ((s.entrega?.brasil?.transp) || []).map((t: string) => { const b = base[t] || [1990, 4]; return { t, v: b[0] + far * 70, prazo: b[1] + Math.round(far / 6) + " dias úteis" }; });
}
export function findCoupon(s: any, cod?: string) {
  const R = s.rec?.cupons; if (!R?.on || !cod) return null;
  return (R.list || []).find((c: any) => c.on && c.cod === String(cod).trim().toUpperCase()) || null;
}

export function priceOrder(s: any, cart: CartLine[], ck: Ck, opts: { mpOk: boolean; table?: number }) {
  const fail = (m: string) => ({ error: m }) as const;
  if (!Array.isArray(cart) || !cart.length || cart.length > 60) return fail("Sua sacola está vazia.");
  const nome = String(ck.nome ?? (opts.table ? "Mesa " + opts.table : "")).trim().slice(0, 80), tel = String(ck.tel ?? "").trim().slice(0, 30);
  if (!opts.table && (nome.length < 2 || tel.replace(/\D/g, "").length < 10)) return fail("Preencha seu nome e WhatsApp.");
  const prods: any[] = s.prods || [];
  const placedAt = new Date();
  const itens: any[] = []; const stock: { pid: string; v: number; qtd: number }[] = [];
  for (const line of cart) {
    const bancada = isBancadaId(line.pid);
    const p = bancada ? produtoBancada(s, line.pid) : prods.find((x) => x.id === line.pid);
    if (!p || p.ativo === false) return fail("Um item da sacola não está mais disponível. Atualize a página.");
    if (!itemOrderable(p.itemHours, placedAt)) return fail(`“${p.n}” está fora do horário para pedidos. Retire o item da sacola.`);
    const qtd = Math.max(1, Math.min(99, Math.floor(Number(line.qtd) || 1)));
    if ((p.mt === "sushi" || p.mt === "pizza") && !configEssencial(s)) return fail("Montagem indisponível. Atualize o cardápio.");
    if ((bancada || (p.mt && s.mt?.[p.mt]?.on && s.tipo === "comida")) && (!(line.sel as any)?.mt || (line.sel as any)?.pz)) return fail("Complete a montagem de " + p.n + ".");
    const Z = s.pz; const pzSel = (line.sel as any)?.pz;
    if (Z?.on && s.tipo === "comida" && Array.isArray(p.pz) && pzSel) {
      /* montador de pizza: tamanho, até N sabores (cobra o mais caro) e borda */
      const tams: any[] = Z.tams || []; const t = Math.floor(Number(pzSel.t)); const tam = tams[t];
      if (!tam) return fail(`Escolha o tamanho de ${p.n}.`);
      const maxS = Math.max(1, Math.min(4, Math.floor(Number(Z.max) || 2)));
      const ids: string[] = [p.id].concat(Array.isArray(pzSel.s) ? pzSel.s.map(String) : []).slice(0, maxS);
      const sabs = ids.map((id) => prods.find((x) => x.id === id && x.ativo !== false && Array.isArray(x.pz)));
      if (sabs.some((x) => !x)) return fail("Um sabor da pizza não está mais disponível. Atualize a página.");
      if (sabs.some((x) => !itemOrderable(x.itemHours, placedAt))) return fail("Um sabor da pizza está fora do horário para pedidos. Escolha outro sabor.");
      const precos = sabs.map((x: any) => Math.round(Number(x.pz[t]) || 0));
      if (precos.some((v) => v <= 0)) return fail(`Um dos sabores não tem o tamanho ${tam.n}.`);
      const preco = Z.cobra === "media" ? Math.round(precos.reduce((a, v) => a + v, 0) / precos.length) : Math.max(...precos);
      const ops: string[] = ["Tamanho " + tam.n + (tam.f ? ` (${tam.f} fatias)` : "")];
      if (sabs.length > 1) ops.push(sabs.map((x: any) => (sabs.length === 2 ? "½ " : `1/${sabs.length} `) + x.n).join(" + "));
      let extra = 0; const bi = pzSel.b == null || pzSel.b === "" ? -1 : Math.floor(Number(pzSel.b)); const bd = (Z.bordas || [])[bi];
      if (bi >= 0 && !bd) return fail("Essa borda não está mais disponível.");
      if (bd) { extra = Math.max(0, Math.round(Number(bd.p) || 0)); ops.push("Borda " + bd.n + (extra ? " (+" + brl(extra) + ")" : "")); }
      itens.push({ pid: p.id, n: sabs.length > 1 ? "Pizza " + tam.n + " · " + sabs.length + " sabores" : p.n, img: p.img, qtd, preco, extra, ops, obs: String(line.obs ?? "").slice(0, 200), sel: { pz: { t, s: ids.slice(1), b: bd ? bi : null } }, v: null });
      continue;
    }
    const mtSel = (line.sel as any)?.mt;
    if (bancada && !mtSel) return fail("Monte o item antes de adicionar.");
    if (mtSel && p.mt && s.tipo === "comida") {
      /* montador (hambúrguer, açaí, marmita, poke, salada): item + opções de cada etapa */
      const R = precoMontado(s, p, mtSel);
      if ("error" in R) return fail(R.error);
      itens.push({ pid: p.id, n: p.n, img: p.img, qtd, preco: priceForProduct(p), extra: R.extra, ops: R.ops, obs: String(line.obs ?? "").slice(0, 200), sel: { mt: R.sel }, v: null });
      continue;
    }
    const ops: string[] = []; let extra = 0;
    (p.grupos || []).forEach((g: any, gi: number) => {
      const sel = (line.sel || {})[gi] || {}; let tot = 0;
      Object.keys(sel).forEach((k) => {
        const n = Math.max(0, Math.floor(Number(sel[k]) || 0)); const o = g.ops?.[+k]; if (!n || !o) return;
        tot += n; extra += (o.p || 0) * n; ops.push((n > 1 ? n + "× " : "") + o.n + (o.p ? " (+" + brl(o.p) + ")" : ""));
      });
      if (tot > (g.max || 99)) throw new Error(`Em "${g.n}" escolha no máximo ${g.max}.`);
      if (tot < (g.obrig ? Math.max(1, g.min || 1) : g.min || 0)) throw new Error(`Escolha uma opção em "${g.n}" (${p.n}).`);
    });
    if (p.vars && p.vars.length) {
      const vi = Number(line.v); const v = p.vars[vi];
      if (!v) return fail(`Escolha o tamanho de ${p.n}.`);
      if ((v.est ?? 0) < qtd) return fail(v.est > 0 ? `Só temos ${v.est} de ${p.n} (${v.n}).` : `${p.n} (${v.n}) esgotou.`);
      ops.unshift((p.vars[0].n.match(/^\d/) ? "Aro " : "Tamanho ") + v.n);
      stock.push({ pid: p.id, v: vi, qtd });
    }
    let preco=priceForProduct(p),gramas:number|undefined;
    if(p.porPeso){
      gramas=Number(line.gramas);
      const step=Number(p.passoGramas)||100;
      if(!Number.isInteger(gramas)||gramas<step||gramas>10000||gramas%step!==0||qtd!==1||(p.vars||[]).length)
        return fail(`Escolha o peso de ${p.n} em passos de ${step} g (até 10 kg).`);
      preco=Math.round(preco*gramas/1000);
      ops.unshift(`${gramas} g · preço por kg`);
    }
    itens.push({ pid: p.id, n: p.n, img: p.img, qtd, preco, extra, ops, obs: String(line.obs ?? "").slice(0, 200), sel: line.sel || {}, v: line.v ?? null,...(gramas?{gramas}:{}) });
  }
  const sub = itens.reduce((a, i) => a + (i.preco + i.extra) * i.qtd, 0);
  const e = s.entrega || {}; const food = s.tipo === "comida";
  const mesaOn = !!(opts.table && s.rec?.mesa?.on && food);
  if ((ck.mesa || ck.pag === "comanda") && !mesaOn) return fail("Confirme a comanda da mesa.");
  let modo = mesaOn ? "retirada" : String(ck.modo || "");
  let fr = 0; let entrega: any;
  if (modo === "local") {
    if (!e.local?.on) return fail("Esta loja não faz entrega.");
    const tx = taxaLocal(s, ck);
    if ("error" in tx) return fail(tx.error);
    if (!String(ck.end || "").trim()) return fail("Informe a rua e o número.");
    if (e.local.minimo && sub < e.local.minimo) return fail("O pedido mínimo para entrega é " + brl(e.local.minimo) + ".");
    fr = tx.taxa; if (e.local.gratisAcima && sub >= e.local.gratisAcima) fr = 0;
    const lat = Number(ck.lat), lng = Number(ck.lng), geo = isFinite(lat) && isFinite(lng) && (lat || lng);
    entrega = { tipo: "local", bairro: tx.bairro, end: String(ck.end).slice(0, 240), ref: String(ck.ref || "").slice(0, 200), tempo: tx.tempo,
      ...(geo ? { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6, mapa: `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}` } : {}),
      ...(tx.km != null ? { km: tx.km } : {}) };
  } else if (modo === "brasil") {
    if (!e.brasil?.on || food) return fail("Esta loja não envia para outras cidades.");
    const k: any = ck;
    if (meOn(s)) { /* frete real do Melhor Envio: o preço vem do selo assinado pelo servidor */
      const q = k.meq ? lerCotacao(k.meq, s.slug, String(ck.cep || "")) : null;
      if (!q) return fail("Calcule o frete pelo CEP de novo e escolha a transportadora.");
      const t = (x: unknown, n: number) => String(x ?? "").trim().slice(0, n);
      const cpf = String(k.cpf || "").replace(/\D/g, "");
      if (cpf.length !== 11 && cpf.length !== 14) return fail("Informe o CPF de quem vai receber. Ele vai na etiqueta dos Correios.");
      if (!t(k.rua, 1) || !t(k.num, 1) || !t(k.cidade, 1) || t(k.uf, 2).length !== 2) return fail("Preencha rua, número, cidade e UF do endereço.");
      const dest = { cpf, rua: t(k.rua, 120), num: t(k.num, 12), comp: t(k.comp, 60), bairro: t(k.bairroTxt ?? k.bairro, 80), cidade: t(k.cidade, 80), uf: t(k.uf, 2).toUpperCase() };
      fr = q.v; entrega = { tipo: "brasil", cep: String(ck.cep).slice(0, 12), end: [dest.rua + ", " + dest.num, dest.comp, dest.bairro, dest.cidade + "/" + dest.uf].filter(Boolean).join(" · "), transp: q.t, prazo: q.prazo, cidade: dest.cidade + "/" + dest.uf, svc: q.svc, dest };
    } else {
    const qs = quotes(s, String(ck.cep || "")); const q = qs[Number(ck.quote)];
    if (!q || !String(ck.end || "").trim()) return fail("Calcule o frete pelo CEP, escolha a transportadora e informe o endereço.");
    fr = q.v; entrega = { tipo: "brasil", cep: String(ck.cep).slice(0, 12), end: String(ck.end).slice(0, 200), transp: q.t, prazo: q.prazo, cidade: "" };
    }
  } else if (modo === "retirada") {
    if (!mesaOn && !e.retirada?.on) return fail("Esta loja não tem retirada.");
    const units=Array.isArray(s.unidades)?s.unidades.filter((u:any)=>u.ativa!==false):[];
    const unit=units.find((u:any)=>u.id===ck.unidade);
    if(!mesaOn&&units.length&&!unit)return fail("Escolha o local de retirada.");
    entrega=mesaOn?{tipo:"retirada",mesa:opts.table}:unit?{tipo:"retirada",unidade:unit.id,nomeUnidade:unit.nome,enderecoUnidade:unit.endereco}:{tipo:"retirada"};
  } else return fail("Escolha como quer receber.");
  if (food && !mesaOn && !isOpenCfg(s) && !ck.agendar) return fail("A loja está fechada. Escolha um horário para agendar.");

  const ess = configEssencial(s); /* cupom e desconto no Pix são do plano Essencial */
  const cp = ess ? findCoupon(s, ck.cupom) : null; let desc = 0;
  if (cp && sub >= (cp.min || 0)) {
    if (cp.tipo === "pct") desc = Math.round(sub * cp.v / 100);
    else if (cp.tipo === "valor") desc = Math.min(cp.v, sub);
    else if (modo !== "retirada") fr = 0;
  }
  const pag = mesaOn ? "comanda" : String(ck.pag || "");
  /* desconto no Pix (configurado pela loja) */
  const pixOff = ess ? Math.max(0, Math.min(30, Math.floor(Number(s.lp?.pixOff) || 0))) : 0;
  const pixDesc = pixOff && (pag === "pix" || pag === "pixmanual" || pag === "pixzap") ? Math.round((sub - desc) * pixOff / 100) : 0;
  desc += pixDesc;
  const total = Math.max(0, sub + fr - desc);

  const R = s.receb || {}; const offline = modo !== "brasil";
  const allowed: Record<string, boolean> = {
    comanda: mesaOn, pix: opts.mpOk, cartao: opts.mpOk,
    pixmanual: R.modo === "chave" && !!String(R.chave?.v || "").trim(),
    dinheiro: !!s.pag?.dinheiro && offline, cartaoentrega: !!s.pag?.cartaoEntrega && offline,
    pixzap: (s.fechar === "whats" || s.fechar === "ambos") && !!String(R.chave?.v || "").trim(),
  };
  if (modo === "local") {
    const policy = deliveryPaymentDecision(s, pag, opts.mpOk);
    if ("error" in policy) return fail(policy.error);
  } else {
    if (s.fechar === "whats" && (pag === "pix" || pag === "cartao" || pag === "pixmanual")) return fail("Escolha uma forma de pagamento disponível.");
    if (!allowed[pag]) return fail("Escolha uma forma de pagamento disponível.");
  }
  const obs=String(ck.observacao||"").trim().slice(0,300), nascimento=/^\d{4}-\d{2}-\d{2}$/.test(String(ck.nascimento||""))?String(ck.nascimento):"";
  return { itens, sub, fr, desc, pixDesc, cupom: cp && sub >= (cp.min || 0) ? cp.cod : null, total, entrega, pag, nome, tel, stock,obs,nascimento,
    troco: pag === "dinheiro" && ck.troco ? Math.round(Number(String(ck.troco).replace(/[^\d,.]/g, "").replace(/\./g, "").replace(",", ".")) * 100) || 0 : 0,
    agendado: mesaOn ? "" : String(ck.agendar || "").slice(0, 40),
    enc: !mesaOn && s.enc?.on && ck.encData ? { data: String(ck.encData).slice(0, 10), hora: String(ck.encHora || "").slice(0, 20) } : null };
}
