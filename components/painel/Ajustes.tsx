"use client";
import { useState } from "react";
import { useStore } from "./PanelShell";
import { toCents, centsToInput } from "@/lib/panelClient";
import type { MyStore } from "@/lib/myStore";

function Section({ title, children, onSave, dirty }: { title: string; children: React.ReactNode; onSave: () => Promise<void>; dirty: boolean }) {
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h3 className="h2" style={{ margin: 0 }}>{title}</h3>
      {children}
      {err && <div className="err">{err}</div>}
      {msg && <div className="note ok">{msg}</div>}
      <button className="btnP" disabled={!dirty || busy} onClick={async () => { setBusy(true); setErr(""); try { await onSave(); setMsg("Salvo!"); setTimeout(() => setMsg(""), 1800); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } }}>{busy ? "Salvando…" : "Salvar"}</button>
    </div>
  );
}

export default function Ajustes() {
  const { store, save } = useStore();
  const pick = (s: MyStore) => ({ name: s.name, whatsapp: s.whatsapp ?? "", city: s.city ?? "", address: s.address ?? "", instagram: s.instagram ?? "", hours_text: s.hours_text ?? "" });
  const [dados, setDados] = useState(pick(store));
  const ent0 = { allow_pickup: store.allow_pickup, allow_delivery: store.allow_delivery, allow_shipping: store.allow_shipping, motoboy: store.delivery_by.includes("motoboy"), mototaxi: store.delivery_by.includes("mototaxi"), fee: centsToInput(store.delivery_fee_cents), min: centsToInput(store.min_order_cents) };
  const [ent, setEnt] = useState(ent0);
  const pay0 = { receive_mode: store.receive_mode, pix_key_type: store.pix_key_type ?? "aleatoria", pix_key: store.pix_key ?? "", pix_name: store.pix_name ?? "", pix_city: store.pix_city ?? store.city ?? "", accept_cash: store.accept_cash, accept_card_on_delivery: store.accept_card_on_delivery };
  const [pay, setPay] = useState(pay0);
  const D = (k: keyof typeof dados, label: string, ph = "", mode?: "tel") => <label className="lbl">{label}<input className="inp" inputMode={mode} value={dados[k]} placeholder={ph} onChange={(e) => setDados({ ...dados, [k]: e.target.value })} /></label>;

  return <>
    <h2 className="h2" style={{ margin: 0 }}>Ajustes</h2>

    <Section title="Dados da loja" dirty={JSON.stringify(dados) !== JSON.stringify(pick(store))} onSave={async () => { const s = await save(dados); setDados(pick(s)); }}>
      {D("name", "Nome da loja")}{D("whatsapp", "WhatsApp", "(75) 9 9999-9999", "tel")}{D("city", "Cidade", "Nova Cipó - BA")}
      {D("address", "Endereço (para retirada)", "Rua, número, bairro")}{D("instagram", "Instagram", "@sualoja")}{D("hours_text", "Horário", "Seg a sáb, 18h às 23h")}
    </Section>

    <Section title="Entrega e retirada" dirty={JSON.stringify(ent) !== JSON.stringify(ent0)} onSave={async () => {
      const by = [ent.motoboy ? "motoboy" : "", ent.mototaxi ? "mototaxi" : ""].filter(Boolean);
      await save({ allow_pickup: ent.allow_pickup, allow_delivery: ent.allow_delivery, allow_shipping: ent.allow_shipping, delivery_by: by.length ? by : ["motoboy"], delivery_fee_cents: toCents(ent.fee), min_order_cents: toCents(ent.min) });
    }}>
      <label className="sw">Cliente retira na loja<input type="checkbox" checked={ent.allow_pickup} onChange={(e) => setEnt({ ...ent, allow_pickup: e.target.checked })} /></label>
      <label className="sw">Faço entrega na cidade<input type="checkbox" checked={ent.allow_delivery} onChange={(e) => setEnt({ ...ent, allow_delivery: e.target.checked })} /></label>
      {ent.allow_delivery && <>
        <div className="chips"><button className={ent.motoboy ? "on" : ""} onClick={() => setEnt({ ...ent, motoboy: !ent.motoboy })}>Motoboy</button><button className={ent.mototaxi ? "on" : ""} onClick={() => setEnt({ ...ent, mototaxi: !ent.mototaxi })}>Mototáxi</button></div>
        <label className="lbl">Taxa de entrega (R$)<input className="inp" inputMode="decimal" value={ent.fee} placeholder="0,00 = grátis" onChange={(e) => setEnt({ ...ent, fee: e.target.value })} /></label>
      </>}
      <label className="sw">Envio pelos Correios / transportadora<input type="checkbox" checked={ent.allow_shipping} onChange={(e) => setEnt({ ...ent, allow_shipping: e.target.checked })} /></label>
      <label className="lbl">Pedido mínimo (R$)<input className="inp" inputMode="decimal" value={ent.min} placeholder="0,00 = sem mínimo" onChange={(e) => setEnt({ ...ent, min: e.target.value })} /></label>
    </Section>

    <Section title="Como você recebe" dirty={JSON.stringify(pay) !== JSON.stringify(pay0)} onSave={async () => { await save(pay); }}>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>O dinheiro das vendas cai direto na sua conta. O MINHAVIT não segura nada.</p>
      <button className={`payCard ${pay.receive_mode === "pix_key" ? "on" : ""}`} onClick={() => setPay({ ...pay, receive_mode: "pix_key" })}>
        <b>Pix na sua chave · sem taxa</b>
        <small>Funciona com qualquer banco (Nubank, Caixa, Inter, PicPay…). O cliente vê o QR Code e o “copia e cola” com o valor certinho, paga e manda o comprovante. Você confere e confirma no painel. Você paga só a mensalidade do app.</small>
      </button>
      {pay.receive_mode === "pix_key" && <>
        <div className="chips">{([["aleatoria", "Aleatória"], ["cpf", "CPF"], ["cnpj", "CNPJ"], ["telefone", "Telefone"], ["email", "E-mail"]] as const).map(([k, l]) => <button key={k} className={pay.pix_key_type === k ? "on" : ""} onClick={() => setPay({ ...pay, pix_key_type: k })}>{l}</button>)}</div>
        <label className="lbl">Sua chave Pix<input className="inp" value={pay.pix_key} onChange={(e) => setPay({ ...pay, pix_key: e.target.value })} placeholder="Cole aqui a sua chave" /></label>
        <div className="grid2">
          <label className="lbl">Nome do titular<input className="inp" value={pay.pix_name} maxLength={25} onChange={(e) => setPay({ ...pay, pix_name: e.target.value })} placeholder="Como aparece no banco" /></label>
          <label className="lbl">Cidade<input className="inp" value={pay.pix_city} maxLength={15} onChange={(e) => setPay({ ...pay, pix_city: e.target.value })} /></label>
        </div>
      </>}
      <div className="payCard" style={{ cursor: "default", opacity: 0.75 }}>
        <b>Mercado Pago · automático <span className="pill wait" style={{ fontSize: 11, padding: "2px 8px" }}>em breve</span></b>
        <small>O cliente paga Pix ou cartão e o pedido confirma sozinho, sem comprovante. O dinheiro cai na sua conta Mercado Pago. Custa a taxa do Mercado Pago + R$ 0,49 por pedido online acima de R$ 20 (pedidos menores não pagam). Dinheiro e cartão na entrega continuam sem taxa.</small>
      </div>
      <label className="sw">Aceito dinheiro na entrega/retirada<input type="checkbox" checked={pay.accept_cash} onChange={(e) => setPay({ ...pay, accept_cash: e.target.checked })} /></label>
      <label className="sw">Aceito cartão na entrega (maquininha)<input type="checkbox" checked={pay.accept_card_on_delivery} onChange={(e) => setPay({ ...pay, accept_card_on_delivery: e.target.checked })} /></label>
    </Section>

    <div className="card">
      <h3 className="h2">Seu plano</h3>
      <div className="kv"><span>Plano</span><b style={{ textTransform: "capitalize" }}>{store.plan}</b></div>
      <div className="kv"><span>Situação</span><b>{store.plan_status}</b></div>
      {store.plan_paid_until && <div className="kv"><span>Pago até</span><b>{new Date(store.plan_paid_until).toLocaleDateString("pt-BR")}</b></div>}
      <small className="muted">O plano grátis permite até 15 produtos. Pagamento da assinatura pelo app chega em breve.</small>
    </div>
  </>;
}
