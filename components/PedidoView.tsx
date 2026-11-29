"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatBRL } from "@/lib/format";
import type { OrderItem } from "@/lib/types";

type Data = {
  order: {
    code: string; status: string; payStatus: string; payMethod: string; items: OrderItem[]; subtotalCents: number;
    deliveryFeeCents: number; totalCents: number; fulfillment: string; address: string | null; pixCopyPaste: string | null;
    pixExpiresAt: string | null; createdAt: string;
  };
  store: { name: string; slug: string; whatsapp: string | null; pixName: string | null };
};

const STATUS: Record<string, string> = { novo: "Recebido pela loja", preparando: "Em preparo", saiu: "Saiu / pronto", concluido: "Concluído", cancelado: "Cancelado" };
const PAY: Record<string, [string, string]> = {
  aguardando: ["Aguardando pagamento", "wait"], comprovante_enviado: ["Comprovante enviado", "wait"], pago: ["Pago", "ok"],
  expirado: ["Pix vencido", "bad"], na_entrega: ["Paga na entrega", "ok"],
};

export default function PedidoView({ token }: { token: string }) {
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(`/api/pedido/${token}`, { cache: "no-store" });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        if (alive) setD(j);
      } catch (e) { if (alive) setErr(e instanceof Error ? e.message : "Erro"); }
    };
    load();
    const t = setInterval(load, 10000);
    return () => { alive = false; clearInterval(t); };
  }, [token]);

  useEffect(() => {
    if (d?.order.pixCopyPaste) QRCode.toDataURL(d.order.pixCopyPaste, { margin: 1, width: 260 }).then(setQr).catch(() => setQr(null));
  }, [d?.order.pixCopyPaste]);

  if (err) return <main className="page"><div className="card"><h1>Ops</h1><p className="muted">{err}</p></div></main>;
  if (!d) return <main className="page"><div className="card"><p className="muted">Carregando seu pedido…</p></div></main>;
  const o = d.order;
  const [payLabel, payKind] = PAY[o.payStatus] ?? [o.payStatus, "wait"];
  const wa = d.store.whatsapp ? `https://wa.me/55${d.store.whatsapp.replace(/^55/, "")}?text=${encodeURIComponent(`Olá! Sobre meu pedido #${o.code}`)}` : null;

  return (
    <main className="page">
      <div className="card" style={{ textAlign: "center" }}>
        <p className="muted" style={{ margin: 0 }}>{d.store.name}</p>
        <h1 style={{ margin: "6px 0" }}>Pedido #{o.code}</h1>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          <span className={`pill ${payKind}`}>{payLabel}</span>
          {o.payStatus !== "expirado" && <span className="pill ok">{STATUS[o.status] ?? o.status}</span>}
        </div>
      </div>

      {o.payMethod === "pix_chave" && o.payStatus === "aguardando" && o.pixCopyPaste && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", textAlign: "center" }}>
          <strong>Pague {formatBRL(o.totalCents)} no Pix</strong>
          {qr && <img src={qr} alt="QR Code do Pix" width={220} height={220} />}
          <span className="muted">Recebedor: {d.store.pixName || d.store.name}</span>
          <button className="btnP" style={{ width: "100%" }} onClick={async () => { await navigator.clipboard.writeText(o.pixCopyPaste!); setCopied(true); setTimeout(() => setCopied(false), 2500); }}>
            {copied ? "Copiado! Cole no app do banco" : "Copiar Pix copia e cola"}
          </button>
          <span className="muted">Depois de pagar, mande o comprovante para a loja{wa ? " pelo WhatsApp" : ""}.</span>
          {wa && <a className="btnO" style={{ width: "100%" }} href={wa} target="_blank" rel="noreferrer">Enviar comprovante no WhatsApp</a>}
        </div>
      )}

      <div className="card">
        {o.items.map((i, k) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><span>{i.quantity}× {i.name}</span><span>{formatBRL(i.priceCents * i.quantity)}</span></div>
        ))}
        {o.deliveryFeeCents > 0 && <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><span>Entrega</span><span>{formatBRL(o.deliveryFeeCents)}</span></div>}
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 18, borderTop: "1px solid var(--line)", paddingTop: 10, marginTop: 6 }}><span>Total</span><span>{formatBRL(o.totalCents)}</span></div>
        {o.address && <p className="muted">Entrega em: {o.address}</p>}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        {wa && <a className="btnO" style={{ flex: 1 }} href={wa} target="_blank" rel="noreferrer">Falar com a loja</a>}
        <a className="btnO" style={{ flex: 1 }} href={`/loja/${d.store.slug}`}>Voltar à loja</a>
      </div>
    </main>
  );
}
