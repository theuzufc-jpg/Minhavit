"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { api, uploadImage, toCents, centsToInput } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";

type P = { id: number; name: string; description: string | null; category: string | null; price_cents: number; promo_price_cents: number | null; images: string[]; image_url: string | null; is_active: boolean; is_featured: boolean; stock: number | null };
const blank = { id: 0, name: "", description: "", category: "", price: "", promo: "", images: [] as string[], is_active: true, is_featured: false, track: false, stock: "" };

export default function Produtos() {
  const [list, setList] = useState<P[] | null>(null);
  const [q, setQ] = useState("");
  const [ed, setEd] = useState<typeof blank | null>(null);
  const [busy, setBusy] = useState(false); const [up, setUp] = useState(false); const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const load = () => api<{ products: P[] }>("/api/painel/products").then((r) => setList(r.products)).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  const cats = useMemo(() => [...new Set((list ?? []).map((p) => p.category?.trim()).filter(Boolean))] as string[], [list]);
  const shown = useMemo(() => (list ?? []).filter((p) => !q || `${p.name} ${p.category}`.toLowerCase().includes(q.toLowerCase())), [list, q]);

  const open = (p?: P) => { setErr(""); setEd(p ? { id: p.id, name: p.name, description: p.description ?? "", category: p.category ?? "", price: centsToInput(p.price_cents), promo: centsToInput(p.promo_price_cents), images: p.images?.length ? p.images : p.image_url ? [p.image_url] : [], is_active: p.is_active, is_featured: p.is_featured, track: p.stock !== null, stock: p.stock === null ? "" : String(p.stock) } : { ...blank }); };
  const pick = async (files: FileList | null) => {
    if (!files || !ed) return; setUp(true); setErr("");
    try { const urls: string[] = []; for (const f of Array.from(files).slice(0, 8 - ed.images.length)) urls.push(await uploadImage(f)); setEd((e) => e && { ...e, images: [...e.images, ...urls] }); }
    catch (e) { setErr((e as Error).message); } finally { setUp(false); if (fileRef.current) fileRef.current.value = ""; }
  };
  const save = async () => {
    if (!ed) return; setBusy(true); setErr("");
    try {
      await api("/api/painel/products", { body: { id: ed.id || undefined, name: ed.name, description: ed.description, category: ed.category, price_cents: toCents(ed.price), promo_price_cents: ed.promo ? toCents(ed.promo) : null, images: ed.images, is_active: ed.is_active, is_featured: ed.is_featured, stock: ed.track ? Number(ed.stock || 0) : null } });
      setEd(null); load();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const quick = async (p: P, patch: Partial<P>) => {
    const n = { ...p, ...patch }; setList((l) => l && l.map((x) => (x.id === p.id ? n : x)));
    await api("/api/painel/products", { body: { ...n, images: n.images?.length ? n.images : n.image_url ? [n.image_url] : [] } }).catch((e) => { alert(e.message); load(); });
  };
  const del = async () => { if (!ed?.id || !confirm("Apagar este produto?")) return; await api(`/api/painel/products?id=${ed.id}`, { method: "DELETE" }); setEd(null); load(); };

  return <>
    <div className="row" style={{ justifyContent: "space-between" }}><h2 className="h2" style={{ margin: 0 }}>Produtos {list ? `(${list.length})` : ""}</h2><button className="btnP" style={{ minHeight: 42 }} onClick={() => open()}>+ Novo produto</button></div>
    <input className="inp" placeholder="Buscar produto" value={q} onChange={(e) => setQ(e.target.value)} />
    {!list ? <p className="muted">Carregando…</p> : shown.length === 0 ? <div className="empty">Nenhum produto ainda. Toque em “+ Novo produto”.</div> : shown.map((p) => {
      const img = p.images?.[0] ?? p.image_url;
      return (
        <div key={p.id} className="pl" style={{ opacity: p.is_active ? 1 : 0.55 }}>
          {img ? <img src={img} alt="" /> : <div className="ph" />}
          <div style={{ flex: 1, minWidth: 0 }} onClick={() => open(p)}>
            <b style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.is_featured ? "⭐ " : ""}{p.name}</b>
            <small className="muted">{p.category || "Sem categoria"} · {p.promo_price_cents ? <><s>{formatBRL(p.price_cents)}</s> {formatBRL(p.promo_price_cents)}</> : formatBRL(p.price_cents)}</small>
            {p.stock !== null && <small style={{ display: "block", color: p.stock <= 0 ? "var(--bad)" : p.stock <= 3 ? "var(--warn)" : "var(--mut)", fontWeight: 700 }}>{p.stock <= 0 ? "Esgotado" : `${p.stock} em estoque`}</small>}
          </div>
          {p.stock !== null && <div className="row" style={{ gap: 2, flexWrap: "nowrap" }}><button className="btnO" style={{ minHeight: 34, padding: "4px 10px" }} onClick={() => quick(p, { stock: Math.max(0, (p.stock ?? 0) - 1) })}>−</button><button className="btnO" style={{ minHeight: 34, padding: "4px 10px" }} onClick={() => quick(p, { stock: (p.stock ?? 0) + 1 })}>+</button></div>}
          <label className="sw" style={{ border: 0, padding: 0 }}><input type="checkbox" checked={p.is_active} onChange={(e) => quick(p, { is_active: e.target.checked })} aria-label="Mostrar na loja" /></label>
        </div>
      );
    })}
    {ed && (
      <div className="modal" onClick={() => setEd(null)}><div onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: "space-between" }}><h3 className="h2" style={{ margin: 0 }}>{ed.id ? "Editar produto" : "Novo produto"}</h3><button className="link" onClick={() => setEd(null)}>Fechar</button></div>
        <div className="thumbs">
          {ed.images.map((u, i) => <div key={u} className="t"><img src={u} alt="" /><button onClick={() => setEd({ ...ed, images: ed.images.filter((_, k) => k !== i) })}>×</button></div>)}
          {ed.images.length < 8 && <button className="addPh" disabled={up} onClick={() => fileRef.current?.click()}>{up ? "…" : "+"}</button>}
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
        </div>
        <small className="muted">Até 8 fotos. A primeira aparece na loja.</small>
        <label className="lbl">Nome<input className="inp" value={ed.name} onChange={(e) => setEd({ ...ed, name: e.target.value })} maxLength={80} /></label>
        <label className="lbl">Descrição<textarea className="inp" rows={3} value={ed.description} onChange={(e) => setEd({ ...ed, description: e.target.value })} maxLength={500} /></label>
        <label className="lbl">Categoria<input className="inp" list="cats" value={ed.category} onChange={(e) => setEd({ ...ed, category: e.target.value })} placeholder="Ex.: Açaí, Bebidas, Vestidos" /></label>
        <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="grid2">
          <label className="lbl">Preço (R$)<input className="inp" inputMode="decimal" value={ed.price} onChange={(e) => setEd({ ...ed, price: e.target.value })} placeholder="0,00" /></label>
          <label className="lbl">Promoção (R$)<input className="inp" inputMode="decimal" value={ed.promo} onChange={(e) => setEd({ ...ed, promo: e.target.value })} placeholder="opcional" /></label>
        </div>
        <label className="sw">Controlar estoque<input type="checkbox" checked={ed.track} onChange={(e) => setEd({ ...ed, track: e.target.checked })} /></label>
        {ed.track && <label className="lbl">Quantidade em estoque<input className="inp" inputMode="numeric" value={ed.stock} onChange={(e) => setEd({ ...ed, stock: e.target.value.replace(/\D/g, "") })} /></label>}
        <label className="sw">Destaque na loja<input type="checkbox" checked={ed.is_featured} onChange={(e) => setEd({ ...ed, is_featured: e.target.checked })} /></label>
        <label className="sw">Mostrar na loja<input type="checkbox" checked={ed.is_active} onChange={(e) => setEd({ ...ed, is_active: e.target.checked })} /></label>
        {err && <div className="err">{err}</div>}
        <button className="btnP" disabled={busy || up} onClick={save}>{busy ? "Salvando…" : "Salvar"}</button>
        {ed.id > 0 && <button className="link" style={{ color: "var(--bad)" }} onClick={del}>Apagar produto</button>}
      </div></div>
    )}
  </>;
}
