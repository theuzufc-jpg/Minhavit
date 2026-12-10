"use client";
import {useCallback,useEffect,useState} from "react";
import type {StaffRole} from "@/lib/app/staffRules";
type Session={id:string;table_no:number;pin:string;total:number;count:number;waiter_at:string|null;bill_at:string|null};
type Data={tables:number[];sessions:Session[]};
const brl=(c:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(c/100);
export default function Comandas({shop,role,selected,owner}:{shop:number;role:StaffRole;selected:number;owner:boolean}){
 const [data,setData]=useState<Data>(),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const [closing,setClosing]=useState<Session|null>(null),[method,setMethod]=useState("dinheiro");
 const url="/api/equipe/mesas?loja="+shop;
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
  <div className="eq-table-grid">{tables.map(n=>{
   const s=data?.sessions.find(x=>x.table_no===n),cover=closing?.id===s?.id&&!!closing&&!!s;
   const kind=!s?"closed":s.bill_at?"bill":s.waiter_at?"call":"open";
   return <article key={n} className="eq-table-card">
    <h3>Mesa {n}</h3>
    <p className="eq-table-state" data-kind={kind}>{!s?"Fechada":s.bill_at?"Conta solicitada":s.waiter_at?"Garçom chamado":"Comanda aberta"}</p>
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
