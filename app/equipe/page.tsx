"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Comandas from "./Comandas";
import {hasNewTeamAlert,playTeamChime,readyTableNumbers,teamAlertIds} from "@/lib/app/teamAlerts";
import AccessChoice from "@/components/AccessChoice";
import {canAdvance,staffRoleName,type StaffRole} from "@/lib/app/staffRules";
type O={dbId:number;num:number|string;cliente?:{n?:string};entrega?:{tipo?:string;mesa?:string|number};itens?:{n:string;qtd:number;ops?:string[];obs?:string}[];criado:number;etapa:number;cozinhaPronto?:boolean;cancelado?:boolean;pag?:{status?:string};total?:number;agendado?:string;observacao?:string};
type D={memberships:{id:number;name:string;role:StaffRole}[];active:number;role:StaffRole;owner:boolean;tables:number[];orders:O[]};
const money=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n/100);
export default function Equipe(){
 const [data,setData]=useState<D|null>(null),[loja,setLoja]=useState<number|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState<number|null>(null),[mesa,setMesa]=useState(0),[authStatus,setAuthStatus]=useState(0);
 const seenResponse=useRef(0),shopParam=useRef<number|null>(null);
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
 const refresh=useCallback(async()=>{
  const ticket=++seenResponse.current, shop=loja||shopParam.current;
  try{const r=await fetch("/api/equipe"+(shop?"?loja="+shop:""),{cache:"no-store"}),d=await r.json();if(ticket!==seenResponse.current)return;if(!r.ok){setAuthStatus(r.status);if(r.status===401||r.status===403)setData(null);throw Error(d.error||"Falha ao carregar pedidos.");}
   const ids=teamAlertIds(d.orders,d.role,d.tables);
   if(soundOn.current&&audio.current&&hasNewTeamAlert(old.current,ids)){
    try{
     if(!playTeamChime(audio.current,d.role==="garcom"?"ready":"new")){
      soundOn.current=false;setSound(false);setSoundError("Som pausado pelo navegador. Toque em Ativar som para voltar.");
     }
    }catch{soundOn.current=false;setSound(false);setSoundError("Não deu para tocar o alerta. Toque em Ativar som.");}
   }
   old.current=ids;setData(d);setError("");setAuthStatus(0);setMesa(m=>d.tables.includes(m)?m:0);
  }catch(e){if(ticket===seenResponse.current)setError(e instanceof Error?e.message:"Erro ao atualizar.");}
 },[loja]);
 useEffect(()=>{
  void refresh();
  const whenVisible=()=>{if(!document.hidden)void refresh();};
  const timer=setInterval(whenVisible,5000);
  document.addEventListener("visibilitychange",whenVisible);
  return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",whenVisible);};
 },[refresh]);
 async function advance(o:O){setBusy(o.dbId);try{const r=await fetch("/api/equipe?loja="+data?.active,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:o.dbId,etapa:o.etapa+1})}),v=await r.json();if(!r.ok)throw Error(v.error||"Não foi possível avançar.");await refresh();}catch(e){setError(e instanceof Error?e.message:"Falha ao atualizar.");await refresh();}finally{setBusy(null);}}
 async function signOut(){
  const r=await fetch("/api/auth/logout",{method:"POST"});
  if(r.ok)window.location.assign("/entrar?next=/equipe");
 }
 if(authStatus===403&&!data&&!loja&&!shopParam.current) return <AccessChoice employee/>;
 const role=data?.role,readyTables=role==="garcom"&&data?readyTableNumbers(data.orders,data.tables):[];
 function seeReady(){
  setMesa(0);
  readyLane.current?.scrollIntoView({block:"start",inline:"start"});
  readyLane.current?.focus({preventScroll:true});
 }
 const selected=(data?.orders||[]).filter(o=>role!=="garcom"||!mesa||Number(o.entrega?.mesa)===mesa),cols=[{n:1,title:"Novos",color:"#ffba66"},{n:2,title:"Em preparo",color:"#aeb9ff"},{n:3,title:"Prontos",color:"#80deb0"}];
 return <main className="eq"><header><a href={data?.owner?"/painel":"/equipe"} className="brand">◈ Mypeddi <small>Equipe</small></a><div className="tools">{data&&<select aria-label="Selecionar loja" value={data.active} onChange={e=>{const id=Number(e.target.value);old.current=null;seenResponse.current++;setMesa(0);setData(null);setLoja(id);window.history.replaceState(null,"","/equipe?loja="+id);}}>{data.memberships.map(m=><option key={m.id} value={m.id}>{m.name} · {staffRoleName[m.role]}</option>)}</select>}<button onClick={()=>void refresh()}>Atualizar</button>{data&&<button type="button" onClick={()=>void toggleSound()} aria-pressed={sound} disabled={soundStarting}>{soundStarting?"Liberando…":sound?"Som ligado":"Ativar som"}</button>}{data&&<button onClick={()=>void signOut()}>Sair</button>}</div></header>
  <section className="intro"><p>PAINEL AO VIVO · {role?staffRoleName[role].toUpperCase():"EQUIPE"}</p><h1>{role==="cozinha"?"Cozinha":role==="garcom"?"Mesas e comandas":role==="caixa"?"Caixa · pedidos":role==="gerente"?"Gerência · pedidos":"Pedidos da loja"}</h1><span>{role==="caixa"?"Acompanhe valores e pagamentos. O caixa não altera o preparo.":"Atualiza a cada 5 segundos enquanto a tela estiver aberta."}</span></section>
  {data&&soundError&&<p className="sound-note" role="status">{soundError}</p>}
  {role==="garcom"&&<div className="ready-wrap" aria-live="polite" aria-atomic="true">{readyTables.length>0&&<div className="ready"><div><strong>Pronto para servir</strong><span>{readyTables.map(n=>"Mesa "+n).join(" · ")}</span></div><button type="button" onClick={seeReady}>Ver pedidos prontos</button></div>}</div>}
  {error&&<p role="alert" className="error">{error} {authStatus===401&&<a href="/entrar?next=/equipe">Entrar com minha conta</a>} {authStatus===403&&<><a href="/acesso?funcionario=1">Tenho um código</a> · <a href="/equipe">Ver minhas equipes</a></>}</p>}{!data&&!error&&<p>Carregando pedidos…</p>}
  {data&&<section className="eq-access">{role==="garcom"&&(data.tables.length?<label>Ver pedidos de <select value={mesa} onChange={e=>setMesa(Number(e.target.value))}><option value={0}>Todas as minhas mesas</option>{data.tables.map(n=><option value={n} key={n}>Mesa {n}</option>)}</select></label>:<p>Você ainda não tem mesas liberadas. Peça ao lojista para atribuir suas mesas em Operação.</p>)}<a href="/acesso?funcionario=1">Entrar em outra equipe</a></section>}
  {data&&role&&role!=="cozinha"&&<Comandas key={data.active} shop={data.active} role={role} selected={role==="garcom"?mesa:0}/>}
  <div className="board" id="pedidos-equipe">{data&&cols.map(c=>{const list=selected.filter(o=>!o.cancelado&&(o.cozinhaPronto&&o.etapa===2?3:o.etapa)===c.n);return <section className="lane" style={{borderColor:c.color}} key={c.n} ref={c.n===3?readyLane:undefined} tabIndex={c.n===3?-1:undefined} aria-label={c.title}><h2>{c.title} <b>{list.length}</b></h2>{!list.length&&<p className="empty">Nenhum pedido aqui.</p>}{list.map(o=><article className="ticket" key={o.dbId}><div className="top"><strong>#{o.num}</strong><span>{new Date(o.criado).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</span></div><h3>{o.entrega?.mesa?`Mesa ${o.entrega.mesa}`:o.entrega?.tipo==="local"?"Entrega":"Retirada"}</h3><p>{o.cliente?.n||"Cliente"}{o.agendado?` · ${o.agendado}`:""}</p><div className="items">{o.itens?.map((it,i)=><div key={i}><b>{it.qtd}× {it.n}</b>{it.ops?.length?<small>{it.ops.join(" · ")}</small>:null}{it.obs?<small>Obs.: {it.obs}</small>:null}</div>)}{o.observacao&&<p><b>Obs. do pedido:</b> {o.observacao}</p>}</div><footer>{role!=="cozinha"&&<span>{money(o.total||0)} · {o.pag?.status==="pago"?"Pago":"A receber"}</span>}{!o.cozinhaPronto&&canAdvance(role||"",o.etapa+1,!!o.entrega?.mesa)&&<button disabled={busy===o.dbId} onClick={()=>void advance(o)}>{busy===o.dbId?"Salvando…":c.n===1?"Aceitar e preparar":c.n===2?"Marcar pronto":"Servido"}</button>}</footer></article>)}</section>;})}</div>
  <style jsx>{`.eq{min-height:100vh;background:#f5f6fa;color:#17203b;font-family:system-ui,sans-serif;padding:0 20px 45px}.eq header{display:flex;justify-content:space-between;align-items:center;gap:15px;max-width:1480px;margin:auto;padding:24px 0;border-bottom:1px solid #e1e4ef}.brand{font-size:24px;font-weight:900;text-decoration:none;color:#2041df}.brand small{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:#70778a}.tools{display:flex;gap:8px;flex-wrap:wrap}.eq-access{max-width:1480px;margin:0 auto 18px;display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:space-between}.eq-access label{display:flex;gap:10px;align-items:center;font-weight:800}.eq-access select,.tools select,.tools button{border:1px solid #dce0ec;border-radius:12px;padding:10px;background:white}.intro{max-width:1480px;margin:30px auto}.intro p{color:#2041df;letter-spacing:.16em;font-size:12px;font-weight:800}.intro h1{font-size:clamp(28px,5vw,52px);margin:5px 0}.sound-note,.ready-wrap{max-width:1480px;margin:0 auto}.sound-note{margin-bottom:16px;color:#61390e}.ready{margin-bottom:18px;border:1px solid #a1d7ba;background:#e7f5ed;color:#164b35;border-radius:14px;padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}.ready span{display:block;margin-top:2px}.ready button{border:1px solid #96ccb0;background:white;color:#174431;border-radius:10px;padding:10px;min-height:42px;font-weight:750}.intro span,.empty{color:#73798c}.error{max-width:1480px;margin:auto;padding:14px;border-radius:12px;background:#ffebea;color:#982124}.board{max-width:1480px;margin:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.lane{border-top:5px solid;background:#eaedf5;border-radius:18px;padding:14px;min-height:65vh}.lane h2{display:flex;justify-content:space-between;font-size:18px}.lane h2 b{background:white;border-radius:30px;padding:2px 11px}.ticket{background:white;border:1px solid #e1e5ed;border-radius:18px;padding:18px;margin-bottom:12px;box-shadow:0 8px 28px #1526510d}.top{display:flex;justify-content:space-between}.top strong{font-size:26px}.top span,.ticket p,.ticket footer span{color:#717887;font-size:14px}.ticket h3{font-size:18px;margin:10px 0 2px}.ticket p{margin:0 0 15px}.items{border-top:1px solid #e4e7ef;border-bottom:1px solid #e4e7ef;padding:7px 0}.items div{padding:8px 0}.items small{display:block;color:#73798c;margin-top:3px}.ticket footer{display:grid;gap:12px;padding-top:12px}.ticket footer button{background:#2041df;color:white;border:0;border-radius:12px;padding:14px;font-weight:800;font-size:15px}.ticket footer button:disabled{opacity:.5}@media(max-width:850px){.board{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.lane{min-width:min(82vw,390px);scroll-snap-align:start;min-height:70vh}.eq header{align-items:flex-start;flex-direction:column}.tools{width:100%}.tools select{flex:1}}`}</style></main>;
}
