import { themeOf } from "./themes";
import NICHES from "./niches.json";
import type { PublicStore, PublicProduct } from "./types";

export function iconFor(seg: string | null | undefined, food: boolean) {
  const s = (seg ?? "").toLowerCase();
  const map: [RegExp, string][] = [
    [/hamb|burg|churras|espet/, "chama"], [/pizz/, "pizza"], [/bolo|doce|confeit|brigad/, "bolo"], [/acai|açaí/, "tigela"],
    [/sorvet|gelat/, "casquinha"], [/marmit|restaur|comida|lanche|salgad/, "panela"], [/cafe|café|padar/, "xicara"],
    [/semijo|joia|bijut/, "diamante"], [/moda|roupa|infantil|praia|fitness/, "camisa"], [/calcad|calçad|tenis|tênis/, "tenis"],
    [/make|maqui|batom|beleza|cosm|skin/, "batom"], [/perfum/, "flor"], [/pet/, "pata"], [/presente|personaliz/, "presente"],
  ];
  return map.find(([r]) => r.test(s))?.[1] ?? (food ? "panela" : "sacola");
}
const estiloFor: Record<string, string> = { noturno: "chama", bistro: "selo", luxo: "monograma", boutique: "script" };
export const unitOf = (p: PublicProduct) => (p.promo_price_cents && p.promo_price_cents < p.price_cents ? p.promo_price_cents : p.price_cents);
export const soldOut = (p: PublicProduct) => p.stock !== null && p.stock !== undefined && p.stock <= 0;

/** Monta o modelo que o gerador da vitrine (renderStoreHtml) usa. Serve para a loja real e para a prévia do painel. */
export function buildStoreModel(store: PublicStore, products: PublicProduct[], qtyOf: (id: number) => number = () => 0) {
  const t = themeOf(store.template);
  const pal = store.palette ?? t.pal;
  const cats: string[] = [];
  for (const p of products) { const c = p.category?.trim() || "Outros"; if (!cats.includes(c)) cats.push(c); }
  const feats = (store.features ?? {}) as { fidelidade?: boolean; fidelidadeMeta?: number; fidelidadePremio?: string };
  const by = store.delivery_by ?? [];
  return {
    base: t.base, theme: t, pal, tipo: t.tipo, nome: store.name, bio: store.description ?? "", segmento: (NICHES as Record<string, string>)[store.segment ?? ""] ?? store.segment ?? "",
    cidade: store.city ?? "", whatsapp: store.whatsapp, instagram: store.instagram, aberta: store.is_open, horario: store.hours_text ?? "",
    logo: { img: store.logo_url, icone: iconFor(store.segment, t.tipo === "comida"), estilo: estiloFor[t.base] ?? "" },
    banner: { img: store.banner_url },
    entrega: {
      local: { on: store.allow_delivery, taxa: store.delivery_fee_cents, min: store.min_order_cents, por: [by.includes("motoboy") ? "motoboy" : "", by.includes("mototaxi") ? "mototáxi" : ""].filter(Boolean).join(" ou ") },
      brasil: { on: store.allow_shipping }, retirada: { on: store.allow_pickup, endereco: store.address ?? "" },
    },
    cats: cats.map((c) => ({ id: c, n: c })),
    prods: products.map((p) => {
      const imgs = p.images?.length ? p.images : p.image_url ? [p.image_url] : [];
      const promo = p.promo_price_cents && p.promo_price_cents < p.price_cents ? p.promo_price_cents : null;
      const out = soldOut(p);
      return { id: p.id, n: out ? `${p.name} (esgotado)` : p.name, d: (out ? "Esgotado no momento.\n" : "") + (p.description ?? ""), preco: p.price_cents, promo, img: imgs[0] ?? "", imgs, cat: p.category?.trim() || "Outros", dest: p.is_featured, qtd: qtyOf(p.id) };
    }),
    pagamentos: [store.mp_online ? "Pix e cartão online" : "", store.pix_chave ? "Pix" : "", store.accept_cash ? "Dinheiro" : "", store.accept_card_on_delivery ? "Cartão na entrega" : ""].filter(Boolean),
    rating: null, mesa: null, reviews: [],
    fid: feats.fidelidade ? { meta: feats.fidelidadeMeta ?? 10, premio: feats.fidelidadePremio ?? "um prêmio" } : null,
  };
}
