"use client";
import { useMemo, useState } from "react";
import NICHES from "@/lib/niches.json";
import { THEMES } from "@/lib/themes";
import { api } from "@/lib/panelClient";

const FOOD = /acai|açaí|hamb|pizz|bolo|doce|confeit|marmit|salgad|lanche|restaur|sorvet|cafe|padar|churras|espet|comida|bebida|sushi|japon|pastel|tapioc|crepe|cerveja|adega|hortifr|mercad|açougue|acougue|food/i;

export default function Wizard({ onDone, onLogout }: { onDone: () => void; onLogout: () => void }) {
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ name: "", segment: "", whatsapp: "", city: "" });
  const [d, setD] = useState({ retirada: true, motoboy: true, mototaxi: false, envio: false });
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const niches = useMemo(() => Object.entries(NICHES as Record<string, string>).filter(([, n]) => n.toLowerCase().includes(q.toLowerCase())), [q]);
  const food = FOOD.test(f.segment) || FOOD.test((NICHES as Record<string, string>)[f.segment] ?? "");
  const template = useMemo(() => {
    const list = Object.values(THEMES).filter((t) => t.tipo === (food ? "comida" : "produtos"));
    return (list.find((t) => t.id === t.base) ?? list[0])?.id ?? "vitrine";
  }, [food]);

  const create = async () => {
    setBusy(true); setErr("");
    try { await api("/api/painel/store", { body: { ...f, template, delivery: d } }); onDone(); }
    catch (e) { setErr((e as Error).message); setBusy(false); }
  };

  return (
    <div className="pn"><div className="pnBody" style={{ maxWidth: 520 }}>
      <div className="row" style={{ justifyContent: "space-between" }}><span className="brand">MINHA<span>VIT</span></span><button className="link" onClick={onLogout}>Sair</button></div>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <small className="muted">Passo {step} de 3</small>
        {step === 1 && <>
          <h2 className="h2">Vamos criar sua loja</h2>
          <label className="lbl">Nome da loja<input className="inp" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Ex.: Açaí da Praça" maxLength={60} /></label>
          <label className="lbl">WhatsApp da loja<input className="inp" inputMode="tel" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} placeholder="(75) 9 9999-9999" /></label>
          <label className="lbl">Cidade<input className="inp" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Ex.: Nova Cipó - BA" /></label>
          <button className="btnP" disabled={f.name.trim().length < 2 || f.whatsapp.replace(/\D/g, "").length < 10} onClick={() => setStep(2)}>Continuar</button>
        </>}
        {step === 2 && <>
          <h2 className="h2">O que você vende?</h2>
          <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Procurar (ex.: açaí, roupa, bolo)" />
          <div className="chips" style={{ maxHeight: 320, overflowY: "auto" }}>
            {niches.map(([id, n]) => <button key={id} className={f.segment === id ? "on" : ""} onClick={() => setF({ ...f, segment: id })}>{n}</button>)}
          </div>
          <div className="row"><button className="btnO" onClick={() => setStep(1)}>Voltar</button><button className="btnP" style={{ flex: 1 }} disabled={!f.segment} onClick={() => setStep(3)}>Continuar</button></div>
        </>}
        {step === 3 && <>
          <h2 className="h2">Como o cliente recebe?</h2>
          <p className="muted" style={{ margin: 0 }}>Pode marcar mais de um. Dá para mudar depois.</p>
          {([["retirada", "Cliente retira na loja"], ["motoboy", "Entrega por motoboy"], ["mototaxi", "Entrega por mototáxi"], ["envio", "Envio pelos Correios / transportadora"]] as const).map(([k, l]) => (
            <label key={k} className="sw">{l}<input type="checkbox" checked={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.checked })} /></label>
          ))}
          {err && <div className="err">{err}</div>}
          <div className="row"><button className="btnO" onClick={() => setStep(2)}>Voltar</button><button className="btnP" style={{ flex: 1 }} disabled={busy} onClick={create}>{busy ? "Criando…" : "Criar minha loja"}</button></div>
        </>}
      </div>
    </div></div>
  );
}
