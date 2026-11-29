"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "./PanelShell";
import { THEMES, PALS, themeOf, type Pal } from "@/lib/themes";
import { renderStoreHtml } from "@/lib/storeHtml";
import { buildStoreModel } from "@/lib/storeModel";
import { api, uploadImage } from "@/lib/panelClient";
import type { PublicProduct, PublicStore } from "@/lib/types";

const CATS: [string, string][] = [["comida", "Comida"], ["doces", "Doces"], ["bebidas", "Bebidas"], ["saudavel", "Saudável"], ["moda", "Moda"], ["acess", "Acessórios"], ["beleza", "Beleza"], ["fitness", "Fitness"], ["infantil", "Infantil"], ["casa", "Casa"], ["festa", "Festa"], ["artesanato", "Artesanato"], ["pet", "Pet"], ["tech", "Tech"], ["fe", "Fé"]];

export default function Aparencia() {
  const { store, save } = useStore();
  const [prods, setProds] = useState<PublicProduct[]>([]);
  const [cat, setCat] = useState(themeOf(store.template).cat);
  const [more, setMore] = useState(12);
  const [draft, setDraft] = useState({ template: store.template, palette: store.palette as Pal | null, description: store.description ?? "", logo_url: store.logo_url, banner_url: store.banner_url, features: store.features ?? {} });
  const [busy, setBusy] = useState(""); const [msg, setMsg] = useState("");
  const logoRef = useRef<HTMLInputElement>(null); const banRef = useRef<HTMLInputElement>(null);
  useEffect(() => { api<{ products: PublicProduct[] }>("/api/painel/products").then((r) => setProds(r.products.filter((p) => (p as unknown as { is_active: boolean }).is_active))); }, []);

  const t = themeOf(draft.template);
  const list = useMemo(() => Object.values(THEMES).filter((x) => x.cat === cat), [cat]);
  const preview = useMemo(() => {
    const s = { ...store, ...draft, mp_online: store.receive_mode === "mercado_pago", pix_chave: store.receive_mode === "pix_key", accent_color: "" } as unknown as PublicStore;
    return renderStoreHtml(buildStoreModel(s, prods), { cat: "todos", q: "", sheet: null, info: false }, { cartCount: 0, cartTotal: 0, preview: true });
  }, [store, draft, prods]);
  const feats = draft.features as { fidelidade?: boolean; fidelidadeMeta?: number; fidelidadePremio?: string };

  const up = async (f: File | undefined, k: "logo_url" | "banner_url") => {
    if (!f) return; setBusy(k);
    try { const url = await uploadImage(f, k === "logo_url" ? 600 : 1600); setDraft((d) => ({ ...d, [k]: url })); } catch (e) { alert((e as Error).message); } finally { setBusy(""); }
  };
  const publish = async () => {
    setBusy("save");
    try { await save(draft); setMsg("Salvo! Sua loja já está com o visual novo."); setTimeout(() => setMsg(""), 2500); } catch (e) { alert((e as Error).message); } finally { setBusy(""); }
  };
  const dirty = JSON.stringify(draft) !== JSON.stringify({ template: store.template, palette: store.palette, description: store.description ?? "", logo_url: store.logo_url, banner_url: store.banner_url, features: store.features ?? {} });

  return <>
    <h2 className="h2" style={{ margin: 0 }}>Aparência</h2>
    <div className="phone"><div className="sfx" dangerouslySetInnerHTML={{ __html: preview }} /></div>
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <b>Modelo da loja: {t.nome}</b>
      <div className="tabs">{CATS.map(([k, l]) => <button key={k} className={cat === k ? "on" : ""} onClick={() => { setCat(k); setMore(12); }}>{l}</button>)}</div>
      <div className="tplGrid" style={{ maxHeight: "none" }}>
        {list.slice(0, more).map((x) => (
          <button key={x.id} className={`tpl ${draft.template === x.id ? "on" : ""}`} onClick={() => setDraft({ ...draft, template: x.id, palette: null })}>
            <div style={{ height: 86, background: x.pal.bg, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 8, gap: 4 }}>
              <div style={{ height: 30, borderRadius: 8, background: x.pal.p }} />
              <div style={{ display: "flex", gap: 4 }}><i style={{ flex: 1, height: 18, borderRadius: 6, background: x.pal.a, opacity: 0.85 }} /><i style={{ flex: 1, height: 18, borderRadius: 6, background: x.pal.tx, opacity: 0.15 }} /></div>
            </div>
            <div className="tb"><b>{x.nome}</b><small>{x.desc}</small></div>
          </button>
        ))}
      </div>
      {more < list.length && <button className="btnO" onClick={() => setMore(more + 12)}>Ver mais modelos ({list.length - more})</button>}
    </div>
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <b>Cores</b>
      <div className="swatches">
        <button className={!draft.palette ? "on" : ""} onClick={() => setDraft({ ...draft, palette: null })}><span className="dots"><i style={{ background: t.pal.p }} /><i style={{ background: t.pal.a }} /><i style={{ background: t.pal.bg }} /></span>Do modelo</button>
        {PALS.map((p) => <button key={p.n} className={draft.palette?.p === p.p && draft.palette?.bg === p.bg ? "on" : ""} onClick={() => setDraft({ ...draft, palette: { p: p.p, a: p.a, bg: p.bg, tx: p.tx } })}><span className="dots"><i style={{ background: p.p }} /><i style={{ background: p.a }} /><i style={{ background: p.bg }} /></span>{p.n}</button>)}
      </div>
    </div>
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <b>Logo e banner</b>
      <div className="row">
        <button className="btnO" disabled={!!busy} onClick={() => logoRef.current?.click()}>{busy === "logo_url" ? "Enviando…" : draft.logo_url ? "Trocar logo" : "Enviar logo"}</button>
        <button className="btnO" disabled={!!busy} onClick={() => banRef.current?.click()}>{busy === "banner_url" ? "Enviando…" : draft.banner_url ? "Trocar banner" : "Enviar banner"}</button>
        {(draft.logo_url || draft.banner_url) && <button className="link" onClick={() => setDraft({ ...draft, logo_url: null, banner_url: null })}>Remover fotos</button>}
      </div>
      <input ref={logoRef} type="file" accept="image/*" hidden onChange={(e) => up(e.target.files?.[0], "logo_url")} />
      <input ref={banRef} type="file" accept="image/*" hidden onChange={(e) => up(e.target.files?.[0], "banner_url")} />
      <label className="lbl">Frase da loja<textarea className="inp" rows={2} maxLength={200} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Ex.: O açaí mais cremoso de Nova Cipó" /></label>
    </div>
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label className="sw">Cartão fidelidade<input type="checkbox" checked={!!feats.fidelidade} onChange={(e) => setDraft({ ...draft, features: { ...draft.features, fidelidade: e.target.checked } })} /></label>
      {feats.fidelidade && <div className="grid2">
        <label className="lbl">Pedidos para ganhar<input className="inp" inputMode="numeric" value={feats.fidelidadeMeta ?? 10} onChange={(e) => setDraft({ ...draft, features: { ...draft.features, fidelidadeMeta: Number(e.target.value.replace(/\D/g, "")) || 1 } })} /></label>
        <label className="lbl">Prêmio<input className="inp" value={feats.fidelidadePremio ?? ""} placeholder="Ex.: 1 açaí de 500ml" onChange={(e) => setDraft({ ...draft, features: { ...draft.features, fidelidadePremio: e.target.value.slice(0, 60) } })} /></label>
      </div>}
    </div>
    <div style={{ position: "sticky", bottom: 84, zIndex: 20 }}>
      <button className="btnP" style={{ width: "100%" }} disabled={!dirty || busy === "save"} onClick={publish}>{busy === "save" ? "Salvando…" : dirty ? "Salvar visual" : "Tudo salvo"}</button>
    </div>
    {msg && <div className="toast">{msg}</div>}
  </>;
}
