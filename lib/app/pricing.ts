/* eslint-disable @typescript-eslint/no-explicit-any */
// Recalcula no servidor tudo o que o cliente montou na vitrine (preço, adicionais, frete, cupom).
// Espelha a lógica do app (loja.js / v3.js / v6.js) para o total nunca depender do navegador.

export type CartLine = { pid: string; qtd: number; sel?: Record<string, Record<string, number>>; v?: number | null; obs?: string };
export type Ck = {
  nome?: string; tel?: string; modo?: string; bairro?: number | string; end?: string; ref?: string; cep?: string; quote?: number;
  pag?: string; troco?: string; agendar?: string; cupom?: string; mesa?: number;
};

const brl = (c: number) => "R$ " + (c / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const toMin = (h: string) => { const [a, b] = String(h || "0:0").split(":"); return +a * 60 + +b; };

export function nowBahia() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Bahia" }));
  return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
}
export function isOpenCfg(s: any) {
  if (s.pausada) return false;
  const h = s.horarios || { dias: [0, 1, 2, 3, 4, 5, 6], abre: "00:00", fecha: "23:59" };
  const { day, min } = nowBahia();
  if ((h.dias || []).indexOf(day) < 0) return false;
  return min >= toMin(h.abre) && min <= toMin(h.fecha);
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

export function priceOrder(s: any, cart: CartLine[], ck: Ck, opts: { mpOk: boolean }) {
  const fail = (m: string) => ({ error: m }) as const;
  if (!Array.isArray(cart) || !cart.length || cart.length > 60) return fail("Sua sacola está vazia.");
  const nome = String(ck.nome ?? "").trim().slice(0, 80), tel = String(ck.tel ?? "").trim().slice(0, 30);
  if (nome.length < 2 || tel.replace(/\D/g, "").length < 10) return fail("Preencha seu nome e WhatsApp.");
  const prods: any[] = s.prods || [];
  const itens: any[] = []; const stock: { pid: string; v: number; qtd: number }[] = [];
  for (const line of cart) {
    const p = prods.find((x) => x.id === line.pid);
    if (!p || p.ativo === false) return fail("Um item da sacola não está mais disponível. Atualize a página.");
    const qtd = Math.max(1, Math.min(99, Math.floor(Number(line.qtd) || 1)));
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
    const preco = p.promo || p.preco;
    itens.push({ pid: p.id, n: p.n, img: p.img, qtd, preco, extra, ops, obs: String(line.obs ?? "").slice(0, 200), sel: line.sel || {}, v: line.v ?? null });
  }
  const sub = itens.reduce((a, i) => a + (i.preco + i.extra) * i.qtd, 0);
  const e = s.entrega || {}; const food = s.tipo === "comida";
  const mesaOn = !!(ck.mesa && s.rec?.mesa?.on && food);
  let modo = mesaOn ? "retirada" : String(ck.modo || "");
  let fr = 0; let entrega: any;
  if (modo === "local") {
    if (!e.local?.on) return fail("Esta loja não faz entrega.");
    const b = (e.local.bairros || [])[Number(ck.bairro)];
    if (!b || !String(ck.end || "").trim()) return fail("Escolha o bairro e informe rua e número.");
    if (e.local.minimo && sub < e.local.minimo) return fail("O pedido mínimo para entrega é " + brl(e.local.minimo) + ".");
    fr = b.taxa || 0; if (e.local.gratisAcima && sub >= e.local.gratisAcima) fr = 0;
    entrega = { tipo: "local", bairro: b.n, end: String(ck.end).slice(0, 200), ref: String(ck.ref || "").slice(0, 200), tempo: b.tempo || "" };
  } else if (modo === "brasil") {
    if (!e.brasil?.on) return fail("Esta loja não envia para outras cidades.");
    const qs = quotes(s, String(ck.cep || "")); const q = qs[Number(ck.quote)];
    if (!q || !String(ck.end || "").trim()) return fail("Calcule o frete pelo CEP, escolha a transportadora e informe o endereço.");
    fr = q.v; entrega = { tipo: "brasil", cep: String(ck.cep).slice(0, 12), end: String(ck.end).slice(0, 200), transp: q.t, prazo: q.prazo, cidade: "" };
  } else if (modo === "retirada") {
    if (!mesaOn && !e.retirada?.on) return fail("Esta loja não tem retirada.");
    entrega = mesaOn ? { tipo: "retirada", mesa: Math.floor(Number(ck.mesa)) } : { tipo: "retirada" };
  } else return fail("Escolha como quer receber.");
  if (food && !isOpenCfg(s) && !ck.agendar) return fail("A loja está fechada. Escolha um horário para agendar.");

  const cp = findCoupon(s, ck.cupom); let desc = 0;
  if (cp && sub >= (cp.min || 0)) {
    if (cp.tipo === "pct") desc = Math.round(sub * cp.v / 100);
    else if (cp.tipo === "valor") desc = Math.min(cp.v, sub);
    else if (modo !== "retirada") fr = 0;
  }
  const total = Math.max(0, sub + fr - desc);

  const pag = String(ck.pag || "");
  const R = s.receb || {}; const offline = modo !== "brasil";
  const allowed: Record<string, boolean> = {
    pix: opts.mpOk, cartao: opts.mpOk,
    pixmanual: R.modo === "chave" && !!String(R.chave?.v || "").trim(),
    dinheiro: !!s.pag?.dinheiro && offline, cartaoentrega: !!s.pag?.cartaoEntrega && offline,
  };
  if (!allowed[pag]) return fail("Escolha uma forma de pagamento disponível.");
  return { itens, sub, fr, desc, cupom: cp && sub >= (cp.min || 0) ? cp.cod : null, total, entrega, pag, nome, tel, stock,
    troco: pag === "dinheiro" && ck.troco ? Math.round(Number(String(ck.troco).replace(/[^\d,.]/g, "").replace(/\./g, "").replace(",", ".")) * 100) || 0 : 0,
    agendado: String(ck.agendar || "").slice(0, 40) };
}
