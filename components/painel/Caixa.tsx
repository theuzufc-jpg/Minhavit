"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, toCents, maskBrlInput } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";
import { PAY, timeBR } from "@/lib/orderLabels";

type Cur = { session: { id: number; opened_at: string; opening_cents: number }; moves: { id: number; kind: string; amount_cents: number; note: string | null; created_at: string }[]; orders: { id: number; code: string; customer_name: string; total_cents: number; pay_method: string }[]; by: Record<string, number>; sup: number; san: number; expectedCash: number; total: number } | null;
type Past = { id: number; opened_at: string; closed_at: string; opening_cents: number; counted_cents: number | null };

export default function Caixa() {
  const [d, setD] = useState<{ current: Cur; past: Past[] } | null>(null);
  const [val, setVal] = useState(""); const [note, setNote] = useState(""); const [mode, setMode] = useState<"" | "sangria" | "suprimento" | "close">("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api<{ current: Cur; past: Past[] }>("/api/painel/caixa").then(setD), []);
  useEffect(() => { load(); }, [load]);
  const go = async (body: Record<string, unknown>) => {
    setBusy(true);
    try { await api("/api/painel/caixa", { body }); setVal(""); setNote(""); setMode(""); await load(); } catch (e) { alert((e as Error).message); } finally { setBusy(false); }
  };
  if (!d) return <p className="muted">Carregando…</p>;
  const c = d.current;
  return <>
    <div className="row" style={{ justifyContent: "space-between" }}><h2 className="h2" style={{ margin: 0 }}>Caixa do dia</h2><Link href="/painel#painel" className="link">Voltar</Link></div>
    {!c ? (
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{ margin: 0 }}>O caixa está <b>fechado</b>. Abra para somar as vendas do dia e conferir o dinheiro na gaveta.</p>
        <label className="lbl">Dinheiro na gaveta agora (troco)<input className="inp" inputMode="numeric" placeholder="0,00" value={val} onChange={(e) => setVal(maskBrlInput(e.target.value))} /></label>
        <button className="btnP" disabled={busy} onClick={() => go({ action: "open", amountCents: toCents(val) })}>Abrir caixa</button>
      </div>
    ) : <>
      <div className="card">
        <small className="muted">Aberto em {timeBR(c.session.opened_at)}</small>
        <div className="big">{formatBRL(c.total)}</div><small className="muted">vendido neste caixa ({c.orders.length} pedidos pagos)</small>
        <div style={{ marginTop: 10 }}>
          {Object.entries(c.by).filter(([, v]) => v > 0).map(([k, v]) => <div key={k} className="kv"><span>{PAY[k]}</span><b>{formatBRL(v)}</b></div>)}
        </div>
      </div>
      <div className="card">
        <b>Dinheiro na gaveta</b>
        <div className="kv"><span>Troco inicial</span><span>{formatBRL(c.session.opening_cents)}</span></div>
        <div className="kv"><span>+ Vendas em dinheiro</span><span>{formatBRL(c.by.dinheiro ?? 0)}</span></div>
        <div className="kv"><span>+ Suprimentos</span><span>{formatBRL(c.sup)}</span></div>
        <div className="kv"><span>− Sangrias</span><span>{formatBRL(c.san)}</span></div>
        <div className="kv"><b>Deve ter na gaveta</b><b>{formatBRL(c.expectedCash)}</b></div>
      </div>
      {c.moves.length > 0 && <div className="card">{c.moves.map((m) => <div key={m.id} className="kv"><span>{m.kind === "sangria" ? "Sangria" : "Suprimento"}{m.note ? ` · ${m.note}` : ""}<br /><small className="muted">{timeBR(m.created_at)}</small></span><b>{m.kind === "sangria" ? "−" : "+"}{formatBRL(m.amount_cents)}</b></div>)}</div>}
      {!mode ? (
        <div className="row">
          <button className="btnO" style={{ flex: 1 }} onClick={() => setMode("sangria")}>Sangria (tirar)</button>
          <button className="btnO" style={{ flex: 1 }} onClick={() => setMode("suprimento")}>Suprimento (colocar)</button>
          <button className="btnP" style={{ width: "100%" }} onClick={() => setMode("close")}>Fechar caixa</button>
        </div>
      ) : (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <b>{mode === "close" ? "Fechar caixa" : mode === "sangria" ? "Tirar dinheiro da gaveta" : "Colocar dinheiro na gaveta"}</b>
          <label className="lbl">{mode === "close" ? "Quanto você contou na gaveta?" : "Valor"}<input className="inp" inputMode="numeric" placeholder="0,00" value={val} onChange={(e) => setVal(maskBrlInput(e.target.value))} /></label>
          {mode === "close" && val && <div className={toCents(val) === c.expectedCash ? "note ok" : "note"}>{toCents(val) === c.expectedCash ? "Bateu certinho ✅" : toCents(val) > c.expectedCash ? `Sobrou ${formatBRL(toCents(val) - c.expectedCash)}` : `Faltou ${formatBRL(c.expectedCash - toCents(val))}`}</div>}
          <input className="inp" placeholder="Observação (opcional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="row"><button className="btnO" onClick={() => setMode("")}>Voltar</button>
            <button className="btnP" style={{ flex: 1 }} disabled={busy || (mode !== "close" && !toCents(val))} onClick={() => go(mode === "close" ? { action: "close", amountCents: toCents(val), note } : { action: "move", kind: mode, amountCents: toCents(val), note })}>Confirmar</button></div>
        </div>
      )}
    </>}
    {d.past.length > 0 && <div className="card"><b>Caixas anteriores</b>{d.past.map((p) => <div key={p.id} className="kv"><span>{timeBR(p.opened_at)} → {timeBR(p.closed_at)}</span><span>contado {formatBRL(p.counted_cents ?? 0)}</span></div>)}</div>}
  </>;
}
