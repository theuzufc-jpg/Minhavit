"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";
import { type Order, PAY, PAYST, ST, FUL, timeBR } from "@/lib/orderLabels";
import { useStore } from "./PanelShell";
import NovoPedido from "./NovoPedido";

const TABS = [["ativos", "Em aberto"], ["pagar", "A confirmar"], ["concluidos", "Concluídos"], ["todos", "Todos"]] as const;
const NEXT: Record<string, [string, string] | undefined> = { novo: ["preparando", "Aceitar e preparar"], preparando: ["saiu", "Pronto / saiu"], saiu: ["concluido", "Concluir"] };

function beep() {
  try {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new C(); const o = ctx.createOscillator(); const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.25; o.start();
    setTimeout(() => { o.frequency.value = 1320; }, 180); setTimeout(() => { o.stop(); ctx.close(); }, 420);
  } catch { /* sem som */ }
}

export default function Pedidos() {
  const { store } = useStore();
  const sp = useSearchParams(); const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("ativos");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(0);
  const [toast, setToast] = useState("");
  const [novo, setNovo] = useState(sp.get("novo") === "1");
  const seen = useRef<Set<number> | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await api<{ orders: Order[] }>("/api/painel/orders");
      if (seen.current && r.orders.some((o) => !seen.current!.has(o.id) && o.source !== "balcao")) { beep(); setToast("Pedido novo chegou!"); setTimeout(() => setToast(""), 3000); }
      seen.current = new Set(r.orders.map((o) => o.id));
      setOrders(r.orders);
    } catch { /* tenta de novo no próximo ciclo */ }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 12000); return () => clearInterval(t); }, [load]);

  const list = useMemo(() => {
    const os = (orders ?? []).filter((o) => !q || `${o.code} ${o.customer_name} ${o.customer_phone}`.toLowerCase().includes(q.toLowerCase()));
    if (tab === "ativos") return os.filter((o) => ["novo", "preparando", "saiu"].includes(o.status));
    if (tab === "pagar") return os.filter((o) => o.status !== "cancelado" && ["aguardando", "comprovante_enviado"].includes(o.pay_status));
    if (tab === "concluidos") return os.filter((o) => o.status === "concluido");
    return os;
  }, [orders, tab, q]);
  const counts = useMemo(() => ({
    ativos: (orders ?? []).filter((o) => ["novo", "preparando", "saiu"].includes(o.status)).length,
    pagar: (orders ?? []).filter((o) => o.status !== "cancelado" && ["aguardando", "comprovante_enviado"].includes(o.pay_status)).length,
  }), [orders]);

  const act = async (o: Order, body: Record<string, unknown>, msg?: string) => {
    if (body.status === "cancelado" && !confirm(`Cancelar o pedido #${o.code}?`)) return;
    setBusy(o.id);
    try { await api("/api/painel/orders", { method: "PATCH", body: { id: o.id, ...body } }); await load(); if (msg) { setToast(msg); setTimeout(() => setToast(""), 2000); } }
    catch (e) { alert((e as Error).message); } finally { setBusy(0); }
  };

  const wa = (o: Order) => {
    const n = o.customer_phone.replace(/\D/g, ""); if (!n) return;
    const link = `${window.location.origin}/pedido/${o.public_token}`;
    const txt = `Olá, ${o.customer_name.split(" ")[0]}! Aqui é da ${store.name}. Seu pedido #${o.code} está: ${ST[o.status]}. Acompanhe: ${link}`;
    window.open(`https://wa.me/${n.startsWith("55") ? n : `55${n}`}?text=${encodeURIComponent(txt)}`, "_blank");
  };

  const print = (o: Order) => {
    const w = window.open("", "_blank", "width=380,height=640"); if (!w) return;
    const rows = o.items.map((i) => `<tr><td>${i.quantity}x ${i.name}</td><td style="text-align:right">${formatBRL(i.priceCents * i.quantity)}</td></tr>`).join("");
    w.document.write(`<html><head><title>#${o.code}</title><style>body{font:14px monospace;padding:8px;width:72mm}td{padding:2px 0}h2,p{margin:4px 0}</style></head><body>
      <h2>${store.name}</h2><p>Pedido #${o.code} · ${timeBR(o.created_at)}</p><p>${o.customer_name} ${o.customer_phone}</p><p>${FUL[o.fulfillment]}${o.address ? `: ${o.address}` : ""}</p>
      <hr/><table style="width:100%">${rows}</table><hr/>${o.delivery_fee_cents ? `<p>Entrega: ${formatBRL(o.delivery_fee_cents)}</p>` : ""}${o.discount_cents ? `<p>Desconto: -${formatBRL(o.discount_cents)}</p>` : ""}
      <h2>Total: ${formatBRL(o.total_cents)}</h2><p>${PAY[o.pay_method]} · ${PAYST[o.pay_status]?.[0]}</p>${o.change_for_cents ? `<p>Troco para ${formatBRL(o.change_for_cents)}</p>` : ""}${o.notes ? `<p>Obs: ${o.notes}</p>` : ""}
      <script>print();setTimeout(()=>close(),500)</script></body></html>`);
  };

  return <>
    <div className="row" style={{ justifyContent: "space-between" }}>
      <h2 className="h2" style={{ margin: 0 }}>Pedidos</h2>
      <button className="btnP" style={{ minHeight: 42 }} onClick={() => setNovo(true)}>+ Lançar pedido</button>
    </div>
    <div className="tabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}{k in counts && counts[k as "ativos"] ? ` (${counts[k as "ativos"]})` : ""}</button>)}</div>
    <input className="inp" placeholder="Buscar por número, nome ou telefone" value={q} onChange={(e) => setQ(e.target.value)} />
    {!orders ? <p className="muted">Carregando…</p> : list.length === 0 ? <div className="empty">Nada por aqui.</div> : list.map((o) => {
      const ps = PAYST[o.pay_status] ?? [o.pay_status, ""];
      const nx = NEXT[o.status];
      const canPay = o.pay_status !== "pago" && o.status !== "cancelado";
      return (
        <div key={o.id} className="oc">
          <header>
            <div><b style={{ fontSize: 17 }}>#{o.code} · {o.customer_name}</b><br /><small className="muted">{timeBR(o.created_at)} · {FUL[o.fulfillment]}{o.source && o.source !== "loja" ? ` · ${o.source === "balcao" ? "balcão" : o.source}` : ""}</small></div>
            <div style={{ textAlign: "right" }}><b style={{ fontSize: 17 }}>{formatBRL(o.total_cents)}</b><br /><span className="pill" style={{ background: "#eef1f7", fontSize: 12 }}>{ST[o.status]}</span></div>
          </header>
          <ul className="items">{o.items.map((i, k) => <li key={k}><span>{i.quantity}x {i.name}</span><span>{formatBRL(i.priceCents * i.quantity)}</span></li>)}
            {o.delivery_fee_cents > 0 && <li><span>Entrega</span><span>{formatBRL(o.delivery_fee_cents)}</span></li>}
            {o.discount_cents > 0 && <li><span>Desconto</span><span>-{formatBRL(o.discount_cents)}</span></li>}</ul>
          {o.address && <small>📍 {o.address}</small>}
          {o.notes && <small>📝 {o.notes}</small>}
          <div className="row" style={{ justifyContent: "space-between" }}>
            <small><b>{PAY[o.pay_method]}</b>{o.change_for_cents ? ` · troco p/ ${formatBRL(o.change_for_cents)}` : ""}</small>
            <span className={`pill ${ps[1]}`} style={{ fontSize: 12 }}>{ps[0]}{o.paid_late ? " (atrasado)" : ""}</span>
          </div>
          {o.proofViewUrl && <a className="link" href={o.proofViewUrl} target="_blank" rel="noreferrer">Ver comprovante{o.proof_check?.verdict === "ok" ? " ✅ conferido" : o.proof_check?.verdict ? " ⚠️ confira" : ""}</a>}
          {o.proof_check?.verdict && o.proof_check.verdict !== "ok" && o.proof_check.reasons?.length ? <small className="err">{o.proof_check.reasons.join(" · ")}</small> : null}
          <div className="row noprint">
            {nx && o.status !== "cancelado" && <button className="btnP" style={{ flex: 1, minHeight: 44 }} disabled={busy === o.id} onClick={() => act(o, { status: nx[0] })}>{nx[1]}</button>}
            {canPay && <button className="btnO" style={{ flex: 1 }} disabled={busy === o.id} onClick={() => act(o, { markPaid: true }, "Marcado como pago")}>{o.pay_method === "dinheiro" || o.pay_method === "cartao_entrega" ? "Recebi" : "Confirmar Pix"}</button>}
          </div>
          <div className="row noprint" style={{ gap: 4 }}>
            {o.customer_phone && <button className="link" onClick={() => wa(o)}>WhatsApp</button>}
            <button className="link" onClick={() => print(o)}>Imprimir</button>
            {o.status !== "cancelado" && o.status !== "concluido" && <button className="link" style={{ color: "var(--bad)" }} onClick={() => act(o, { status: "cancelado" })}>Cancelar</button>}
          </div>
        </div>
      );
    })}
    {novo && <NovoPedido onClose={() => { setNovo(false); if (sp.get("novo")) router.replace("/painel/pedidos"); }} onSaved={() => { setNovo(false); load(); setToast("Pedido lançado!"); setTimeout(() => setToast(""), 2000); }} />}
    {toast && <div className="toast">{toast}</div>}
  </>;
}
