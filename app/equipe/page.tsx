"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Image from "next/image";
import Comandas from "./Comandas";
import "./equipe.css";
import {hasNewTeamAlert,playTeamChime,readyTableNumbers,teamAlertIds} from "@/lib/app/teamAlerts";
import AccessChoice from "@/components/AccessChoice";
import {canAdvance,staffRoleName,type StaffRole} from "@/lib/app/staffRules";
type O={dbId:number;num:number|string;cliente?:{n?:string};entrega?:{tipo?:string;mesa?:string|number};itens?:{n:string;qtd:number;ops?:string[];obs?:string}[];criado:number;etapa:number;cozinhaPronto?:boolean;cancelado?:boolean;pag?:{status?:string};total?:number;agendado?:string;observacao?:string};
type D={memberships:{id:number;name:string;role:StaffRole}[];active:number;role:StaffRole;owner:boolean;tables:number[];orders:O[]};
const money=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n/100);
type Stage=0|1|2|3;
type IconName="receipt"|"tables"|"sound"|"mute"|"refresh"|"more"|"check"|"chevron"|"bag"|"spark";
const shapes:Record<IconName,string>={
 receipt:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6",
 tables:"M3 9h18M5 9v10m14-10v10M5 5h14l2 4H3z",
 sound:"M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10",
 mute:"M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5",
 refresh:"M20 7v5h-5M4 17v-5h5m11 0a8 8 0 0 0-13-5m-3 5a8 8 0 0 0 13 5",
 more:"M5 12h.01M12 12h.01M19 12h.01",
 check:"m5 12 4 4 10-10",chevron:"m9 18 6-6-6-6",
 bag:"M5 9h14l1 12H4L5 9zm4 0V6a3 3 0 0 1 6 0v3",
 spark:"M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"
};
function Icon({n}:{n:IconName}){return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={n==="more"?3:1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={shapes[n]}/></svg>;}
const cols=[
 {n:1 as const,title:"Novos",hint:"Pedidos recebidos",empty:"Nenhum pedido novo."},
 {n:2 as const,title:"Em preparo",hint:"Pedidos na cozinha",empty:"Nenhum pedido em preparo."},
 {n:3 as const,title:"Prontos",hint:"Pedidos para servir ou retirar",empty:"Nenhum pedido pronto."}
];
const time=new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit"});
function orderTime(value:number){const d=new Date(value);return Number.isFinite(d.getTime())?time.format(d):"—";}
const roleName={cozinha:"Cozinha",garcom:"Atendimento",caixa:"Caixa",gerente:"Operação da loja"};
const orderStage=(o:O)=>o.cozinhaPronto&&o.etapa===2?3:o.etapa;
export default function Equipe(){
 const [data,setData]=useState<D|null>(null),[loja,setLoja]=useState<number|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState<number|null>(null),[mesa,setMesa]=useState(0),[authStatus,setAuthStatus]=useState(0);
 const [view,setView]=useState<"orders"|"tables">("orders"),[stage,setStage]=useState<Stage>(0),[orderError,setOrderError]=useState(""),[updating,setUpdating]=useState(false);
 const pendingRefresh=useRef<AbortController|null>(null),shopParam=useRef<number|null>(null),moveToReady=useRef(false);
 const menu=useRef<HTMLDetailsElement>(null);

 useEffect(()=>{const n=Number(new URLSearchParams(window.location.search).get("loja"));if(Number.isSafeInteger(n)&&n>0)shopParam.current=n;},[]);
 const old=useRef<Set<number>|null>(null),audio=useRef<AudioContext|null>(null),soundOn=useRef(false),readyLane=useRef<HTMLElement>(null);
 const [sound,setSound]=useState(false),[soundError,setSoundError]=useState(""),[soundStarting,setSoundStarting]=useState(false);
 useEffect(()=>()=>{if(audio.current){void audio.current.close().catch(()=>{});audio.current=null;}soundOn.current=false;},[]);
 async function toggleSound(){
  if(soundStarting)return;
  setSoundError("");
  if(soundOn.current){soundOn.current=false;setSound(false);return;}
  setSoundStarting(true);
  try{
   const Channel=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
   if(!Channel)throw Error();
   if(!audio.current||audio.current.state==="closed")audio.current=new Channel();
   await audio.current.resume();
   if(!playTeamChime(audio.current,data?.role==="garcom"?"ready":"new"))throw Error();
   soundOn.current=true;setSound(true);
  }catch{setSoundError("O som não foi liberado. Confira o volume e tente de novo.");}
  finally{setSoundStarting(false);}
 }
 const refresh=useCallback(async(force=false)=>{
  // Uma consulta lenta não deve ser invalidada a cada novo tick.
  if(pendingRefresh.current&&!force)return;
  pendingRefresh.current?.abort();
  const request=new AbortController(),shop=loja||shopParam.current;
  pendingRefresh.current=request;
  const timeout=setTimeout(()=>request.abort(),15000);
  setUpdating(true);
  try{const r=await fetch("/api/equipe"+(shop?"?loja="+encodeURIComponent(shop):""),{cache:"no-store",signal:request.signal}),d=await r.json();if(request!==pendingRefresh.current||request.signal.aborted)return;if(!r.ok){setAuthStatus(r.status);if(r.status===401||r.status===403)setData(null);throw Error(d.error||"Falha ao carregar pedidos.");}
   const ids=teamAlertIds(d.orders,d.role,d.tables);
   if(soundOn.current&&audio.current&&hasNewTeamAlert(old.current,ids)){
    try{
     if(!playTeamChime(audio.current,d.role==="garcom"?"ready":"new")){
      soundOn.current=false;setSound(false);setSoundError("Som pausado pelo navegador. Toque em Ativar som para voltar.");
     }
    }catch{soundOn.current=false;setSound(false);setSoundError("Não deu para tocar o alerta. Toque em Ativar som.");}
   }
   old.current=ids;setData(d);setError("");setAuthStatus(0);setMesa(m=>d.tables.includes(m)?m:0);
  }catch(e){if(request===pendingRefresh.current)setError(request.signal.aborted?"A atualização demorou. Tentaremos de novo automaticamente.":e instanceof Error?e.message:"Erro ao atualizar.");}
  finally{clearTimeout(timeout);if(request===pendingRefresh.current){pendingRefresh.current=null;setUpdating(false);}}
 },[loja]);
 useEffect(()=>{
  void refresh();
  const whenVisible=()=>{if(!document.hidden)void refresh();};
  const timer=setInterval(whenVisible,5000);
  function signal(e:MessageEvent){if(e.origin===location.origin&&e.data?.type==="mv-sinal"&&["pedido","SUBSCRIBED"].includes(e.data.state))whenVisible()}
  window.addEventListener("message",signal);
  document.addEventListener("visibilitychange",whenVisible);
  window.addEventListener("online",whenVisible);
  window.addEventListener("pageshow",whenVisible);
  return()=>{
   window.removeEventListener("message",signal);clearInterval(timer);document.removeEventListener("visibilitychange",whenVisible);
   window.removeEventListener("online",whenVisible);window.removeEventListener("pageshow",whenVisible);
   pendingRefresh.current?.abort();pendingRefresh.current=null;
  };
 },[refresh]);
 async function advance(o:O){
  if(busy!==null||!data)return;
  setBusy(o.dbId);setOrderError("");
  try{
   const r=await fetch("/api/equipe?loja="+data.active,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:o.dbId,etapa:o.etapa+1})}),v=await r.json();
   if(!r.ok)throw Error(v.error||"Não foi possível avançar.");
  }catch(e){setOrderError(e instanceof Error?e.message:"Falha ao atualizar.");}
  finally{await refresh(true);setBusy(null);}
 }
 async function signOut(){
  if(menu.current)menu.current.open=false;
  try{
   const r=await fetch("/api/auth/logout",{method:"POST"});
   if(!r.ok)throw Error();
   window.location.assign("/entrar?next=/equipe");
  }catch{setOrderError("Não foi possível sair agora. Tente novamente.");}
 }
 useEffect(()=>{
  if(view==="orders"&&stage===3&&moveToReady.current&&readyLane.current){
   moveToReady.current=false;
   readyLane.current.scrollIntoView({block:"start"});
   readyLane.current.focus({preventScroll:true});
  }
 },[view,stage]);
 if(authStatus===403&&!data&&!loja&&!shopParam.current) return <AccessChoice employee/>;
 const role=data?.role,readyTables=role==="garcom"&&data?readyTableNumbers(data.orders,data.tables):[];
 function seeReady(){
  setMesa(0);
  if(view==="orders"&&stage===3&&readyLane.current){
   readyLane.current.scrollIntoView({block:"start"});
   readyLane.current.focus({preventScroll:true});
   return;
  }
  moveToReady.current=true;
  setView("orders");setStage(3);
 }
 function selectShop(id:number){
  old.current=null;pendingRefresh.current?.abort();pendingRefresh.current=null;setMesa(0);setStage(0);setView("orders");setOrderError("");setData(null);setLoja(id);
  window.history.replaceState(null,"","/equipe?loja="+id);
 }
 const selected=(data?.orders||[]).filter(o=>!o.cancelado&&(role!=="garcom"||!mesa||Number(o.entrega?.mesa)===mesa));
 const groups=cols.map(c=>({...c,list:selected.filter(o=>orderStage(o)===c.n)}));
 const allCount=groups.reduce((n,c)=>n+c.list.length,0);
 const showTables=!!(role&&role!=="cozinha");
 return <main className="eq">
  <header className="eq-header">
   <div className="eq-head-inner">
    <a className="eq-brand" href={data?.owner?"/painel":"/equipe"}><span className="eq-brand-mark"><Image src="/logo.svg" width={22} height={17} alt="" /></span><span><strong>Mypeddi</strong><small>Equipe</small></span></a>
    {data&&<div className="eq-utilities">
     <button className="eq-icon-btn" type="button" aria-label="Atualizar" title="Atualizar pedidos" onClick={()=>void refresh()} disabled={updating}><Icon n="refresh"/></button>
     <details className="eq-more" ref={menu} onKeyDown={e=>{if(e.key==="Escape"){e.currentTarget.open=false;e.currentTarget.querySelector("summary")?.focus();}}}>
      <summary className="eq-icon-btn" aria-label="Mais opções" title="Mais opções"><Icon n="more"/></summary>
      <div className="eq-menu-panel">
       {data.owner&&<a href="/painel">Voltar ao painel da loja</a>}
       <a href="/acesso?funcionario=1">Entrar em outra equipe</a>
       <button type="button" onClick={()=>void signOut()}>Sair</button>
      </div>
     </details>
    </div>}
   </div>
  </header>

  <div className="eq-content">
   <section className="eq-intro" aria-label="Visão da equipe">
    <div className="eq-intro-main">
     <span className="eq-eyebrow"><span aria-hidden="true"/> Central de atendimento</span>
     <h1>{role?roleName[role]:"Painel da equipe"}</h1>
     <p>{role==="caixa"?"Confira comandas, valores e pagamentos.":role==="garcom"?"Acompanhe suas mesas e os pedidos prontos.":role==="cozinha"?"Organize o preparo sem perder pedidos de vista.":"Acompanhe os pedidos e as mesas da sua loja."}</p>
    </div>
    {data&&<div className="eq-context">
     <label className="eq-store"><span>Loja e função</span><select aria-label="Selecionar loja" value={data.active} onChange={e=>selectShop(Number(e.target.value))}>{data.memberships.map(m=><option key={m.id} value={m.id}>{m.name} · {staffRoleName[m.role]}</option>)}</select></label>
     <div className="eq-context-row">
      <span className="eq-live" data-sync={error?"off":"on"} title="Atualiza a cada 5 segundos com a tela aberta"><i aria-hidden="true"/>{error?"Conexão instável":"Ao vivo"}</span>
      <button className="eq-sound" type="button" onClick={()=>void toggleSound()} aria-pressed={sound} disabled={soundStarting}><Icon n={sound?"sound":"mute"}/>{soundStarting?"Liberando…":sound?"Som ligado":"Ativar som"}</button>
     </div>
    </div>}
   </section>
   {data&&soundError&&<p className="eq-alert eq-alert--warm" role="status">{soundError}</p>}
   {(error||orderError)&&<p role="alert" className="eq-alert eq-alert--error">{error||orderError} {authStatus===401&&<a href="/entrar?next=/equipe">Entrar com minha conta</a>} {authStatus===403&&<><a href="/acesso?funcionario=1">Tenho um código</a> · <a href="/equipe">Ver minhas equipes</a></>}</p>}
   {!data&&!error&&<p className="eq-loading" role="status">Carregando pedidos…</p>}
   {role==="garcom"&&<div aria-live="polite" aria-atomic="true">{readyTables.length>0&&<div className="eq-ready"><span className="eq-ready-mark"><Icon n="check"/></span><div><strong>Pronto para servir</strong><p>{readyTables.map(n=>"Mesa "+n).join(" · ")}</p></div><button type="button" className="eq-secondary" onClick={seeReady}>Ver pedidos prontos <Icon n="chevron"/></button></div>}</div>}

   {data&&<iframe hidden title="Avisos de pedidos" src={"/sinais?loja="+data.active}/>}
   {data&&<div className="eq-workspace">
    <div className="eq-nav">
     <nav aria-label="Área de operação" className="eq-mode">
      <button type="button" aria-pressed={view==="orders"} onClick={()=>setView("orders")}><Icon n="receipt"/> Pedidos</button>
      {showTables&&<button type="button" aria-pressed={view==="tables"} onClick={()=>setView("tables")}><Icon n="tables"/> Comandas</button>}
     </nav>
     {role==="garcom"&&data.tables.length>0&&<label className="eq-filter"><span>Ver pedidos de</span><select aria-label="Ver pedidos de" value={mesa} onChange={e=>setMesa(Number(e.target.value))}><option value={0}>Todas as minhas mesas</option>{data.tables.map(n=><option value={n} key={n}>Mesa {n}</option>)}</select></label>}
    </div>
    {role==="garcom"&&!data.tables.length&&<p className="eq-alert eq-alert--warm">Nenhuma mesa atribuída. Peça ao lojista para liberar suas mesas em Operação.</p>}

    <div hidden={view!=="orders"} id="pedidos-equipe">
     <div className="eq-board-head"><div><h2>Fila de pedidos</h2><p>{allCount===1?"1 pedido em andamento":allCount+" pedidos em andamento"}</p></div></div>
     <div className="eq-filters" role="group" aria-label="Filtrar por etapa">
      <button type="button" aria-pressed={stage===0} onClick={()=>setStage(0)}>Todos <b>{allCount}</b></button>
      {groups.map(c=><button type="button" key={c.n} aria-pressed={stage===c.n} onClick={()=>setStage(c.n)}>{c.title} <b>{c.list.length}</b></button>)}
     </div>
     {allCount===0&&stage===0?<div className="eq-empty"><span><Icon n="receipt"/></span><div><strong>Tudo em dia por aqui</strong><p>Novos pedidos aparecem nesta tela automaticamente.</p></div></div>:
      <div className="eq-board" data-filtered={stage!==0?"yes":"no"}>{groups.filter(c=>stage===0||c.n===stage).map(c=>
       <section className="eq-lane" data-stage={c.n} data-empty={c.list.length===0?"yes":"no"} key={c.n} ref={c.n===3?readyLane:undefined} tabIndex={c.n===3?-1:undefined} aria-label={c.title}>
        <div className="eq-lane-head"><div><h3><i aria-hidden="true"/>{c.title}</h3><p>{c.hint}</p></div><b aria-label={c.list.length+" pedidos"}>{c.list.length}</b></div>
        {c.list.length===0&&<p className="eq-lane-empty">{c.empty}</p>}
        <div className="eq-tickets">{c.list.map(o=>{
         const table=o.entrega?.mesa,kind=table?"Mesa "+table:o.entrega?.tipo==="brasil"?"Envio":o.entrega?.tipo==="local"?"Entrega":"Retirada";
         const allowed=!o.cozinhaPronto&&canAdvance(role||"",o.etapa+1,!!table);
         return <article className="eq-ticket" key={o.dbId}>
          <div className="eq-ticket-top"><span className="eq-ticket-number">#{o.num}</span><time>{orderTime(o.criado)}</time></div>
          <h4><Icon n={table?"tables":"bag"}/>{kind}</h4>
          <p className="eq-customer">{o.cliente?.n||"Cliente"}{o.agendado?" · "+o.agendado:""}</p>
          <ul className="eq-items">{o.itens?.map((it,i)=><li key={i}><b className="eq-qty">{it.qtd}×</b><div><strong>{it.n}</strong>{it.ops?.length?<small>{it.ops.join(" · ")}</small>:null}{it.obs?<small>Obs.: {it.obs}</small>:null}</div></li>)}</ul>
          {o.observacao&&<p className="eq-order-note"><b>Obs. do pedido:</b> {o.observacao}</p>}
          {(role!=="cozinha"||allowed||o.cozinhaPronto)&&<footer>
           {role!=="cozinha"&&<div className="eq-payment"><b>{money(o.total||0)}</b><span data-paid={o.pag?.status==="pago"?"yes":"no"}>{o.pag?.status==="pago"?"Pago":"A receber"}</span></div>}
           {o.cozinhaPronto&&<p className="eq-dispatch">Aguardando saída</p>}
           {allowed&&<button type="button" className="eq-primary" disabled={busy!==null} onClick={()=>void advance(o)}>{busy===o.dbId?"Salvando…":c.n===1?"Aceitar e preparar":c.n===2?"Marcar pronto":"Servido"}<Icon n={c.n===3?"check":"chevron"}/></button>}
          </footer>}
         </article>;
        })}</div>
       </section>
      )}</div>}
    </div>
    {showTables&&role&&<div hidden={view!=="tables"}><Comandas key={data.active} shop={data.active} role={role} selected={role==="garcom"?mesa:0} owner={data.owner}/></div>}
   </div>}
  </div>
 </main>;
}
