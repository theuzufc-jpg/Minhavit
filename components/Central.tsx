"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { directReviewLink } from "@/lib/app/reviewLinks";
import { formatBRL } from "@/lib/format";

type Loja = {
  id: number; owner: string; slug: string; nome: string; dono: string; cidade: string; segmento: string; tipo: string; whatsapp: string; logo: string;
  produtos: number; recebe: string; tier: "Max" | "Essencial" | null; plano: "pago" | "atrasado" | "teste" | "expirado"; venc: number | null; testeFim: number; cartao: boolean;
  criada: string; ultimoPedido: string | null; pedidosTotal: number; mes: { n: number; v: number; fee: number };
  reviewRequest: { mapsUrl: string; status: "pendente" | "enviado"; requestedAt: string; sentAt?: string; reviewUrl?: string } | null;
  food3dWait: { requestedAt: string } | null;
};
type Conta = { id: string; email: string; nome: string; foto: string; tel: string; via: string; criada: string; ultimoAcesso: string | null; lojas: number[] };
type H = { mes: string; ass: number; taxa: number; vendas: number; pedidos: number; lojas: number; ganho: number };
type T = {
  contas: number; semLoja: number; lojas: number; pagantes: number; atrasadas: number; teste: number; expiradas: number; cartao: number;
  ganhoMes: number; ganhoMesAnt: number; assMes: number; taxaMes: number; vendasMes: number; pedidosMes: number; ganhoTotal: number; mrr: number; ano: number; conversao: number;
};
type Piloto = {
 parceiros:{codigo:string;estado:string;programa:string;titular:string}[];
 comissoes:{codigo:string;id:number;parcela:number;valor:number;base:number;loja:number;estado:string;libera:string;cobranca:string}[];
 historico:{id:number;codigo:string;depois:string;motivo:string;criado:string}[];
 indicacoes:{loja:number;codigo:string}[];
};
type D = { piloto:Piloto|null; contas: Conta[]; lojas: Loja[]; historico: H[]; totals: T };

async function call<R>(method: string, body?: unknown): Promise<R> {
  const r = await fetch("/api/central", { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as { error?: string }).error || "Algo deu errado.");
  return j as R;
}
const dt = (v: string | number | null) => (v ? new Date(v).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "—");
const ago = (v: string | null) => { if (!v) return "nunca"; const d = Math.floor((Date.now() - new Date(v).getTime()) / 864e5); return d <= 0 ? "hoje" : d === 1 ? "ontem" : `há ${d} dias`; };
const telFmt = (t: string) => { const d = t.replace(/^55(?=\d{10,11}$)/, ""); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : t; };
const intl = (t: string) => { const d = t.replace(/\D/g, ""); return d.length <= 11 ? "55" + d : d; };
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const mesNome = (m: string) => MES[Number(m.slice(5, 7)) - 1] + "/" + m.slice(2, 4);
const PL: Record<string, [string, string]> = { pago: ["Essencial", "ok"], atrasado: ["Atrasado", "wa"], teste: ["Teste grátis", "in"], expirado: ["Expirado", "bad"] };

function msgPara(l: Loja | null, c: Conta | null) {
  const nome = (l?.dono || c?.nome || "").split(" ")[0];
  const oi = nome ? `Oi, ${nome}! ` : "Oi! ";
  if (l?.plano === "expirado") return `${oi}Aqui é da Mypeddi. Vi que o teste grátis da ${l.nome} acabou. Quer ajuda para ativar o Essencial e deixar a loja no ar de novo?`;
  if (l?.plano === "atrasado") return `${oi}Aqui é da Mypeddi. A mensalidade da ${l.nome} está em aberto. Posso te ajudar a pagar e deixar tudo certinho?`;
  if (l) return `${oi}Aqui é da Mypeddi. Tudo certo com a ${l.nome}? Precisa de ajuda com alguma coisa?`;
  return `${oi}Aqui é da Mypeddi. Vi que você criou sua conta. Quer ajuda para montar sua loja?`;
}

