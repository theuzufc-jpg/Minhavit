"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type FormEvent, type UIEvent } from "react";
import { useRouter } from "next/navigation";
import { themeOf } from "@/lib/themes";
import NICHES from "@/lib/niches.json";
import { renderStoreHtml } from "@/lib/storeHtml";
import { formatBRL } from "@/lib/format";
import type { PublicStore, PublicProduct } from "@/lib/types";

type Line = { productId: number; quantity: number };

function iconFor(seg: string | null | undefined, food: boolean) {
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
const unitOf = (p: PublicProduct) => (p.promo_price_cents && p.promo_price_cents < p.price_cents ? p.promo_price_cents : p.price_cents);

export default function StoreView({ store, products }: { store: PublicStore; products: PublicProduct[] }) {
  const router = useRouter();
  const t = themeOf(store.template);
  const pal = store.palette ?? t.pal;
  const [ui, setUi] = useState<{ cat: string; q: string; sheet: null | { pid: number; qtd: number; gi: number; canAdd: boolean }; info: boolean }>({ cat: "todos", q: "", sheet: null, info: false });
  const [lines, setLines] = useState<Line[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const typing = useRef(false);
  const key = `mv-cart-${store.slug}`;

  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem(key) || "[]")); } catch { /* sem cache */ } }, [key]);
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(lines)); } catch { /* sem cache */ } }, [key, lines]);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const cartLines = lines.filter((l) => byId.has(l.productId));
  const count = cartLines.reduce((s, l) => s + l.quantity, 0);
  const subtotal = cartLines.reduce((s, l) => s + unitOf(byId.get(l.productId)!) * l.quantity, 0);
  const qtyOf = (id: number) => cartLines.find((l) => l.productId === id)?.quantity ?? 0;
  const add = (id: number, q: number) => setLines((ls) => {
    const f = ls.find((l) => l.productId === id);
    return f ? ls.map((l) => (l.productId === id ? { ...l, quantity: l.quantity + q } : l)) : [...ls, { productId: id, quantity: q }];
  });
  const setQty = (id: number, q: number) => setLines((ls) => (q <= 0 ? ls.filter((l) => l.productId !== id) : ls.map((l) => (l.productId === id ? { ...l, quantity: q } : l))));

  const model = useMemo(() => {
    const cats: string[] = [];
    for (const p of products) { const c = p.category?.trim() || "Outros"; if (!cats.includes(c)) cats.push(c); }
    const feats = store.features as { fidelidade?: boolean; fidelidadeMeta?: number; fidelidadePremio?: string };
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
        return { id: p.id, n: p.name, d: p.description ?? "", preco: p.price_cents, promo, img: imgs[0] ?? "", imgs, cat: p.category?.trim() || "Outros", dest: p.is_featured, qtd: qtyOf(p.id) };
      }),
      pagamentos: [store.mp_online ? "Pix e cartão online" : "", store.pix_chave ? "Pix" : "", store.accept_cash ? "Dinheiro" : "", store.accept_card_on_delivery ? "Cartão na entrega" : ""].filter(Boolean),
      rating: null, mesa: null, reviews: [],
      fid: feats.fidelidade ? { meta: feats.fidelidadeMeta ?? 10, premio: feats.fidelidadePremio ?? "um prêmio" } : null,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, products, lines]);

  const html = useMemo(() => renderStoreHtml(model, ui, { cartCount: count, cartTotal: subtotal, preview: false }), [model, ui, count, subtotal]);

  useLayoutEffect(() => {
    const root = ref.current; if (!root) return;
    if (typing.current) {
      const inp = root.querySelector<HTMLInputElement>('input[data-in="q"]');
      if (inp) { inp.focus(); const n = inp.value.length; inp.setSelectionRange(n, n); }
    }
    const track = root.querySelector<HTMLDivElement>("[data-gal]");
    if (track && ui.sheet) track.scrollTo({ left: ui.sheet.gi * track.clientWidth });
  }, [html, ui.sheet]);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (!target.closest('input[data-in="q"]')) typing.current = false;
    const el = target.closest<HTMLElement>("[data-act],[data-stop]");
    if (!el || !el.dataset.act) return;
    const act = el.dataset.act, id = el.dataset.id ?? "";
    if (act === "wa" || act === "share") e.preventDefault();
    switch (act) {
      case "prod": setUi((u) => ({ ...u, sheet: { pid: Number(id), qtd: 1, gi: 0, canAdd: true }, info: false })); break;
      case "cat": setUi((u) => ({ ...u, cat: u.cat === id && id !== "todos" ? "todos" : id, q: "" })); break;
      case "closesheet": setUi((u) => ({ ...u, sheet: null, info: false })); break;
      case "info": setUi((u) => ({ ...u, info: true, sheet: null })); break;
      case "qm": setUi((u) => (u.sheet ? { ...u, sheet: { ...u.sheet, qtd: Math.max(1, u.sheet.qtd - 1) } } : u)); break;
      case "qp": setUi((u) => (u.sheet ? { ...u, sheet: { ...u.sheet, qtd: Math.min(99, u.sheet.qtd + 1) } } : u)); break;
      case "galgo": setUi((u) => (u.sheet ? { ...u, sheet: { ...u.sheet, gi: Number(el.dataset.v ?? 0) } } : u)); break;
      case "addcart": if (ui.sheet) add(ui.sheet.pid, ui.sheet.qtd); setUi((u) => ({ ...u, sheet: null })); break;
      case "cart": setCartOpen(true); break;
      case "wa": {
        const n = (store.whatsapp ?? "").replace(/\D/g, "");
        if (n) window.open(`https://wa.me/${n.startsWith("55") ? n : `55${n}`}?text=${encodeURIComponent(`Olá! Vim pela loja ${store.name} no MINHAVIT.`)}`, "_blank");
        break;
      }
      case "share": {
        const url = window.location.href;
        if (navigator.share) navigator.share({ title: store.name, url }).catch(() => {});
        else navigator.clipboard?.writeText(url);
        break;
      }
    }
  };
  const onInput = (e: FormEvent<HTMLDivElement>) => {
    const el = e.target as HTMLInputElement;
    if (el.dataset?.in === "q") { typing.current = true; setUi((u) => ({ ...u, q: el.value, cat: "todos" })); }
  };
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const tr = e.target as HTMLElement;
    if (!tr.dataset?.gal) return;
    const i = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
    const c = ref.current?.querySelector(".gcount");
    if (c) c.textContent = `${i + 1}/${tr.children.length}`;
    ref.current?.querySelectorAll(".gthumbs button").forEach((b, k) => b.classList.toggle("on", k === i));
  };

  return (
    <>
      <div ref={ref} className="sfx" onClick={onClick} onInput={onInput} onScrollCapture={onScroll} dangerouslySetInnerHTML={{ __html: html }} />
      {cartOpen && (
        <Checkout store={store} pal={pal} lines={cartLines} byId={byId} subtotal={subtotal} setQty={setQty}
          onClose={() => setCartOpen(false)} onDone={(token) => { setLines([]); router.push(`/pedido/${token}`); }} />
      )}
    </>
  );
}

