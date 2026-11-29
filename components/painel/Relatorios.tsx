"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";
import { type Order, PAY, ST, FUL, isSale, dayKey, timeBR } from "@/lib/orderLabels";

const today = () => dayKey(new Date().toISOString());
const daysAgo = (n: number) => dayKey(new Date(Date.now() - n * 86400000).toISOString());

export default function Relatorios() {
  const [range, setRange] = useState({ from: daysAgo(6), to: today() });
  const [data, setData] = useState<{ orders: Order[]; storeName: string } | null>(null);
  const load = useCallback(() => { setData(null); api<{ orders: Order[]; storeName: string }>(`/api/painel/relatorio?from=${range.from}&to=${range.to}`).then(setData); }, [range]);
  useEffect(() => { load(); }, [load]);

  const r = useMemo(() => {
    const os = data?.orders ?? [];
    const sales = os.filter(isSale);
    const total = sales.reduce((a, o) => a + o.total_cents, 0);
    const byPay: Record<string, number> = {}; const byDay: Record<string, number> = {}; const prods: Record<string, { q: number; v: number }> = {};
    for (const o of sales) {
      byPay[o.pay_method] = (byPay[o.pay_method] ?? 0) + o.total_cents;
      byDay[dayKey(o.created_at)] = (byDay[dayKey(o.created_at)] ?? 0) + o.total_cents;
      for (const i of o.items) { const p = (prods[i.name] ??= { q: 0, v: 0 }); p.q += i.quantity; p.v += i.quantity * i.priceCents; }
    }
    const days: [string, number][] = [];
    for (let d = new Date(range.from + "T12:00:00"); dayKey(d.toISOString()) <= range.to && days.length < 62; d = new Date(d.getTime() + 86400000)) days.push([dayKey(d.toISOString()), byDay[dayKey(d.toISOString())] ?? 0]);
    const fees = sales.reduce((a, o) => a + (o.platform_fee_cents ?? 0), 0);
    return { sales, total, count: sales.length, ticket: sales.length ? Math.round(total / sales.length) : 0, canceled: os.filter((o) => o.status === "cancelado").length, byPay, days, top: Object.entries(prods).sort((a, b) => b[1].v - a[1].v).slice(0, 10), fees };
  }, [data, range]);
  const max = Math.max(1, ...r.days.map((d) => d[1]));

  const csv = () => {
    const rows = [["Pedido", "Data", "Cliente", "Telefone", "Origem", "Recebimento", "Itens", "Subtotal", "Entrega", "Desconto", "Total", "Pagamento", "Situação pagamento", "Status"]];
    for (const o of data?.orders ?? []) rows.push([o.code, timeBR(o.created_at), o.customer_name, o.customer_phone, o.source ?? "loja", FUL[o.fulfillment], o.items.map((i) => `${i.quantity}x ${i.name}`).join(" | "), (o.subtotal_cents / 100).toFixed(2).replace(".", ","), (o.delivery_fee_cents / 100).toFixed(2).replace(".", ","), (o.discount_cents / 100).toFixed(2).replace(".", ","), (o.total_cents / 100).toFixed(2).replace(".", ","), PAY[o.pay_method], o.pay_status, ST[o.status]]);
    const txt = "﻿" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/csv;charset=utf-8" })); a.download = `vendas-${range.from}-a-${range.to}.csv`; a.click();
  };

  return <>
    <div className="row" style={{ justifyContent: "space-between" }}><h2 className="h2" style={{ margin: 0 }}>Relatórios</h2><Link href="/painel#painel" className="link noprint">Voltar</Link></div>
    <div className="tabs noprint">
      {([["Hoje", 0], ["7 dias", 6], ["30 dias", 29]] as const).map(([l, n]) => <button key={l} className={range.from === daysAgo(n) && range.to === today() ? "on" : ""} onClick={() => setRange({ from: daysAgo(n), to: today() })}>{l}</button>)}
      <button className={range.from === today().slice(0, 7) + "-01" ? "on" : ""} onClick={() => setRange({ from: today().slice(0, 7) + "-01", to: today() })}>Este mês</button>
    </div>
    <div className="grid2 noprint"><input className="inp" type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /><input className="inp" type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></div>
    {!data ? <p className="muted">Carregando…</p> : <>
      <div className="stats">
        <div><span>Vendido</span><strong>{formatBRL(r.total)}</strong></div>
        <div><span>Pedidos</span><strong>{r.count}</strong></div>
        <div><span>Ticket médio</span><strong>{formatBRL(r.ticket)}</strong></div>
      </div>
      {r.days.length > 1 && <div className="card" style={{ paddingBottom: 28 }}><b>Vendas por dia</b>
        <div className="bars">{r.days.map(([d, v]) => <div key={d} style={{ height: `${(v / max) * 100}%` }} title={`${d}: ${formatBRL(v)}`}>{r.days.length <= 10 && <span>{d.slice(8)}/{d.slice(5, 7)}</span>}</div>)}</div></div>}
      <div className="card"><b>Por forma de pagamento</b>
        {Object.keys(r.byPay).length === 0 ? <p className="muted">Sem vendas no período.</p> : Object.entries(r.byPay).map(([k, v]) => <div key={k} className="kv"><span>{PAY[k]}</span><b>{formatBRL(v)}</b></div>)}
        {r.canceled > 0 && <div className="kv"><span>Pedidos cancelados</span><span>{r.canceled}</span></div>}
        {r.fees > 0 && <div className="kv"><span>Taxa MINHAVIT (pedidos online)</span><span>{formatBRL(r.fees)}</span></div>}
      </div>
      <div className="card"><b>Mais vendidos</b>
        {r.top.length === 0 ? <p className="muted">—</p> : <table className="tb"><thead><tr><th>Produto</th><th>Qtd</th><th>Total</th></tr></thead><tbody>{r.top.map(([n, x]) => <tr key={n}><td>{n}</td><td>{x.q}</td><td>{formatBRL(x.v)}</td></tr>)}</tbody></table>}
      </div>
      <div className="card"><b>Extrato de recebimentos</b>
        {r.sales.length === 0 ? <p className="muted">—</p> : <table className="tb"><thead><tr><th>Pedido</th><th>Data</th><th>Forma</th><th>Valor</th></tr></thead><tbody>{[...r.sales].reverse().map((o) => <tr key={o.id}><td>#{o.code}</td><td>{timeBR(o.paid_at ?? o.created_at)}</td><td>{PAY[o.pay_method]}</td><td>{formatBRL(o.total_cents)}</td></tr>)}</tbody></table>}
      </div>
      <div className="row noprint"><button className="btnO" style={{ flex: 1 }} onClick={csv}>Baixar planilha (CSV)</button><button className="btnO" style={{ flex: 1 }} onClick={() => window.print()}>Salvar PDF / imprimir</button></div>
    </>}
  </>;
}