const CSS = `
.ct{min-height:100vh;background:#F4F6FB;color:#0B1020;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding-bottom:40px}
.ct *{box-sizing:border-box}
.ct-top{background:linear-gradient(135deg,#0B1020,#1D3FE0);color:#fff;padding:22px 16px 70px}
.ct-top .in,.ct-b{max-width:760px;margin:0 auto}
.ct-top small{opacity:.75;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:11px}
.ct-top h1{margin:4px 0 0;font-size:26px}
.ct-b{padding:0 14px;margin-top:-54px;display:flex;flex-direction:column;gap:12px}
.ct-hero{background:#fff;border-radius:22px;padding:18px;box-shadow:0 10px 30px rgba(11,16,32,.08)}
.ct-hero span{font-size:13px;color:#5B6478;font-weight:700}
.ct-hero b{display:block;font-size:34px;letter-spacing:-.02em;margin:2px 0}
.ct-up{color:#067647;font-weight:800;font-size:13px}.ct-down{color:#B42318;font-weight:800;font-size:13px}
.ct-tabs{display:flex;gap:6px;background:#fff;border-radius:16px;padding:5px;box-shadow:0 2px 8px rgba(11,16,32,.05);position:sticky;top:8px;z-index:5}
.ct-tabs button{flex:1;min-height:42px;border:0;border-radius:12px;background:none;font-weight:800;font-size:14px;color:#5B6478}
.ct-tabs button.on{background:#1D3FE0;color:#fff}
.ct-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ct-k{background:#fff;border-radius:18px;padding:14px;border:1px solid #E6E9F2}
.ct-k span{font-size:12px;color:#5B6478;font-weight:700}.ct-k b{display:block;font-size:22px;margin-top:2px}
.ct-c{background:#fff;border-radius:20px;padding:16px;border:1px solid #E6E9F2;display:flex;flex-direction:column;gap:10px}
.ct-c h3{margin:0;font-size:16px}
.ct-kv{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:7px 0;border-bottom:1px solid #EEF0F6}.ct-kv:last-child{border:0}
.ct-kv span:last-child,.ct-kv b{text-align:right;word-break:break-word}
.ct-bars{display:flex;align-items:flex-end;gap:6px;height:150px;padding-top:18px}
.ct-bar{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:100%;min-width:0}
.ct-bar i{display:block;width:100%;border-radius:6px 6px 2px 2px;background:#1D3FE0;min-height:3px}
.ct-bar i.z{background:#DCE3FF}
.ct-bar em{font-style:normal;font-size:10px;color:#5B6478;white-space:nowrap}
.ct-bar u{text-decoration:none;font-size:9px;font-weight:800;color:#1D3FE0;white-space:nowrap}
.ct-inp{width:100%;min-height:48px;border:1px solid #E6E9F2;border-radius:14px;padding:0 14px;font-size:16px;background:#fff}
.ct-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}
.ct-chip{flex:none;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid #E6E9F2;background:#fff;font-weight:700;font-size:13px;color:#0B1020}
.ct-chip.on{background:#0B1020;border-color:#0B1020;color:#fff}
.ct-row{display:flex;gap:8px;flex-wrap:wrap}
.ct-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 14px;border-radius:12px;border:1px solid #E6E9F2;background:#fff;font-weight:700;font-size:14px;color:#0B1020;text-decoration:none}
.ct-btn.wa{background:#16A34A;border-color:#16A34A;color:#fff}.ct-btn.red{color:#B42318;border-color:#F5C2C0}
.ct-av{width:48px;height:48px;border-radius:14px;background:#EEF2FF;flex:none;overflow:hidden;display:grid;place-items:center;font-weight:800;color:#1D3FE0;font-size:20px}
.ct-av img{width:100%;height:100%;object-fit:cover}
.ct-head{display:flex;gap:12px;align-items:center}.ct-head>div{flex:1;min-width:0}
.ct-head b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ct-mut{color:#5B6478;font-size:13px}.ct-head .ct-mut{display:block}
.ct-pill{flex:none;font-size:12px;font-weight:800;padding:5px 10px;border-radius:999px}
.ct-pill.ok{background:#E7F8EE;color:#067647}.ct-pill.wa{background:#FFF4E5;color:#B54708}.ct-pill.in{background:#EEF2FF;color:#1D3FE0}.ct-pill.bad{background:#FEECEC;color:#B42318}
.ct-more{border-top:1px solid #EEF0F6;padding-top:10px;display:flex;flex-direction:column;gap:8px}
`;