function Checkout({ store, pal, lines, byId, subtotal, setQty, onClose, onDone }: {
  store: PublicStore; pal: { p: string; a: string; bg: string; tx: string }; lines: Line[]; byId: Map<number, PublicProduct>;
  subtotal: number; setQty: (id: number, q: number) => void; onClose: () => void; onDone: (token: string) => void;
}) {
  const ff = ([
    ...(store.allow_delivery ? [["entrega", "Entrega"]] : []),
    ...(store.allow_pickup ? [["retirada", "Retirar na loja"]] : []),
    ...(store.allow_shipping ? [["envio", "Envio"]] : []),
  ] as ["entrega" | "retirada" | "envio", string][]);
  const [step, setStep] = useState<"cart" | "form">("cart");
  const [f, setF] = useState({ name: "", phone: "", address: "", notes: "", fulfillment: ff[0]?.[0] ?? "retirada", pay: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const pays = [
    ...(store.pix_chave ? [["pix_chave", "Pix"]] : []),
    ...(store.mp_online ? [["mp_pix", "Pix (confirmação automática)"], ["mp_cartao", "Cartão online"]] : []),
    ...(f.fulfillment !== "envio" && store.accept_cash ? [["dinheiro", "Dinheiro na entrega"]] : []),
    ...(f.fulfillment !== "envio" && store.accept_card_on_delivery ? [["cartao_entrega", "Cartão na entrega"]] : []),
  ] as [string, string][];
  const pay = f.pay || pays[0]?.[0] || "";
  const fee = f.fulfillment === "entrega" ? store.delivery_fee_cents : 0;
  const vars = { ["--p" as string]: pal.p, ["--a" as string]: pal.a, ["--bg" as string]: pal.bg, ["--tx" as string]: pal.tx, ["--on" as string]: "#fff" };

  const submit = async () => {
    setErr(null);
    if (f.name.trim().length < 2) return setErr("Digite seu nome.");
    if (f.phone.replace(/\D/g, "").length < 10) return setErr("Digite seu WhatsApp com DDD.");
    if ((f.fulfillment === "entrega" || f.fulfillment === "envio") && f.address.trim().length < 5) return setErr("Digite o endereço.");
    if (!pay) return setErr("Esta loja ainda não configurou como receber.");
    setBusy(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId: store.id, customerName: f.name, customerPhone: f.phone, address: f.address, notes: f.notes, fulfillment: f.fulfillment, payMethod: pay, items: lines }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Não foi possível fazer o pedido");
      if (j.checkoutUrl) window.location.href = j.checkoutUrl; else onDone(j.publicToken);
    } catch (e) { setErr(e instanceof Error ? e.message : "Erro"); } finally { setBusy(false); }
  };

  return (
    <div className="sfx">
      <div className="scrim" onClick={onClose}>
        <div className="sheet ps" style={{ ...vars, padding: 20 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Sacola">
          <button className="x" onClick={onClose} aria-label="Fechar">×</button>
          <h2 style={{ fontSize: 24, paddingRight: 44 }}>{step === "cart" ? "Sua sacola" : "Finalizar pedido"}</h2>
          {step === "cart" ? (
            <>
              {lines.length === 0 && <p style={{ color: "var(--mt)", padding: "40px 0", textAlign: "center" }}>Sua sacola está vazia.</p>}
              {lines.map((l) => {
                const p = byId.get(l.productId)!;
                return (
                  <div key={l.productId} style={{ display: "flex", gap: 12, padding: "14px 0", borderBottom: "1px solid var(--ln)", alignItems: "center" }}>
                    <div style={{ width: 56, height: 56, borderRadius: 12, overflow: "hidden", flex: "none", background: "var(--ln)" }}>
                      {p.image_url && <img src={p.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                    </div>
                    <div style={{ flex: 1 }}><strong>{p.name}</strong><div style={{ color: "var(--mt)", fontSize: 14 }}>{formatBRL(unitOf(p) * l.quantity)}</div></div>
                    <div className="stp"><button onClick={() => setQty(l.productId, l.quantity - 1)} aria-label="Menos">−</button><b style={{ width: 22, textAlign: "center" }}>{l.quantity}</b><button onClick={() => setQty(l.productId, l.quantity + 1)} aria-label="Mais">+</button></div>
                  </div>
                );
              })}
              {lines.length > 0 && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, margin: "16px 0" }}>Subtotal<span>{formatBRL(subtotal)}</span></div>
                  {subtotal < store.min_order_cents && <div className="warnb" style={{ marginBottom: 12 }}>Pedido mínimo: {formatBRL(store.min_order_cents)}</div>}
                  <button className="go" style={{ width: "100%" }} disabled={!store.is_open || subtotal < store.min_order_cents} onClick={() => setStep("form")}>
                    {store.is_open ? "Continuar" : "Loja fechada agora"}
                  </button>
                </>
              )}
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
              <Field label="Seu nome" value={f.name} onChange={(v) => setF({ ...f, name: v })} />
              <Field label="WhatsApp" value={f.phone} inputMode="tel" onChange={(v) => setF({ ...f, phone: v })} placeholder="(75) 99999-9999" />
              {ff.length > 1 && (
                <div className="chips" style={{ padding: 0 }}>
                  {ff.map(([v, n]) => <button key={v} className={`chip${f.fulfillment === v ? " on" : ""}`} style={f.fulfillment === v ? { background: "var(--p)", borderColor: "var(--p)", color: "#fff" } : {}} onClick={() => setF({ ...f, fulfillment: v })}>{n}</button>)}
                </div>
              )}
              {(f.fulfillment === "entrega" || f.fulfillment === "envio") && (
                <Field label={f.fulfillment === "envio" ? "Endereço completo com CEP" : "Endereço de entrega"} value={f.address} onChange={(v) => setF({ ...f, address: v })} placeholder="Rua, número, bairro" />
              )}
              {f.fulfillment === "envio" && <p style={{ fontSize: 13, color: "var(--mt)", margin: 0 }}>O frete é combinado com a loja pelo WhatsApp.</p>}
              <Field label="Observações (opcional)" value={f.notes} onChange={(v) => setF({ ...f, notes: v })} />
              <strong style={{ marginTop: 4 }}>Pagamento</strong>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {pays.map(([v, n]) => (
                  <label key={v} className="gr" style={{ marginTop: 0, display: "flex", gap: 10, alignItems: "center", cursor: "pointer", borderColor: pay === v ? "var(--p)" : undefined }}>
                    <input type="radio" name="pay" checked={pay === v} onChange={() => setF({ ...f, pay: v })} /> {n}
                  </label>
                ))}
              </div>
              <div style={{ borderTop: "1px solid var(--ln)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{formatBRL(subtotal)}</span></div>
                {fee > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Entrega</span><span>{formatBRL(fee)}</span></div>}
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 18 }}><span>Total</span><span>{formatBRL(subtotal + fee)}</span></div>
              </div>
              {err && <div className="warnb">{err}</div>}
              <button className="go" disabled={busy} onClick={submit}>{busy ? "Enviando..." : "Fazer pedido"}</button>
              <button className="btn" onClick={() => setStep("cart")}>Voltar</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, inputMode }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; inputMode?: "tel" }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 700 }}>
      {label}
      <input value={value} inputMode={inputMode} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        style={{ minHeight: 48, padding: "10px 14px", borderRadius: 12, border: "1.5px solid var(--ln)", background: "#fff", fontSize: 16, color: "#111" }} />
    </label>
  );
}
