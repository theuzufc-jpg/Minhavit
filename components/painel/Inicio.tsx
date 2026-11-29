"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "./PanelShell";
import { api } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";
import { type Order, isSale, dayKey, timeBR, ST, PAYST } from "@/lib/orderLabels";

export default function Inicio() {
  const { store, save } = useStore();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => { setOrigin(window.location.origin); api<{ orders: Order[] }>("/api/painel/orders").then((r) => setOrders(r.orders)).catch(() => setOrders([])); }, []);
  const link = `${origin}/loja/${store.slug}`;

  const s = useMemo(() => {
    const today = dayKey(new Date().toISOString());
    const os = orders ?? [];
    const t = os.filter((o) => dayKey(o.created_at) === today && o.status !== "cancelado");
    const sold = t.filter(isSale).reduce((a, o) => a + o.total_cents, 0);
    const month = dayKey(new Date().toISOString()).slice(0, 7);
    const mSold = os.filter((o) => dayKey(o.created_at).startsWith(month) && isSale(o)).reduce((a, o) => a + o.total_cents, 0);
    const pending = os.filter((o) => o.status === "novo" || o.status === "preparando").length;
    return { count: t.length, sold, mSold, pending };
  }, [orders]);

  const todo = [
    !store.logo_url && { t: "Coloque a logo e o banner", h: "/painel/aparencia" },
    store.receive_mode === "none" && !store.accept_cash && { t: "Escolha como vai receber (Pix, dinheiro…)", h: "/painel/ajustes" },
  ].filter(Boolean) as { t: string; h: string }[];

  return <>
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div><small className="muted">Sua loja</small><h2 className="h2" style={{ margin: 0 }}>{store.name}</h2></div>
        <label className="sw" style={{ border: 0, padding: 0 }}>{store.is_open ? "Aberta" : "Fechada"}<input type="checkbox" checked={store.is_open} onChange={(e) => save({ is_open: e.target.checked })} /></label>
      </div>
      <div className="copyBox"><span>{link.replace(/^https?:\/\//, "")}</span>
        <button className="btnO" style={{ minHeight: 38, padding: "6px 12px" }} onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copiado!" : "Copiar"}</button>
      </div>
      <div className="row">
        <a className="btnO" style={{ flex: 1 }} href={`https://wa.me/?text=${encodeURIComponent(`Faça seu pedido aqui: ${link}`)}`} target="_blank" rel="noreferrer">Mandar no WhatsApp</a>
        <Link className="btnP" style={{ flex: 1 }} href="/painel/pedidos?novo=1">+ Lançar pedido</Link>
      </div>
    </div>
    {todo.map((x) => <Link key={x.h} href={x.h} className="note" style={{ textDecoration: "none" }}>👉 {x.t}</Link>)}
    <div className="stats">
      <div><span>Pedidos hoje</span><strong>{orders ? s.count : "…"}</strong></div>
      <div><span>Vendido hoje</span><strong>{orders ? formatBRL(s.sold) : "…"}</strong></div>
      <div><span>No mês</span><strong>{orders ? formatBRL(s.mSold) : "…"}</strong></div>
    </div>
    <div className="row">
      <Link className="btnO" style={{ flex: 1 }} href="/painel/caixa">Caixa do dia</Link>
      <Link className="btnO" style={{ flex: 1 }} href="/painel/relatorios">Relatórios</Link>
    </div>
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}><h3 className="h2" style={{ margin: 0 }}>Últimos pedidos</h3><Link href="/painel/pedidos" className="link">Ver todos</Link></div>
      {!orders ? <p className="muted">Carregando…</p> : orders.length === 0 ? <p className="muted">Nenhum pedido ainda. Mande o link da sua loja para os clientes!</p> :
        orders.slice(0, 6).map((o) => (
          <Link key={o.id} href="/painel/pedidos" className="kv" style={{ textDecoration: "none", color: "inherit" }}>
            <span><b>#{o.code}</b> {o.customer_name}<br /><small className="muted">{timeBR(o.created_at)} · {ST[o.status]}</small></span>
            <span style={{ textAlign: "right" }}><b>{formatBRL(o.total_cents)}</b><br /><small className={`pill ${PAYST[o.pay_status]?.[1]}`} style={{ fontSize: 11, padding: "2px 8px" }}>{PAYST[o.pay_status]?.[0]}</small></span>
          </Link>
        ))}
    </div>
  </>;
}
