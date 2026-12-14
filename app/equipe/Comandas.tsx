"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import type {StaffRole} from "@/lib/app/staffRules";
type Session={id:string;table_no:number;pin:string;total:number;count:number;waiter_at:string|null;bill_at:string|null;waiter_reason?:string|null;bill_method?:string|null};
type Data={tables:number[];sessions:Session[]};
const REASON:Record<string,string>={pedido:"Quer fazer pedido",agua:"Água ou gelo",talheres:"Talheres ou guardanapo",ajuda:"Precisa de ajuda"},METHOD:Record<string,string>={pix:"Pix",cartao:"Cartão",dinheiro:"Dinheiro"};
const ago=(iso:string,now:number)=>{const m=Math.max(0,Math.floor((now-Date.parse(iso))/60000));return m<1?"agora":m===1?"há 1 min":"há "+m+" min";};
type Call={s:Session;kind:"call"|"bill";at:string};
function callsOf(d?:Data):Call[]{const out:Call[]=[];for(const s of d?.sessions||[]){if(s.waiter_at)out.push({s,kind:"call",at:s.waiter_at});if(s.bill_at)out.push({s,kind:"bill",at:s.bill_at});}return out.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));}
function beep(){try{const A=(window as unknown as {AudioContext:typeof AudioContext}).AudioContext;const c=new A(),o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=880;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.25,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.45);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.5);setTimeout(()=>void c.close(),800);}catch{}try{navigator.vibrate?.([180,80,180]);}catch{}}
const brl=(c:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(c/100);
export default function Comandas({shop,role,selected,owner}:{shop:number;role:StaffRole;selected:number;owner:boolean}){
 const [data,setData]=useState<Data>(),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const [closing,setClosing]=useState<Session|null>(null),[method,setMethod]=useState("dinheiro");
 const [now,setNow]=useState(()=>Date.now()),seen=useRef<Set<string>|null>(null);
 const url="/api/equipe/mesas?loja="+shop;
 useEffect(()=>{const i=setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(i);},[]);
 useEffect(()=>{if(!data)return;const keys=new Set(callsOf(data).map(c=>c.s.id+c.kind+c.at));
  if(seen.current&&[...keys].some(k=>!seen.current!.has(k)))beep();seen.current=keys;},[data]);
 const refresh=useCallback(async(clear=true)=>{
  try{const r=await fetch(url,{cache:"no-store"}),v=await r.json();if(!r.ok)throw Error(v.error||"Não foi possível carregar comandas.");
   setData(v);if(clear)setError("");
  }catch(e){setError(e instanceof Error?e.message:"Não foi possível atualizar comandas.");}
 },[url]);
 useEffect(()=>{void refresh();const i=setInterval(()=>{if(!document.hidden)void refresh();},5000);return()=>clearInterval(i);},[refresh]);
 async function act(action:string,mesa:number,s?:Session){
  if(busy)return;setBusy(true);setError("");
  try{const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,mesa,id:s?.id,total:s?.total,method})}),v=await r.json();
   if(!r.ok)throw Error(v.error||"Não foi possível atualizar a comanda.");setClosing(null);
  }catch(e){setError(e instanceof Error?e.message:"Falha ao salvar.");setClosing(null);}
  finally{await refresh(false);setBusy(false);}
 }
 const canClose=role==="gerente"||role==="caixa",canOpen=role!=="caixa",tables=(data?.tables||[]).filter(n=>!selected||selected===n);
 const openCount=tables.filter(n=>data?.sessions.some(s=>s.table_no===n)).length;
 return <section id="comandas" aria-label="Comandas por mesa">
  <div className="eq-table-head"><div><h2>Comandas por mesa</h2><p>Atendimento e fechamento no salão</p></div>{data&&<span className="eq-table-count">{openCount} {openCount===1?"aberta":"abertas"}</span>}</div>
  {error&&<div role="alert" className="eq-alert eq-alert--error">{error} <button type="button" className="eq-secondary" onClick={()=>void refresh()}>Tentar novamente</button></div>}
  {!data&&!error&&<p className="eq-loading" role="status">Carregando comandas…</p>}
  {data&&!tables.length&&<div className="eq-empty"><span aria-hidden="true">▦</span><div><strong>{selected?"Nenhuma mesa neste filtro":"Nenhuma mesa disponível"}</strong><p>{role==="garcom"?"O lojista pode liberar mesas para sua equipe.":"As mesas cadastradas na loja aparecem aqui."}</p>{owner&&<a href="/painel">Abrir painel da loja</a>}</div></div>}
  {data&&(()=>{const calls=callsOf(data).filter(c=>!selected||c.s.table_no===selected);return calls.length?<div className="eq-calls" role="status" aria-live="polite">
   <p className="eq-calls-title">Chamados <b>{calls.length}</b><span>mais antigos primeiro</span></p>
   {calls.map(c=>{const late=now-Date.parse(c.at)>5*60000;return <div key={c.s.id+c.kind} className="eq-call" data-kind={c.kind} data-late={late||undefined}>
    <strong className="eq-call-n"><small>MESA</small>{String(c.s.table_no).padStart(2,"0")}</strong>
    <div className="eq-call-text"><b>{c.kind==="bill"?"Pedir a conta":(c.s.waiter_reason&&REASON[c.s.waiter_reason])||"Chamou o garçom"}</b><span>{ago(c.at,now)}{c.kind==="bill"?" · "+brl(c.s.total)+(c.s.bill_method&&METHOD[c.s.bill_method]?" · "+METHOD[c.s.bill_method]:""):""}</span></div>
    {c.kind==="call"?<button type="button" className="eq-primary" disabled={busy} onClick={()=>void act("attended",c.s.table_no,c.s)}>Resolvido</button>
     :<a className="eq-secondary" href={"#mesa-"+c.s.table_no}>Ver mesa</a>}
   </div>;})}
  </div>:null;})()}
  <div className="eq-table-grid">{tables.map(n=>{
   const s=data?.sessions.find(x=>x.table_no===n),cover=closing?.id===s?.id&&!!closing&&!!s;
   const kind=!s?"closed":s.bill_at?"bill":s.waiter_at?"call":"open";
   return <article key={n} id={"mesa-"+n} className="eq-table-card" data-kind={kind}>
    <h3>Mesa {n}</h3>
    <p className="eq-table-state" data-kind={kind}>{!s?"Fechada":s.bill_at?"Conta solicitada "+ago(s.bill_at,now):s.waiter_at?"Garçom chamado "+ago(s.waiter_at,now):"Comanda aberta"}</p>
    {s&&<><div className="eq-table-pin"><span>Código do atendimento</span><strong>{s.pin}</strong></div><p className="eq-table-total"><span>{s.count} {s.count===1?"pedido":"pedidos"}</span><b>{brl(s.total)}</b></p>{s.bill_at&&s.waiter_at&&<p className="eq-table-state" data-kind="call">Garçom também solicitado</p>}</>}
    {!s&&canOpen&&<button type="button" className="eq-primary" disabled={busy} onClick={()=>void act("open",n)}>Abrir comanda</button>}
    {s?.waiter_at&&<button type="button" className="eq-secondary" disabled={busy} onClick={()=>void act("attended",n,s)}>Dar baixa no chamado</button>}
    {s?.bill_at&&canOpen&&<button type="button" className="eq-secondary" disabled={busy} onClick={()=>void act("reopen",n,s)}>Liberar novos pedidos</button>}
    {s&&canClose&&!cover&&<button type="button" className="eq-secondary" disabled={busy} onClick={()=>setClosing(s)}>{s.count?"Registrar pagamento e fechar":"Encerrar comanda vazia"}</button>}
    {cover&&s&&closing&&<div className="eq-close-form">
      <b>{s.count?("Confirme somente após receber "+brl(closing.total)+"."):"Encerrar sem cobrar?"}</b>
      {s.count>0&&<label>Forma recebida<select value={method} onChange={e=>setMethod(e.target.value)}><option value="dinheiro">Dinheiro</option><option value="cartao_entrega">Cartão no caixa</option><option value="pix_chave">Pix no caixa</option></select></label>}
      <button type="button" className="eq-primary" disabled={busy} onClick={()=>void act("close",n,closing)}>Confirmar e fechar</button><button type="button" className="eq-secondary" disabled={busy} onClick={()=>setClosing(null)}>Voltar</button>
    </div>}
   </article>;
  })}</div>
 </section>;
}
