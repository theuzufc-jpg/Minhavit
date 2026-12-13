"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";
import { reportCsv, reportXlsx } from "@/lib/report-export";
import "./relatorios.css";
import { type Order, PAY, PAYST, ST, FUL, isSale, dayKey, timeBR } from "@/lib/orderLabels";

const today = () => dayKey(new Date().toISOString());
const shortDate = (s: string) => s.split("-").reverse().join("/");
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const daysAgo = (n: number) => dayKey(new Date(Date.now() - n * 86400000).toISOString());

export default function Relatorios() {
  const [range, setRange] = useState({ from: daysAgo(6), to: today() });
  const [result, setResult] = useState<{ key: string; data?: { orders: Order[]; storeName: string }; error?: string } | null>(null);
  const [reload, setReload] = useState(0);
  const validRange = datePattern.test(range.from) && datePattern.test(range.to) && range.from <= range.to;
  const rangeKey = `${range.from}:${range.to}:${reload}`;
  const current = result?.key === rangeKey ? result : null;
  const data = current?.data;
  const error = current?.error;
  const load = useCallback(() => {
    let pending = true;
    if (validRange) api<{ orders: Order[]; storeName: string }>(`/api/painel/relatorio?from=${range.from}&to=${range.to}`)
      .then((data) => { if (pending) setResult({ key: rangeKey, data }); })
      .catch(() => { if (pending) setResult({ key: rangeKey, error: "Não foi possível carregar o relatório." }); });
    return () => { pending = false; };
  }, [range, rangeKey, validRange]);
  useEffect(load, [load]);

  const r = useMemo(() => {
    const os = data?.orders ?? [];
    const sales = os.filter(isSale);
    const total = sales.reduce((a, o) => a + o.total_cents, 0);
    const byPay: Record<string, number> = Object.create(null); const byDay: Record<string, number> = Object.create(null); const prods: Record<string, { q: number; v: number }> = Object.create(null);
    for (const o of sales) {
      byPay[o.pay_method] = (byPay[o.pay_method] ?? 0) + o.total_cents;
      byDay[dayKey(o.created_at)] = (byDay[dayKey(o.created_at)] ?? 0) + o.total_cents;
      for (const i of o.items) { const p = (prods[i.name] ??= { q: 0, v: 0 }); p.q += i.quantity; p.v += i.quantity * i.priceCents; }
    }
    const days: [string, number][] = [];
    for (let d = new Date(range.from + "T12:00:00-03:00"); validRange && Number.isFinite(d.valueOf()) && dayKey(d.toISOString()) <= range.to && days.length < 62; d = new Date(d.getTime() + 86400000)) days.push([dayKey(d.toISOString()), byDay[dayKey(d.toISOString())] ?? 0]);
    const fees = sales.reduce((a, o) => a + (o.platform_fee_cents ?? 0), 0);
    return { sales, total, count: sales.length, ticket: sales.length ? Math.round(total / sales.length) : 0, canceled: os.filter((o) => o.status === "cancelado").length, byPay, days, top: Object.entries(prods).sort((a, b) => b[1].v - a[1].v).slice(0, 10), fees };
  }, [data, range, validRange]);
  const max = Math.max(1, ...r.days.map((d) => d[1]));

  const download = (format: "xlsx" | "csv") => {
    if (!data || !validRange) return;
    const rows: (string | number)[][] = [["Pedido", "Data", "Cliente", "Telefone", "Origem", "Recebimento", "Itens", "Subtotal (R$)", "Entrega (R$)", "Desconto (R$)", "Total (R$)", "Pagamento", "Situação pagamento", "Status"]];
    for (const o of data.orders) rows.push([String(o.code), `${shortDate(dayKey(o.created_at))} ${timeBR(o.created_at).split(", ").at(-1)}`, o.customer_name, o.customer_phone, o.source ?? "loja", FUL[o.fulfillment] ?? o.fulfillment, o.items.map((i) => `${i.quantity}x ${i.name}`).join(" | "), o.subtotal_cents / 100, o.delivery_fee_cents / 100, o.discount_cents / 100, o.total_cents / 100, PAY[o.pay_method] ?? o.pay_method, PAYST[o.pay_status]?.[0] ?? o.pay_status, ST[o.status] ?? o.status]);
    const url = URL.createObjectURL(format === "xlsx" ? reportXlsx(rows) : reportCsv(rows));
    const a = document.createElement("a");
    a.href = url;
    a.download = `vendas-${range.from}-a-${range.to}.${format}`;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return <>
    <header className="report-head">
      <p className="report-kicker">Mypeddi · Financeiro</p>
      <h1>Relatório de vendas</h1>
      {data && validRange && <><p><strong>{data.storeName}</strong></p><p className="report-period">Período: {shortDate(range.from)} a {shortDate(range.to)}</p></>}
    </header>
    <div className="tabs noprint">
      {([["Hoje", 0], ["7 dias", 6], ["30 dias", 29]] as const).map(([l, n]) => <button key={l} className={range.from === daysAgo(n) && range.to === today() ? "on" : ""} onClick={() => setRange({ from: daysAgo(n), to: today() })}>{l}</button>)}
      <button className={range.from === today().slice(0, 7) + "-01" ? "on" : ""} onClick={() => setRange({ from: today().slice(0, 7) + "-01", to: today() })}>Este mês</button>
    </div>
    <div className="grid2 noprint report-range">
      <label>De<input className="inp" type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></label>
      <label>Até<input className="inp" type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></label>
    </div>
    {!validRange ? <p className="err" role="alert">Escolha um período válido. A data final não pode ser anterior à inicial.</p>
      : error ? <div className="err noprint" role="alert">{error} <button className="btnO" onClick={() => setReload(reload + 1)}>Tentar novamente</button></div>
      : !data ? <p className="muted" role="status">Carregando…</p> : <>
      <div className="report-export noprint">
        <button className="btnP" onClick={() => window.print()}>Imprimir / salvar PDF</button>
        <button className="btnO" onClick={() => download("xlsx")}>Baixar Excel (.xlsx)</button>
        <button className="report-csv" onClick={() => download("csv")}>Baixar CSV</button>
        <small>Para guardar um PDF no celular, selecione “Salvar como PDF” na tela de impressão.</small>
      </div>
      <div className="stats report-stats">
        <div><span>Vendido</span><strong>{formatBRL(r.total)}</strong></div>
        <div><span>Pedidos pagos</span><strong>{r.count}</strong></div>
        <div><span>Ticket médio</span><strong>{formatBRL(r.ticket)}</strong></div>
      </div>
      {r.days.length > 1 && <div className="card report-card noprint" style={{ paddingBottom: 28 }}><h2>Vendas por dia</h2>
        <div className="bars">{r.days.map(([d, v]) => <div key={d} style={{ height: `${(v / max) * 100}%` }} title={`${d}: ${formatBRL(v)}`}>{r.days.length <= 10 && <span>{d.slice(8)}/{d.slice(5, 7)}</span>}</div>)}</div></div>}
      <section className="card report-card"><h2>Por forma de pagamento</h2>
        {Object.keys(r.byPay).length === 0 ? <p className="muted">Sem vendas no período.</p> : Object.entries(r.byPay).map(([k, v]) => <div key={k} className="kv"><span>{PAY[k] ?? k}</span><b>{formatBRL(v)}</b></div>)}
        {r.canceled > 0 && <div className="kv"><span>Pedidos cancelados</span><span>{r.canceled}</span></div>}
        {r.fees > 0 && <div className="kv"><span>Taxa Mypeddi (pedidos online)</span><span>{formatBRL(r.fees)}</span></div>}
      </section>
      <section className="card report-card"><h2>Mais vendidos</h2>
        {r.top.length === 0 ? <p className="muted">—</p> : <table className="tb"><thead><tr><th>Produto</th><th>Qtd</th><th>Total</th></tr></thead><tbody>{r.top.map(([n, x]) => <tr key={n}><td>{n}</td><td>{x.q}</td><td>{formatBRL(x.v)}</td></tr>)}</tbody></table>}
      </section>
      <section className="card report-card report-ledger"><h2>Extrato de recebimentos</h2>
        {r.sales.length === 0 ? <p className="muted">—</p> : <table className="tb"><thead><tr><th>Pedido</th><th>Data</th><th>Forma</th><th>Valor</th></tr></thead><tbody>{[...r.sales].reverse().map((o) => <tr key={o.id}><td>#{o.code}</td><td>{timeBR(o.paid_at ?? o.created_at)}</td><td>{PAY[o.pay_method] ?? o.pay_method}</td><td>{formatBRL(o.total_cents)}</td></tr>)}</tbody></table>}
      </section>
    </>}
  </>;
}