export default function Central() {
  const [d, setD] = useState<D | null>(null); const [err, setErr] = useState("");
  const [aba, setAba] = useState<"operacao" | "parceiros" | "ganhos" | "lojas" | "contas" | "avaliacoes" | "food3d">("ganhos");
  const [f, setF] = useState("todas"); const [q, setQ] = useState(""); const [busy, setBusy] = useState(""); const [open, setOpen] = useState<number | null>(null);
  const [reviewLinks, setReviewLinks] = useState<Record<number, string>>({});
  const load = () => call<D>("GET").then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const contaDe = useMemo(() => { const m: Record<string, Conta> = {}; for (const c of d?.contas ?? []) m[c.id] = c; return m; }, [d]);

  const shell = (body: ReactNode) => <div className="ct"><style>{CSS}</style>
    <div className="ct-top"><div className="in"><small>Central do dono</small><h1>Mypeddi</h1></div></div>
    <div className="ct-b">{body}</div></div>;
  if (err) return shell(<div className="ct-c">{err}</div>);
  if (!d) return shell(<div className="ct-c">Carregando…</div>);

  const t = d.totals;
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const nq = norm(q.trim());
  const lojas = d.lojas.filter((l) => {
    if (f === "teste" && l.plano !== "teste") return false;
    if (f === "pagantes" && l.plano !== "pago") return false;
    if (f === "atrasadas" && l.plano !== "atrasado") return false;
    if (f === "expiradas" && l.plano !== "expirado") return false;
    if (f === "semPedido" && l.pedidosTotal > 0) return false;
    if (!nq) return true;
    const c = contaDe[l.owner];
    return norm([l.nome, l.dono, l.cidade, l.segmento, l.slug, l.whatsapp, c?.email ?? "", c?.nome ?? ""].join(" ")).includes(nq);
  });
  const contas = d.contas.filter((c) => (f === "semLoja" ? !c.lojas.length : true) && (!nq || norm([c.email, c.nome, c.tel].join(" ")).includes(nq)));
  const maxG = Math.max(1, ...d.historico.map((h) => h.ganho));
  const dif = t.ganhoMes - t.ganhoMesAnt;

  async function dias(l: Loja, n: number) {
    if (!confirm(`${n > 0 ? "Dar" : "Tirar"} ${Math.abs(n)} dias de ${l.tier || "Essencial"} para ${l.nome}?`)) return;
    setBusy("d" + l.id);
    try { await call("POST", { acao: "dias", storeId: l.id, dias: n }); await load(); } catch (e) { alert((e as Error).message); }
    setBusy("");
  }
  async function excluir(c: Conta) {
    const ls = d!.lojas.filter((l) => l.owner === c.id);
    const txt = prompt(`Excluir a conta ${c.email}${ls.length ? ` e a loja ${ls.map((l) => l.nome).join(", ")} (com pedidos e produtos)` : ""}?\n\nNão tem volta. Digite EXCLUIR para confirmar.`);
    if ((txt || "").trim().toUpperCase() !== "EXCLUIR") return;
    setBusy("x" + c.id);
    try { await call("DELETE", { userId: c.id }); setOpen(null); await load(); } catch (e) { alert((e as Error).message); }
    setBusy("");
  }
  const copiar = (txt: string) => { navigator.clipboard?.writeText(txt).then(() => alert("Copiado")).catch(() => prompt("Copie:", txt)); };
  const chips = aba === "lojas"
    ? [["todas", `Todas ${t.lojas}`], ["teste", `Teste ${t.teste}`], ["pagantes", `Pagantes ${t.pagantes}`], ["atrasadas", `Atrasadas ${t.atrasadas}`], ["expiradas", `Expiradas ${t.expiradas}`], ["semPedido", "Sem pedidos"]]
    : [["todas", `Todas ${t.contas}`], ["semLoja", `Sem loja ${t.semLoja}`]];
  async function revisar(codigo:string,destino:string,item?:number){
    const motivo=prompt(destino==="paga"?"Confirme o repasse já realizado com a referência do Pix, ou registre o crédito de 30 dias.":"Motivo da alteração");
    if(!motivo?.trim())return;
    setBusy("parceiro");
    try{await call("POST",{acao:"parceiro",codigo,item,destino,motivo});await load()}
    catch(e){alert(e instanceof Error?e.message:"Revise a operação")}finally{setBusy("")}
  }
  const fila=d.lojas.filter(l=>l.plano==="atrasado"||l.plano==="teste"&&(l.testeFim-Date.now()<=3*864e5||!l.produtos||!l.pedidosTotal)).sort((a,b)=>a.testeFim-b.testeFim);
  const interessados3d = d.lojas.filter((l) => l.food3dWait?.requestedAt).sort((a, b) => (a.food3dWait!.requestedAt.localeCompare(b.food3dWait!.requestedAt) || a.id - b.id));

  return shell(<>
    <div className="ct-hero">
      <span>Receita bruta deste mês</span>
      <b>{formatBRL(t.ganhoMes)}</b>
      <span className={dif >= 0 ? "ct-up" : "ct-down"}>{dif >= 0 ? "▲" : "▼"} {formatBRL(Math.abs(dif))} em relação ao mês passado</span>
    </div>
    <div className="ct-tabs">
      {(["operacao","ganhos","parceiros", "lojas", "contas", "avaliacoes", "food3d"] as const).map((k) => <button key={k} className={aba === k ? "on" : ""} onClick={() => { setAba(k); setF("todas"); setOpen(null); }}>{k==="operacao"?"Operação":k==="parceiros"?"Parceiros":k === "ganhos" ? "Ganhos" : k === "lojas" ? `Lojas ${t.lojas}` : k === "contas" ? `Contas ${t.contas}` : k === "avaliacoes" ? `Avaliações ${d.lojas.filter((l) => l.reviewRequest?.status === "pendente").length}` : `3D ${interessados3d.length}`}</button>)}
    </div>

    {aba==="operacao"&&<section className="ct-c"><h3>Prioridades de hoje</h3>
      <p>Receita mensal recorrente de {formatBRL(t.mrr)} · {t.pagantes} lojas pagantes</p>
      <p>{t.teste} em teste · {t.atrasadas} em atraso · {t.semLoja} contas sem loja</p>
      <button className="ct-inp" onClick={load}>Atualizar dados</button>
      {!fila.length&&<p>Nenhuma loja precisa de atenção agora.</p>}
      {fila.map(l=><article key={l.id} style={{padding:"16px 0",borderBottom:"1px solid #8794ab44"}}>
        <strong>{l.nome}</strong> · {l.plano==="atrasado"?"Pagamento em atraso":"Teste até "+dt(l.testeFim)}
        <p>{!l.produtos?"Falta cadastrar o cardápio":!l.pedidosTotal?"Aguardando o primeiro pedido":"Teste perto do fim"}</p>
        <button onClick={()=>{setAba("lojas");setQ(l.nome);setF("todas");setOpen(l.id)}}>Ver detalhes</button>
      </article>)}</section>}
    {aba==="parceiros"&&<section className="ct-c"><h3>Parceiros e indicações</h3>
     {!d.piloto?<p>Piloto em configuração. As tabelas de parceiros ainda não estão acessíveis.</p>:<>
     <p>{d.piloto.indicacoes.length} lojas indicadas · {formatBRL(d.piloto.comissoes.filter(c=>c.estado==="aprovada").reduce((n,c)=>n+c.valor,0))} em repasses aprovados</p>
     <p>O repasse é manual. Registre somente após conferir a cobrança e efetuar o Pix. Estornos já pagos exigem conciliação.</p>
     {d.piloto.parceiros.map(p=><details key={p.codigo} style={{padding:"14px 0"}}><summary>{contaDe[p.titular]?.email||p.codigo} · {p.programa} · {p.estado}</summary>
       <p>{p.codigo} · {d.piloto?.indicacoes.filter(i=>i.codigo===p.codigo).length} cadastros</p>
       {["ativo","pausado","bloqueado"].filter(a=>a!==p.estado).map(a=><button style={{padding:10}} disabled={!!busy} key={a} onClick={()=>revisar(p.codigo,a)}>{a}</button>)}
       {d.piloto?.comissoes.filter(c=>c.codigo===p.codigo).map(c=><div key={c.id} style={{paddingBlock:12}}>
         Loja #{c.loja} · cobrança {c.cobranca} · parcela {c.parcela} de {formatBRL(c.base)}<br/>
         {c.valor?formatBRL(c.valor):"30 dias"} · {c.estado} · liberação em {dt(c.libera)}
         {c.estado!=="estornada"&&<div>{c.estado!=="paga"&&<button disabled={!!busy||Date.parse(c.libera)>Date.now()||p.estado!=="ativo"} onClick={()=>revisar(p.codigo,c.estado==="pendente"?"aprovada":"paga",c.id)}>{c.estado==="pendente"?"Aprovar":c.valor?"Registrar Pix já pago":"Aplicar crédito"}</button>}
         <button disabled={!!busy} onClick={()=>revisar(p.codigo,"estornada",c.id)}>Marcar estorno</button></div>}
       </div>)}</details>)}
     <h3>Últimas decisões</h3>{d.piloto.historico.map(h=><p key={h.id}>{dt(h.criado)} · {h.codigo} · {h.depois} · {h.motivo}</p>)}</>}
    </section>}
    {aba === "avaliacoes" && <div className="ct-c"><h3>Pedidos de link de avaliação</h3><p className="ct-mut">Confira o perfil da loja no Maps e disponibilize o link direto aqui. O lojista vê o resultado num pop-up e decide se quer ativar o botão no cardápio.</p>
      {d.lojas.filter((l) => l.reviewRequest).sort((a, b) => (b.reviewRequest?.requestedAt || "").localeCompare(a.reviewRequest?.requestedAt || "")).map((l) => {
        const r = l.reviewRequest!, published=directReviewLink(r.reviewUrl), link = reviewLinks[l.id] ?? "";
        const direct = directReviewLink(link);
        return <div className="ct-c" key={l.id}>
          <strong>{l.nome}</strong><span className="ct-mut">{published ? "✓ Disponível no painel" : r.status === "enviado" ? "● Enviado anteriormente · sem link salvo" : "● Pendente"} · {dt(r.requestedAt)}</span>
          <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer" className="ct-btn">Abrir página no Maps ↗</a>
          {published ? <a href={published} target="_blank" rel="noopener noreferrer" className="ct-btn">Conferir link entregue ↗</a> : <>
            <label className="ct-mut">Link direto de avaliação<input className="ct-in" type="url" value={link} onChange={(e) => setReviewLinks((prev) => ({ ...prev, [l.id]: e.target.value }))} placeholder="https://g.page/r/…/review" /></label>
            <button className="ct-btn" disabled={busy === "r" + l.id || !direct} onClick={async () => {
              setBusy("r" + l.id);
              try { await call("POST", { acao: "avaliacao_publicar", storeId: l.id, reviewUrl: direct, requestedAt: r.requestedAt }); await load(); }
              catch (e) { alert((e as Error).message); }
              finally { setBusy(""); }
            }}>{busy === "r" + l.id ? "Salvando…" : "Disponibilizar no painel"}</button>
          </>}
        </div>;
      })}{!d.lojas.some((l) => l.reviewRequest) && <p className="ct-mut">Nenhuma solicitação por enquanto.</p>}
    </div>}

    {aba === "food3d" && <div className="ct-c"><h3>Lista de interesse · Cardápio 3D</h3><p className="ct-mut">Ordem de inscrição. Converse com as lojas antes de escolher até 10 para o piloto. Esta lista não libera a geração nem reserva uma vaga.</p>
      {interessados3d.map((l, i) => <div className="ct-c" key={l.id}><strong>#{i + 1} · {l.nome}</strong><span className="ct-mut">{l.dono || "Lojista"} · {l.cidade || "Cidade não informada"} · inscrição em {dt(l.food3dWait!.requestedAt)}</span><div className="ct-row"><a className="ct-btn" href={`/loja/${l.slug}`} target="_blank" rel="noreferrer">Abrir cardápio ↗</a>{l.whatsapp ? <a className="ct-btn wa" href={`https://wa.me/${intl(l.whatsapp)}?text=${encodeURIComponent(`Oi, ${(l.dono || l.nome).split(" ")[0]}! Aqui é da Mypeddi. Vi seu interesse no Cardápio 3D. Estamos preparando um piloto e queria entender quais pratos você gostaria de mostrar em 3D. Podemos conversar?`)}`} target="_blank" rel="noreferrer">Conversar no WhatsApp</a> : <span className="ct-mut">Sem WhatsApp cadastrado</span>}</div></div>)}
      {!interessados3d.length && <p className="ct-mut">Nenhuma loja inscrita ainda.</p>}
    </div>}

    {aba === "ganhos" && <>
      <div className="ct-grid">
        <div className="ct-k"><span>Por mês (assinaturas ativas)</span><b>{formatBRL(t.mrr)}</b></div>
        <div className="ct-k"><span>Projeção em 12 meses</span><b>{formatBRL(t.ano)}</b></div>
        <div className="ct-k"><span>Ganho desde o início</span><b>{formatBRL(t.ganhoTotal)}</b></div>
        <div className="ct-k"><span>Teste → pagante</span><b>{t.conversao}%</b></div>
      </div>
      <div className="ct-c">
        <h3>Quanto você ganhou por mês</h3>
        <div className="ct-bars">
          {d.historico.map((h) => <div key={h.mes} className="ct-bar">
            {h.ganho > 0 && <u>{(h.ganho / 100).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</u>}
            <i className={h.ganho ? "" : "z"} style={{ height: `${Math.max(2, (h.ganho / maxG) * 100)}%` }} />
            <em>{mesNome(h.mes)}</em>
          </div>)}
        </div>
      </div>
      <div className="ct-c">
        <h3>Este mês</h3>
        <div className="ct-kv"><span>Mensalidades recebidas</span><b>{formatBRL(t.assMes)}</b></div>
        <div className="ct-kv"><span>Taxas por pedido</span><b>{formatBRL(t.taxaMes)}</b></div>
        <div className="ct-kv"><span>Vendido pelas lojas</span><span>{formatBRL(t.vendasMes)}</span></div>
        <div className="ct-kv"><span>Pedidos feitos</span><span>{t.pedidosMes}</span></div>
      </div>
      <div className="ct-grid">
        <div className="ct-k"><span>Pagantes</span><b style={{ color: "#067647" }}>{t.pagantes}</b></div>
        <div className="ct-k"><span>No teste grátis</span><b style={{ color: "#1D3FE0" }}>{t.teste}</b></div>
        <div className="ct-k"><span>Atrasadas</span><b style={{ color: t.atrasadas ? "#B54708" : undefined }}>{t.atrasadas}</b></div>
        <div className="ct-k"><span>Teste acabou</span><b style={{ color: t.expiradas ? "#B42318" : undefined }}>{t.expiradas}</b></div>
        <div className="ct-k"><span>Pagam no cartão</span><b>{t.cartao}</b></div>
        <div className="ct-k"><span>Contas sem loja</span><b>{t.semLoja}</b></div>
      </div>
      <div className="ct-c">
        <h3>Mês a mês</h3>
        {[...d.historico].reverse().map((h) => <div key={h.mes} className="ct-kv"><span>{mesNome(h.mes)} · {h.lojas} lojas novas · {h.pedidos} pedidos</span><b>{formatBRL(h.ganho)}</b></div>)}
      </div>
    </>}

    {(aba === "lojas" || aba === "contas") && <>
      <input className="ct-inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder={aba === "lojas" ? "Buscar loja, dono, cidade, WhatsApp…" : "Buscar e-mail ou nome…"} />
      <div className="ct-chips">{chips.map(([k, n]) => <button key={k} className={`ct-chip${f === k ? " on" : ""}`} onClick={() => setF(k)}>{n}</button>)}</div>
    </>}

    {aba === "lojas" && (lojas.length ? lojas.map((l) => {
      const c = contaDe[l.owner], p = PL[l.plano], ab = open === l.id;
      return <div key={l.id} className="ct-c">
        <div className="ct-head" onClick={() => setOpen(ab ? null : l.id)}>
          <div className="ct-av" style={{ flex: "none" }}>{l.logo ? <img src={l.logo} alt="" /> : l.nome.slice(0, 1).toUpperCase()}</div>
          <div><b>{l.nome}</b><span className="ct-mut">{[l.dono, l.tipo === "cardapio" ? "Cardápio" : l.tipo === "vitrine" ? "Vitrine" : "", l.cidade].filter(Boolean).join(" · ") || "—"}</span></div>
          <span className={`ct-pill ${p[1]}`}>{l.plano === "pago" ? l.tier || p[0] : l.tier ? l.tier + " · " + p[0] : p[0]}</span>
        </div>
        <span className="ct-mut">{l.plano === "teste" ? `Teste até ${dt(l.testeFim)}` : l.plano === "expirado" ? `Teste acabou em ${dt(l.testeFim)}` : `Pago até ${dt(l.venc)}${l.cartao ? " · cartão" : ""}`} · {l.pedidosTotal} pedidos · último {ago(l.ultimoPedido)}</span>
        <div className="ct-row">
          {l.whatsapp ? <a className="ct-btn wa" href={`https://wa.me/${intl(l.whatsapp)}?text=${encodeURIComponent(msgPara(l, c ?? null))}`} target="_blank" rel="noreferrer">WhatsApp {telFmt(l.whatsapp)}</a> : <span className="ct-btn" style={{ opacity: .6 }}>Sem WhatsApp</span>}
          <a className="ct-btn" href={`/loja/${l.slug}`} target="_blank" rel="noreferrer">Abrir loja ↗</a>
          <button className="ct-btn" onClick={() => setOpen(ab ? null : l.id)}>{ab ? "Menos" : "Mais"}</button>
        </div>
        {ab && <div className="ct-more">
          <div className="ct-kv"><span>Dono</span><b>{l.dono || c?.nome || "—"}</b></div>
          <div className="ct-kv"><span>E-mail</span><span>{c?.email || "—"}</span></div>
          <div className="ct-kv"><span>WhatsApp</span><span>{l.whatsapp ? telFmt(l.whatsapp) : "—"}</span></div>
          <div className="ct-kv"><span>Segmento</span><span>{l.segmento || "—"}</span></div>
          <div className="ct-kv"><span>Link</span><span>/loja/{l.slug}</span></div>
          <div className="ct-kv"><span>Criada em</span><span>{dt(l.criada)}</span></div>
          <div className="ct-kv"><span>Último acesso do dono</span><span>{ago(c?.ultimoAcesso ?? null)}</span></div>
          <div className="ct-kv"><span>Produtos</span><span>{l.produtos}</span></div>
          <div className="ct-kv"><span>Recebe por</span><span>{l.recebe}</span></div>
          <div className="ct-kv"><span>Este mês</span><span>{l.mes.n} pedidos · {formatBRL(l.mes.v)}</span></div>
          <div className="ct-row">
            {l.whatsapp && <a className="ct-btn" href={`tel:+${intl(l.whatsapp)}`}>Ligar</a>}
            {c?.email && <a className="ct-btn" href={`mailto:${c.email}?subject=${encodeURIComponent("Mypeddi – " + l.nome)}`}>E-mail</a>}
            <button className="ct-btn" onClick={() => copiar(`${location.origin}/loja/${l.slug}`)}>Copiar link</button>
          </div>
          <div className="ct-row">
            <button className="ct-btn" disabled={busy === "d" + l.id} onClick={() => dias(l, 7)}>+7 dias {l.tier || "Essencial"}</button>
            <button className="ct-btn" disabled={busy === "d" + l.id} onClick={() => dias(l, 30)}>+30 dias</button>
            {(l.plano === "pago" || l.plano === "atrasado") && <button className="ct-btn" disabled={busy === "d" + l.id} onClick={() => dias(l, -30)}>−30 dias</button>}
          </div>
          {c && <button className="ct-btn red" disabled={busy === "x" + c.id} onClick={() => excluir(c)}>{busy === "x" + c.id ? "Excluindo…" : "Excluir conta e loja"}</button>}
        </div>}
      </div>;
    }) : <div className="ct-c ct-mut">Nenhuma loja aqui.</div>)}

    {aba === "contas" && (contas.length ? contas.map((c) => {
      const ls = d.lojas.filter((l) => l.owner === c.id), tel = c.tel || ls.find((l) => l.whatsapp)?.whatsapp || "";
      return <div key={c.id} className="ct-c">
        <div className="ct-head">
          <div className="ct-av" style={{ borderRadius: 999, width: 42, height: 42 }}>{c.foto ? <img src={c.foto} alt="" referrerPolicy="no-referrer" /> : (c.nome || c.email || "?").slice(0, 1).toUpperCase()}</div>
          <div><b style={{ whiteSpace: "normal", wordBreak: "break-all" }}>{c.email || "(sem e-mail)"}</b><span className="ct-mut">{[c.nome, c.via === "google" ? "Google" : "E-mail", `criada ${dt(c.criada)}`, `acesso ${ago(c.ultimoAcesso)}`].filter(Boolean).join(" · ")}</span></div>
        </div>
        <span className="ct-mut">{ls.length ? `Loja: ${ls.map((l) => l.nome).join(", ")}` : <b style={{ color: "#B54708" }}>Ainda não criou a loja</b>}</span>
        <div className="ct-row">
          {tel && <a className="ct-btn wa" href={`https://wa.me/${intl(tel)}?text=${encodeURIComponent(msgPara(ls[0] ?? null, c))}`} target="_blank" rel="noreferrer">WhatsApp</a>}
          {c.email && <a className="ct-btn" href={`mailto:${c.email}?subject=${encodeURIComponent("Sua loja na Mypeddi")}`}>E-mail</a>}
          <button className="ct-btn red" disabled={busy === "x" + c.id} onClick={() => excluir(c)}>{busy === "x" + c.id ? "Excluindo…" : "Excluir conta"}</button>
        </div>
      </div>;
    }) : <div className="ct-c ct-mut">Nenhuma conta aqui.</div>)}
  </>);
}
