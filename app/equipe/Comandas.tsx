"use client";
import {useCallback,useEffect,useState} from "react";
import type {StaffRole} from "@/lib/app/staffRules";
type Session={id:string;table_no:number;pin:string;total:number;count:number;waiter_at:string|null;bill_at:string|null};
type Data={tables:number[];sessions:Session[]};
const brl=(c:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(c/100);
export default function Comandas({shop,role,selected}:{shop:number;role:StaffRole;selected:number}){
 const [data,setData]=useState<Data>(),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const [closing,setClosing]=useState<Session|null>(null),[method,setMethod]=useState("dinheiro");
 const url="/api/equipe/mesas?loja="+shop;
 const refresh=useCallback(async()=>{
  try{const r=await fetch(url,{cache:"no-store"}),v=await r.json();if(!r.ok)throw Error(v.error||"Não foi possível carregar comandas.");
   setData(v);
  }catch(e){setError(e instanceof Error?e.message:"Não foi possível atualizar comandas.");}
 },[url]);
 useEffect(()=>{void refresh();const i=setInterval(()=>{if(!document.hidden)void refresh();},5000);return()=>clearInterval(i);},[refresh]);
 async function act(action:string,mesa:number,s?:Session){
  if(busy)return;setBusy(true);setError("");
  try{const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,mesa,id:s?.id,total:s?.total,method})}),v=await r.json();
   if(!r.ok)throw Error(v.error||"Não foi possível atualizar a comanda.");setClosing(null);
  }catch(e){setError(e instanceof Error?e.message:"Falha ao salvar.");setClosing(null);}
  finally{await refresh();setBusy(false);}
 }
 const canClose=role==="gerente"||role==="caixa",canOpen=role!=="caixa",tables=(data?.tables||[]).filter(n=>!selected||selected===n);
 return <section id="comandas" className="mvchecks"><header><div><small>ATENDIMENTO NO SALÃO</small><h2>Comandas por mesa</h2></div><a href="#pedidos-equipe">Ver pedidos ↓</a></header>
  {error&&<p role="alert">{error} <button onClick={()=>{setError("");void refresh();}}>Tentar novamente</button></p>}
  {!data&&!error&&<p>Carregando comandas…</p>}
  {data&&!tables.length&&<p>Nenhuma mesa neste filtro. Ative e cadastre suas mesas no painel da loja.</p>}
  <div className="mvgrid">{tables.map(n=>{
   const s=data?.sessions.find(x=>x.table_no===n),cover=closing?.id===s?.id&&!!closing&&!!s;
   return <article key={n} className="mvcard">
    <h3>Mesa {n}</h3>
    <p className={s?.bill_at?"bill":s?.waiter_at?"call":"status"}>{!s?"Fechada":s.bill_at?"Conta solicitada":s.waiter_at?"Garçom chamado":"Comanda aberta"}</p>
    {s&&<><div className="mvpin"><small>Código do atendimento</small><strong>{s.pin}</strong></div><p>{s.count} {s.count===1?"pedido":"pedidos"} · <b>{brl(s.total)}</b></p>{s.bill_at&&s.waiter_at&&<p className="call">Garçom também solicitado</p>}</>}
    {!s&&canOpen&&<button disabled={busy} onClick={()=>void act("open",n)}>Abrir comanda</button>}
    {s?.waiter_at&&<button disabled={busy} onClick={()=>void act("attended",n,s)}>Dar baixa no chamado</button>}
    {s?.bill_at&&canOpen&&<button disabled={busy} onClick={()=>void act("reopen",n,s)}>Liberar novos pedidos</button>}
    {s&&canClose&&!cover&&<button disabled={busy} onClick={()=>setClosing(s)}>{s.count?"Registrar pagamento e fechar":"Encerrar comanda vazia"}</button>}
    {cover&&s&&closing&&<div className="mvconfirm">
      <b>{s.count?("Confirme somente após receber "+brl(closing.total)+"."):"Encerrar sem cobrar?"}</b>
      {s.count>0&&<label>Forma recebida<select value={method} onChange={e=>setMethod(e.target.value)}><option value="dinheiro">Dinheiro</option><option value="cartao_entrega">Cartão no caixa</option><option value="pix_chave">Pix no caixa</option></select></label>}
      <button disabled={busy} onClick={()=>void act("close",n,closing)}>Confirmar e fechar</button><button disabled={busy} onClick={()=>setClosing(null)}>Voltar</button>
    </div>}
   </article>;
  })}</div>
  <style jsx>{`.mvchecks{max-width:1480px;margin:0 auto 24px;padding:18px;background:#e9edf8;border-radius:18px}.mvchecks header{padding:0 0 12px;margin:0 0 12px}.mvchecks header small,.mvpin small{color:#505b7a;font-size:11px;font-weight:800;letter-spacing:.1em}.mvchecks header h2,.mvcard h3,.mvcard p{margin:4px 0}.mvchecks a{color:#2041df}.mvgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));gap:12px}.mvcard{background:#fff;border:1px solid #dce1ef;border-radius:14px;display:grid;align-content:start;gap:6px;padding:12px}.mvpin{display:grid;border:1px dashed #d4daed;border-radius:10px;padding:7px 10px}.mvpin strong{letter-spacing:.19em;color:#2039a9;font-size:20px}.mvcard .status{color:#526079}.bill,.call{font-weight:800;color:#9f3815}.mvcard button,.mvchecks [role=alert] button,.mvcard select{min-height:40px;border:1px solid #ccd4ed;border-radius:9px;background:#f5f6ff;color:#1b37a2;padding:7px;font-weight:700}.mvcard button:disabled{opacity:.5}.mvconfirm{display:grid;gap:7px;border-top:1px solid #dce1ef;padding-top:9px}.mvconfirm label{display:grid;gap:3px}`}</style>
 </section>;
}
