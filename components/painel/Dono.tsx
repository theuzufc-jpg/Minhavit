"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";

type S = { id: number; slug: string; name: string; city: string | null; plan: string; plan_status: string; plan_paid_until: string | null; is_open: boolean; receive_mode: string; created_at: string; late: boolean; month: { n: number; v: number; fee: number } };
type D = { stores: S[]; totals: { stores: number; paying: number; late: number; fees: number; subs: number; gmv: number } };

export default function Dono() {
  const [d, setD] = useState<D | null>(null); const [err, setErr] = useState(""); const [f, setF] = useState<"todas" | "atrasadas" | "pagantes">("todas");
  useEffect(() => { api<D>("/api/painel/dono").then(setD).catch((e) => setErr(e.message)); }, []);
  if (err) return <div className="err">{err}</div>;
  if (!d) return <p className="muted">Carregando…</p>;
  const list = d.stores.filter((s) => (f === "atrasadas" ? s.late : f === "pagantes" ? s.plan !== "gratis" && !s.late : true));
  return <>
    <h2 className="h2" style={{ margin: 0 }}>Painel do dono</h2>
    <div className="stats">
      <div><span>Lojas</span><strong>{d.totals.stores}</strong></div>
      <div><span>Pagantes</span><strong>{d.totals.paying}</strong></div>
      <div><span>Atrasadas</span><strong style={{ color: d.totals.late ? "var(--bad)" : undefined }}>{d.totals.late}</strong></div>
    </div>
    <div className="card">
      <b>Este mês</b>
      <div className="kv"><span>Assinaturas recebidas</span><b>{formatBRL(d.totals.subs)}</b></div>
      <div className="kv"><span>Taxas de R$ 0,49 ganhas</span><b>{formatBRL(d.totals.fees)}</b></div>
      <div className="kv"><span>Vendido pelas lojas</span><span>{formatBRL(d.totals.gmv)}</span></div>
    </div>
    <div className="tabs">{(["todas", "pagantes", "atrasadas"] as const).map((k) => <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)} style={{ textTransform: "capitalize" }}>{k}</button>)}</div>
    {list.map((s) => (
      <div key={s.id} className="oc">
        <header><div><b>{s.name}</b><br /><small className="muted">{s.city ?? "—"} · desde {new Date(s.created_at).toLocaleDateString("pt-BR")}</small></div>
          <span className={`pill ${s.late ? "bad" : s.plan === "gratis" ? "" : "ok"}`} style={{ background: s.plan === "gratis" ? "#eef1f7" : undefined, textTransform: "capitalize" }}>{s.plan}{s.late ? " · atrasado" : ""}</span></header>
        <small>{s.month.n} pedidos no mês · {formatBRL(s.month.v)} vendidos · taxa {formatBRL(s.month.fee)}</small>
        <a className="link" href={`/loja/${s.slug}`} target="_blank" rel="noreferrer" style={{ padding: 0 }}>Abrir loja ↗</a>
      </div>
    ))}
  </>;
}
