/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { enc, dec } from "@/lib/mp";

// Melhor Envio: cada loja cola o token da própria conta (Melhor Envio › Gerenciar › Tokens).
// O token fica criptografado em config.me.tok e nunca vai para a vitrine nem para o painel.
const ME_API = process.env.ME_SANDBOX ? "https://sandbox.melhorenvio.com.br" : "https://melhorenvio.com.br";
const UA = "MINHAVIT (contato@minhavit.app)";

export async function meFetch(tok: string, path: string, body?: unknown) {
  const r = await fetch(`${ME_API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${tok}`, Accept: "application/json", "Content-Type": "application/json", "User-Agent": UA },
    body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store",
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = j?.message || (j?.errors ? Object.values(j.errors).flat().join(" ") : "") || `erro ${r.status}`;
    throw new Error(`Melhor Envio: ${msg}`);
  }
  return j;
}

export const meToken = (cfg: any) => (cfg?.me?.tok ? dec(cfg.me.tok) : "");
export const meOn = (cfg: any) => !!cfg?.me?.tok && !!cfg?.me?.cep;

const dig = (v: unknown) => String(v ?? "").replace(/\D/g, "");

/** Pacote do pedido: soma o peso dos itens (padrão da loja por item) e usa as medidas da caixa padrão. */
export function pacote(cfg: any, qtd: number) {
  const P = cfg?.me?.pac || {};
  const peso = Math.max(0.1, (Number(P.peso) || 0.3) * Math.max(1, qtd));
  return { height: Math.max(2, Number(P.alt) || 10), width: Math.max(11, Number(P.larg) || 15), length: Math.max(16, Number(P.comp) || 20), weight: Math.round(peso * 1000) / 1000 };
}

/** Cotação real. Cada opção volta com um selo assinado que o servidor confere ao fechar o pedido. */
export async function cotar(cfg: any, slug: string, cepDestino: string, qtd: number, valorCents: number) {
  const to = dig(cepDestino); if (to.length !== 8) throw new Error("Digite um CEP com 8 números.");
  const tok = meToken(cfg);
  const r = await meFetch(tok, "/api/v2/me/shipment/calculate", {
    from: { postal_code: dig(cfg.me.cep) }, to: { postal_code: to }, package: pacote(cfg, qtd),
    options: { insurance_value: Math.max(0, valorCents / 100), receipt: false, own_hand: false },
  });
  const prazoLoja = Number(cfg?.entrega?.brasil?.prazo) || 1;
  const exp = Date.now() + 2 * 3600000;
  return (Array.isArray(r) ? r : []).filter((q: any) => !q.error && q.price).map((q: any) => {
    const v = Math.round(Number(q.custom_price ?? q.price) * 100), dias = Number(q.custom_delivery_time ?? q.delivery_time) + prazoLoja;
    const t = `${q.company?.name ?? ""} ${q.name ?? ""}`.trim();
    const prazo = `${dias} dia${dias > 1 ? "s" : ""} úte${dias > 1 ? "is" : "il"}`;
    return { t, v, prazo, svc: Number(q.id), sig: enc(JSON.stringify({ s: slug, cep: to, svc: Number(q.id), t, v, prazo, exp })) };
  }).sort((a: any, b: any) => a.v - b.v);
}

/** Confere o selo de uma cotação (preço vindo do Melhor Envio, não do cliente). */
export function lerCotacao(sig: string, slug: string, cep: string) {
  try {
    const q = JSON.parse(dec(String(sig)));
    if (q.s !== slug || q.cep !== dig(cep) || q.exp < Date.now()) return null;
    return q as { svc: number; t: string; v: number; prazo: string };
  } catch { return null; }
}

