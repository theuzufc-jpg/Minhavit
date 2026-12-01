"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { api } from "@/lib/panelClient";
import { formatBRL } from "@/lib/format";

type Loja = {
  id: number; owner: string; slug: string; nome: string; dono: string; cidade: string; segmento: string; tipo: string; whatsapp: string; logo: string;
  produtos: number; aberto: boolean; recebe: string; plano: "pago" | "atrasado" | "teste" | "expirado"; venc: number | null; testeFim: number; cartao: boolean;
  criada: string; ultimoPedido: string | null; pedidosTotal: number; mes: { n: number; v: number; fee: number };
};
type Conta = { id: string; email: string; nome: string; foto: string; tel: string; via: string; criada: string; ultimoAcesso: string | null; lojas: number[] };
type T = { contas: number; semLoja: number; lojas: number; pagantes: number; atrasadas: number; teste: number; expiradas: number; cartao: number; subs: number; fees: number; gmv: number; pedidos: number; mrr: number };
type D = { contas: Conta[]; lojas: Loja[]; totals: T };

const dt = (v: string | number | null) => (v ? new Date(v).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "—");
const ago = (v: string | null) => {
  if (!v) return "nunca";
  const d = Math.floor((Date.now() - new Date(v).getTime()) / 864e5);
  return d <= 0 ? "hoje" : d === 1 ? "ontem" : `há ${d} dias`;
};
const telFmt = (t: string) => { const d = t.replace(/^55/, ""); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : t; };
const waUrl = (t: string, msg: string) => { let d = t.replace(/\D/g, ""); if (d.length <= 11) d = "55" + d; return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`; };
const PL: Record<string, [string, string, string]> = { pago: ["Essencial", "#E7F8EE", "#067647"], atrasado: ["Atrasado", "#FFF4E5", "#B54708"], teste: ["Teste grátis", "#EEF2FF", "#1D3FE0"], expirado: ["Expirado", "#FEECEC", "#B42318"] };

const S: Record<string, CSSProperties> = {
  row: { display: "flex", gap: 8, flexWrap: "wrap" },
  btn: { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 40, padding: "0 14px", borderRadius: 12, border: "1px solid var(--line)", background: "#fff", fontWeight: 700, fontSize: 14, color: "#0B1020", textDecoration: "none", cursor: "pointer" },
  wa: { background: "#16A34A", borderColor: "#16A34A", color: "#fff" },
  red: { color: "#B42318", borderColor: "#F5C2C0" },
  chip: { minHeight: 36, padding: "0 12px", borderRadius: 999, border: "1px solid var(--line)", background: "#fff", fontWeight: 700, fontSize: 13, whiteSpace: "nowrap", cursor: "pointer" },
  chipOn: { background: "#1D3FE0", borderColor: "#1D3FE0", color: "#fff" },
};

function msgPara(l: Loja | null, c: Conta | null) {
  const nome = (l?.dono || c?.nome || "").split(" ")[0];
  const oi = nome ? `Oi, ${nome}! ` : "Oi! ";
  if (l?.plano === "expirado") return `${oi}Aqui é do MINHAVIT. Vi que o teste grátis da ${l.nome} acabou. Quer ajuda para ativar o Essencial e deixar a loja no ar de novo?`;
  if (l?.plano === "atrasado") return `${oi}Aqui é do MINHAVIT. A mensalidade da ${l.nome} está em aberto. Posso te ajudar a pagar e deixar tudo certinho?`;
  if (l) return `${oi}Aqui é do MINHAVIT. Tudo certo com a ${l.nome}? Precisa de ajuda com alguma coisa?`;
  return `${oi}Aqui é do MINHAVIT. Vi que você criou sua conta. Quer ajuda para montar sua loja?`;
}

export default function Dono() {
  const [d, setD] = useState<D | null>(null); const [err, setErr] = useState("");
  const [aba, setAba] = useState<"resumo" | "lojas" | "contas">("lojas");
  const [f, setF] = useState("todas"); const [q, setQ] = useState(""); const [busy, setBusy] = useState(""); const [open, setOpen] = useState<number | string | null>(null);
  const load = () => api<D>("/api/painel/dono").then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const contaDe = useMemo(() => { const m: Record<string, Conta> = {}; for (const c of d?.contas ?? []) m[c.id] = c; return m; }, [d]);
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const nq = norm(q.trim());

  if (err) return <div className="err">{err}</div>;
  if (!d) return <p className="muted">Carregando…</p>;
  const t = d.totals;

  const lojas = d.lojas.filter((l) => {
    if (f === "teste" && l.plano !== "teste") return false;
    if (f === "pagantes" && l.plano !== "pago") return false;
    if (f === "atrasadas" && l.plano !== "atrasado") return false;
    if (f === "expiradas" && l.plano !== "expirado") return false;
    if (f === "semPedido" && l.pedidosTotal > 0) return false;
    if (f === "semWhats" && l.whatsapp) return false;
    if (!nq) return true;
    const c = contaDe[l.owner];
    return norm([l.nome, l.dono, l.cidade, l.segmento, l.slug, l.whatsapp, c?.email ?? "", c?.nome ?? ""].join(" ")).includes(nq);
  });
  const contas = d.contas.filter((c) => (f === "semLoja" ? !c.lojas.length : true) && (!nq || norm([c.email, c.nome, c.tel].join(" ")).includes(nq)));

  async function dias(l: Loja, n: number) {
    if (!confirm(`${n > 0 ? "Dar" : "Tirar"} ${Math.abs(n)} dias de Essencial para ${l.nome}?`)) return;
    setBusy("d" + l.id);
    try { await api("/api/painel/dono", { body: { acao: "dias", storeId: l.id, dias: n } }); await load(); } catch (e) { alert((e as Error).message); }
    setBusy("");
  }
  async function excluir(c: Conta) {
    const ls = d!.lojas.filter((l) => l.owner === c.id);
    const txt = prompt(`Excluir a conta ${c.email}${ls.length ? ` e a loja ${ls.map((l) => l.nome).join(", ")} (com pedidos e produtos)` : ""}?\n\nIsso não tem volta. Digite EXCLUIR para confirmar.`);
    if ((txt || "").trim().toUpperCase() !== "EXCLUIR") return;
    setBusy("x" + c.id);
    try { await api("/api/painel/dono", { method: "DELETE", body: { userId: c.id } }); await load(); setOpen(null); } catch (e) { alert((e as Error).message); }
    setBusy("");
  }
  const copiar = (txt: string) => { navigator.clipboard?.writeText(txt).then(() => alert("Copiado: " + txt)).catch(() => prompt("Copie:", txt)); };
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const chips = aba === "lojas"
    ? [["todas", `Todas ${t.lojas}`], ["teste", `Teste ${t.teste}`], ["pagantes", `Pagantes ${t.pagantes}`], ["atrasadas", `Atrasadas ${t.atrasadas}`], ["expiradas", `Expiradas ${t.expiradas}`], ["semPedido", "Sem pedidos"], ["semWhats", "Sem WhatsApp"]]
    : [["todas", `Todas ${t.contas}`], ["semLoja", `Sem loja ${t.semLoja}`]];

  return <>
    <h2 className="h2" style={{ margin: 0 }}>Painel do dono</h2>
    <div style={{ ...S.row, flexWrap: "nowrap", overflowX: "auto" }}>
      {(["lojas", "contas", "resumo"] as const).map((k) => <button key={k} style={{ ...S.chip, ...(aba === k ? S.chipOn : {}), minHeight: 42, fontSize: 15 }} onClick={() => { setAba(k); setF("todas"); }}>{k === "lojas" ? `Lojas (${t.lojas})` : k === "contas" ? `Contas (${t.contas})` : "Resumo"}</button>)}
    </div>

    {aba === "resumo" && <>
      <div className="stats">
        <div><span>Contas</span><strong>{t.contas}</strong></div>
        <div><span>Lojas</span><strong>{t.lojas}</strong></div>
        <div><span>Sem loja</span><strong>{t.semLoja}</strong></div>
        <div><span>No teste</span><strong>{t.teste}</strong></div>
        <div><span>Pagantes</span><strong style={{ color: "#067647" }}>{t.pagantes}</strong></div>
        <div><span>Atrasadas</span><strong style={{ color: t.atrasadas ? "#B54708" : undefined }}>{t.atrasadas}</strong></div>
        <div><span>Expiradas</span><strong style={{ color: t.expiradas ? "#B42318" : undefined }}>{t.expiradas}</strong></div>
        <div><span>No cartão</span><strong>{t.cartao}</strong></div>
        <div><span>Pedidos no mês</span><strong>{t.pedidos}</strong></div>
      </div>
      <div className="card">
        <b>Dinheiro</b>
        <div className="kv"><span>Receita por mês (assinaturas ativas)</span><b>{formatBRL(t.mrr)}</b></div>
        <div className="kv"><span>Assinaturas recebidas este mês</span><b>{formatBRL(t.subs)}</b></div>
        <div className="kv"><span>Taxas ganhas este mês</span><b>{formatBRL(t.fees)}</b></div>
        <div className="kv"><span>Vendido pelas lojas este mês</span><span>{formatBRL(t.gmv)}</span></div>
        <div className="kv"><span>Teste → pagante</span><b>{t.lojas ? Math.round(((t.pagantes + t.atrasadas) / t.lojas) * 100) : 0}%</b></div>
      </div>
    </>}

    {aba !== "resumo" && <>
      <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder={aba === "lojas" ? "Buscar loja, dono, cidade, WhatsApp…" : "Buscar e-mail ou nome…"} style={{ minHeight: 48 }} />
      <div style={{ ...S.row, flexWrap: "nowrap", overflowX: "auto", paddingBottom: 2 }}>
        {chips.map(([k, n]) => <button key={k} style={{ ...S.chip, ...(f === k ? S.chipOn : {}) }} onClick={() => setF(k)}>{n}</button>)}
      </div>
    </>}

    {aba === "lojas" && (lojas.length ? lojas.map((l) => {
      const c = contaDe[l.owner], p = PL[l.plano], aberto = open === l.id;
      return <div key={l.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", cursor: "pointer" }} onClick={() => setOpen(aberto ? null : l.id)}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "#EEF2FF", flex: "none", overflow: "hidden", display: "grid", placeItems: "center", fontWeight: 800, color: "#1D3FE0", fontSize: 20 }}>
            {l.logo ? <img src={l.logo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : l.nome.slice(0, 1).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.nome}</b>
            <small className="muted">{[l.dono, l.tipo === "cardapio" ? "Cardápio" : l.tipo === "vitrine" ? "Vitrine" : "", l.segmento, l.cidade].filter(Boolean).join(" · ") || "—"}</small>
          </div>
          <span className="pill" style={{ background: p[1], color: p[2], flex: "none" }}>{p[0]}</span>
        </div>
        <small className="muted">
          {l.plano === "teste" ? `Teste até ${dt(l.testeFim)}` : l.plano === "expirado" ? `Teste acabou em ${dt(l.testeFim)}` : `Pago até ${dt(l.venc)}${l.cartao ? " · cartão automático" : ""}`}
          {" · "}{l.pedidosTotal} pedidos · último {ago(l.ultimoPedido)}
        </small>
        <div style={S.row}>
          {l.whatsapp ? <a style={{ ...S.btn, ...S.wa }} href={waUrl(l.whatsapp, msgPara(l, c ?? null))} target="_blank" rel="noreferrer">WhatsApp {telFmt(l.whatsapp)}</a> : <span style={{ ...S.btn, opacity: .6 }}>Sem WhatsApp</span>}
          <a style={S.btn} href={`/loja/${l.slug}`} target="_blank" rel="noreferrer">Abrir loja ↗</a>
          <button style={S.btn} onClick={() => setOpen(aberto ? null : l.id)}>{aberto ? "Menos" : "Mais"}</button>
        </div>
        {aberto && <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 10 }}>
          <div className="kv"><span>Dono</span><b>{l.dono || c?.nome || "—"}</b></div>
          <div className="kv"><span>E-mail</span><span style={{ wordBreak: "break-all", textAlign: "right" }}>{c?.email || "—"}</span></div>
          <div className="kv"><span>WhatsApp</span><span>{l.whatsapp ? telFmt(l.whatsapp) : "—"}</span></div>
          <div className="kv"><span>Link</span><span style={{ wordBreak: "break-all", textAlign: "right" }}>/loja/{l.slug}</span></div>
          <div className="kv"><span>Criada em</span><span>{dt(l.criada)}</span></div>
          <div className="kv"><span>Último acesso do dono</span><span>{ago(c?.ultimoAcesso ?? null)}</span></div>
          <div className="kv"><span>Produtos</span><span>{l.produtos}</span></div>
          <div className="kv"><span>Recebe por</span><span>{l.recebe}</span></div>
          <div className="kv"><span>Este mês</span><span>{l.mes.n} pedidos · {formatBRL(l.mes.v)}</span></div>
          <div style={S.row}>
            {l.whatsapp && <a style={S.btn} href={`tel:+${l.whatsapp.length <= 11 ? "55" + l.whatsapp : l.whatsapp}`}>Ligar</a>}
            {c?.email && <a style={S.btn} href={`mailto:${c.email}?subject=${encodeURIComponent("MINHAVIT – " + l.nome)}`}>E-mail</a>}
            <button style={S.btn} onClick={() => copiar(`${origin}/loja/${l.slug}`)}>Copiar link</button>
          </div>
          <div style={S.row}>
            <button style={S.btn} disabled={busy === "d" + l.id} onClick={() => dias(l, 7)}>+7 dias Essencial</button>
            <button style={S.btn} disabled={busy === "d" + l.id} onClick={() => dias(l, 30)}>+30 dias</button>
            {(l.plano === "pago" || l.plano === "atrasado") && <button style={S.btn} disabled={busy === "d" + l.id} onClick={() => dias(l, -30)}>−30 dias</button>}
          </div>
          {c && <button style={{ ...S.btn, ...S.red }} disabled={busy === "x" + c.id} onClick={() => excluir(c)}>{busy === "x" + c.id ? "Excluindo…" : "Excluir conta e loja"}</button>}
        </div>}
      </div>;
    }) : <p className="muted">Nenhuma loja aqui.</p>)}

    {aba === "contas" && (contas.length ? contas.map((c) => {
      const ls = d.lojas.filter((l) => l.owner === c.id), tel = c.tel || ls.find((l) => l.whatsapp)?.whatsapp || "";
      return <div key={c.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 42, height: 42, borderRadius: 999, background: "#EEF2FF", flex: "none", overflow: "hidden", display: "grid", placeItems: "center", fontWeight: 800, color: "#1D3FE0" }}>
            {c.foto ? <img src={c.foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} referrerPolicy="no-referrer" /> : (c.nome || c.email).slice(0, 1).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: "block", wordBreak: "break-all" }}>{c.email || "(sem e-mail)"}</b>
            <small className="muted">{[c.nome, c.via === "google" ? "Google" : "E-mail", `criada ${dt(c.criada)}`, `acesso ${ago(c.ultimoAcesso)}`].filter(Boolean).join(" · ")}</small>
          </div>
        </div>
        <small>{ls.length ? `Loja: ${ls.map((l) => l.nome).join(", ")}` : <span style={{ color: "#B54708", fontWeight: 700 }}>Ainda não criou a loja</span>}</small>
        <div style={S.row}>
          {tel && <a style={{ ...S.btn, ...S.wa }} href={waUrl(tel, msgPara(ls[0] ?? null, c))} target="_blank" rel="noreferrer">WhatsApp</a>}
          {c.email && <a style={S.btn} href={`mailto:${c.email}?subject=${encodeURIComponent("Sua loja no MINHAVIT")}`}>E-mail</a>}
          <button style={{ ...S.btn, ...S.red }} disabled={busy === "x" + c.id} onClick={() => excluir(c)}>{busy === "x" + c.id ? "Excluindo…" : "Excluir conta"}</button>
        </div>
      </div>;
    }) : <p className="muted">Nenhuma conta aqui.</p>)}
  </>;
}
