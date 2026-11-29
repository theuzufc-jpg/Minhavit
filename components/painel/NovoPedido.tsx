"use client";
import { useEffect, useMemo, useState } from "react";
import { api, toCents } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";
import type { PublicProduct } from "@/lib/types";

type L = { productId?: number; name: string; priceCents: number; quantity: number };

export default function NovoPedido({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [prods, setProds] = useState<PublicProduct[]>([]);
  const [lines, setLines] = useState<L[]>([]);
  const [q, setQ] = useState("");
  const [av, setAv] = useState({ name: "", price: "" });
  const [f, setF] = useState({ customerName: "", customerPhone: "", fulfillment: "retirada", address: "", table: "", payMethod: "dinheiro", paid: true, done: true, source: "balcao", discount: "", notes: "" });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { api<{ products: PublicProduct[] }>("/api/painel/products").then((r) => setProds(r.products)); }, []);
  const found = useMemo(() => prods.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 30), [prods, q]);
  const unit = (p: PublicProduct) => (p.promo_price_cents && p.promo_price_cents < p.price_cents ? p.promo_price_cents : p.price_cents);
  const add = (p: PublicProduct) => setLines((ls) => { const i = ls.findIndex((l) => l.productId === p.id); return i >= 0 ? ls.map((l, k) => (k === i ? { ...l, quantity: l.quantity + 1 } : l)) : [...ls, { productId: p.id, name: p.name, priceCents: unit(p), quantity: 1 }]; });
  const setQty = (i: number, d: number) => setLines((ls) => ls.flatMap((l, k) => (k !== i ? [l] : l.quantity + d <= 0 ? [] : [{ ...l, quantity: l.quantity + d }])));
  const sub = lines.reduce((s, l) => s + l.priceCents * l.quantity, 0);
  const total = Math.max(0, sub - toCents(f.discount));

  const save = async () => {
    setBusy(true); setErr("");
    try { await api("/api/painel/orders", { body: { ...f, items: lines, discountCents: toCents(f.discount) } }); onSaved(); }
    catch (e) { setErr((e as Error).message); setBusy(false); }
  };

  return (
    <div className="modal" onClick={onClose}><div onClick={(e) => e.stopPropagation()}>
      <div className="row" style={{ justifyContent: "space-between" }}><h3 className="h2" style={{ margin: 0 }}>Lançar pedido</h3><button className="link" onClick={onClose}>Fechar</button></div>
      <div className="chips">{([["balcao", "Balcão"], ["telefone", "Telefone"], ["whatsapp", "WhatsApp"]] as const).map(([k, l]) => <button key={k} className={f.source === k ? "on" : ""} onClick={() => setF({ ...f, source: k })}>{l}</button>)}</div>
      <input className="inp" placeholder="Buscar produto" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips" style={{ maxHeight: 150, overflowY: "auto" }}>{found.map((p) => <button key={p.id} onClick={() => add(p)}>{p.name} · {formatBRL(unit(p))}</button>)}</div>
      <div className="row"><input className="inp" style={{ flex: 2 }} placeholder="Item avulso" value={av.name} onChange={(e) => setAv({ ...av, name: e.target.value })} />
        <input className="inp" style={{ flex: 1 }} inputMode="decimal" placeholder="R$" value={av.price} onChange={(e) => setAv({ ...av, price: e.target.value })} />
        <button className="btnO" disabled={!av.name || !toCents(av.price)} onClick={() => { setLines([...lines, { name: av.name, priceCents: toCents(av.price), quantity: 1 }]); setAv({ name: "", price: "" }); }}>+</button></div>
      {lines.length > 0 && <ul className="items">{lines.map((l, i) => <li key={i}><span><button className="link" onClick={() => setQty(i, -1)}>−</button>{l.quantity}<button className="link" onClick={() => setQty(i, 1)}>+</button> {l.name}</span><span>{formatBRL(l.priceCents * l.quantity)}</span></li>)}</ul>}
      <div className="grid2"><input className="inp" placeholder="Nome do cliente" value={f.customerName} onChange={(e) => setF({ ...f, customerName: e.target.value })} />
        <input className="inp" inputMode="tel" placeholder="WhatsApp (opcional)" value={f.customerPhone} onChange={(e) => setF({ ...f, customerPhone: e.target.value })} /></div>
      <div className="chips">{([["retirada", "Retirada"], ["entrega", "Entrega"], ["mesa", "Mesa"]] as const).map(([k, l]) => <button key={k} className={f.fulfillment === k ? "on" : ""} onClick={() => setF({ ...f, fulfillment: k })}>{l}</button>)}</div>
      {f.fulfillment === "entrega" && <input className="inp" placeholder="Endereço" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />}
      {f.fulfillment === "mesa" && <input className="inp" placeholder="Número da mesa" value={f.table} onChange={(e) => setF({ ...f, table: e.target.value })} />}
      <div className="chips">{([["dinheiro", "Dinheiro"], ["pix_chave", "Pix"], ["cartao_entrega", "Cartão"]] as const).map(([k, l]) => <button key={k} className={f.payMethod === k ? "on" : ""} onClick={() => setF({ ...f, payMethod: k })}>{l}</button>)}</div>
      <div className="grid2"><input className="inp" inputMode="decimal" placeholder="Desconto R$" value={f.discount} onChange={(e) => setF({ ...f, discount: e.target.value })} />
        <input className="inp" placeholder="Observação" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
      <label className="sw">Já recebi o pagamento<input type="checkbox" checked={f.paid} onChange={(e) => setF({ ...f, paid: e.target.checked })} /></label>
      <label className="sw">Já entreguei ao cliente<input type="checkbox" checked={f.done} onChange={(e) => setF({ ...f, done: e.target.checked })} /></label>
      {err && <div className="err">{err}</div>}
      <button className="btnP" disabled={busy || !lines.length} onClick={save}>{busy ? "Salvando…" : `Salvar pedido · ${formatBRL(total)}`}</button>
    </div></div>
  );
}