/** Guarda a configuração do Melhor Envio que o lojista mandou (token só é trocado se vier um novo). */
export function mergeMe(prev: any, b: any) {
  const me: any = { ...(prev || {}) };
  if (b.token) me.tok = enc(String(b.token).trim());
  if (b.cep !== undefined) me.cep = dig(b.cep).slice(0, 8);
  if (b.pac) me.pac = { peso: Number(b.pac.peso) || 0.3, alt: Number(b.pac.alt) || 10, larg: Number(b.pac.larg) || 15, comp: Number(b.pac.comp) || 20 };
  if (b.rem) {
    const R = b.rem; me.rem = { nome: String(R.nome || "").slice(0, 80), doc: dig(R.doc).slice(0, 14), tel: dig(R.tel).slice(0, 13), email: String(R.email || "").slice(0, 120),
      rua: String(R.rua || "").slice(0, 120), num: String(R.num || "").slice(0, 12), comp: String(R.comp || "").slice(0, 60), bairro: String(R.bairro || "").slice(0, 80), cidade: String(R.cidade || "").slice(0, 80), uf: String(R.uf || "").slice(0, 2).toUpperCase() };
  }
  return me;
}

/** O que o painel pode ver (sem o token). */
export const mePainel = (me: any) => (me ? { ok: !!me.tok, conta: me.conta || "", cep: me.cep || "", pac: me.pac || null, rem: me.rem || null } : { ok: false });

/** Compra e gera a etiqueta de um pedido: carrinho → pagamento com o saldo do Melhor Envio → gerar → link para imprimir. */
export async function gerarEtiqueta(cfg: any, order: any) {
  const tok = meToken(cfg); const me = cfg.me || {}; const R = me.rem || {}; const e = order.entrega || {};
  if (!R.nome || !R.doc || !R.rua || !R.cidade || !R.uf) throw new Error("Preencha os dados de quem envia (remetente) em Entrega › Melhor Envio.");
  if (!e.svc) throw new Error("Este pedido não foi cotado pelo Melhor Envio. Gere a etiqueta no site do Melhor Envio.");
  const D = e.dest || {};
  const qtd = (order.itens || []).reduce((a: number, i: any) => a + (Number(i.qtd) || 1), 0) || 1;
  const cart = await meFetch(tok, "/api/v2/me/cart", {
    service: e.svc,
    from: { name: R.nome, phone: R.tel, email: R.email || undefined, ...(R.doc.length > 11 ? { company_document: R.doc } : { document: R.doc }), address: R.rua, number: R.num || "s/n", complement: R.comp, district: R.bairro, city: R.cidade, state_abbr: R.uf, country_id: "BR", postal_code: dig(me.cep) },
    to: { name: order.cliente?.n || "Cliente", phone: dig(order.cliente?.tel), document: dig(D.cpf), address: D.rua || e.end, number: D.num || "s/n", complement: D.comp || "", district: D.bairro || "", city: D.cidade || "", state_abbr: D.uf || "", country_id: "BR", postal_code: dig(e.cep) },
    products: (order.itens || []).map((i: any) => ({ name: String(i.n || "Produto").slice(0, 60), quantity: Number(i.qtd) || 1, unitary_value: (Number(i.preco) || 0) / 100 })),
    volumes: [pacote(cfg, qtd)],
    options: { insurance_value: (Number(order.subtotal) || 0) / 100, receipt: false, own_hand: false, reverse: false, non_commercial: true, platform: "MINHAVIT", tags: [{ tag: `Pedido ${order.num}` }] },
  });
  const id = cart.id;
  await meFetch(tok, "/api/v2/me/shipment/checkout", { orders: [id] });
  await meFetch(tok, "/api/v2/me/shipment/generate", { orders: [id] });
  const pr = await meFetch(tok, "/api/v2/me/shipment/print", { mode: "private", orders: [id] });
  let rastreio = "";
  try { const t = await meFetch(tok, "/api/v2/me/shipment/tracking", { orders: [id] }); const x = t?.[id]; rastreio = x?.tracking || x?.melhorenvio_tracking || ""; } catch { /* rastreio aparece depois da postagem */ }
  return { id, url: pr.url as string, rastreio };
}
