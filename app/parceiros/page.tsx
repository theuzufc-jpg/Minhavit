"use client";
import {useEffect,useState} from "react";
import {formatBRL} from "@/lib/format";
import "./style.css";
type Programa={codigo:string;estado:string;programa:string;visitas:number;cadastros:number;comissoes:{parcela:number;valor:number;estado:string;libera:string;criado:string}[]};
export default function Parceiros(){
 const [programas,set]=useState<Programa[]>([]),[msg,avisar]=useState("Carregando…"),[busy,lock]=useState(true);
 async function carregar(programa?:string){
  lock(true);
  try{
   if(programa){
    const res=await fetch("/api/parceiros",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({programa,aceite:true})});
    if(!res.ok)throw Error((await res.json()).error);
   }
   const r=await fetch("/api/parceiros",{cache:"no-store"}),data=await r.json();
   if(!r.ok)throw Error(data.error);
   set(data.programas);avisar("");
  }catch(e){avisar(e instanceof Error?e.message:"Tente novamente.")}finally{lock(false)}
 }
 useEffect(()=>{void carregar()},[]);
 return <main className="partners"><nav><a href="/painel">← Painel</a><a href="/entrar">Entrar</a></nav>
 <header><small>MYPEDDI · INDICAÇÕES</small><h1>Compartilhe seu link</h1><p>Escolha um programa por indicação. O primeiro link válido vale por 30 dias. A loja também pode digitar o código ao se cadastrar.</p></header>
 <p role="status">{msg}</p>
 {["parceiro","credito"].map(tipo=>{
  const p=programas.find(x=>x.programa===tipo),cash=tipo==="parceiro";
  const url=p?location.origin+"/r/"+p.codigo:"";
  return <section key={tipo}><h2>{cash?"Parceiro Mypeddi":"Indique e Ganhe"}</h2>
   <p>{cash?"50% da primeira mensalidade paga e 20% da segunda e terceira. O repasse é manual após revisão.":"Para lojistas. Ganhe 30 dias na loja selecionada após a primeira mensalidade válida do indicado e a revisão."}</p>
   {!p?<form onSubmit={e=>{e.preventDefault();void carregar(tipo)}}><label><input type="checkbox" required/> Aceito as condições do piloto abaixo.</label><button disabled={busy}>Solicitar participação</button></form>:<>
   <strong>{p.estado.toUpperCase()} · {p.codigo}</strong>
   {p.estado==="ativo"&&<><p>{url}</p><button onClick={()=>navigator.clipboard.writeText(url).then(()=>avisar("Link copiado.")).catch(()=>avisar("Selecione o link para copiar."))}>Copiar link</button>
   <a href={"https://wa.me/?text="+encodeURIComponent("Conheça a Mypeddi e teste o cardápio por 18 dias sem cartão. "+url)}>Compartilhar</a></>}
   <p>{p.visitas} visitas · {p.cadastros} cadastros · {p.comissoes.filter(c=>c.parcela===1&&c.estado!=="estornada").length} conversões</p>
   {["pendente","aprovada","paga","estornada"].map(s=>{const cs=p.comissoes.filter(c=>c.estado===s);return <div key={s}>{s}<strong>{cash?formatBRL(cs.reduce((n,c)=>n+c.valor,0)):cs.length*30+" dias"}</strong></div>})}
   {p.comissoes.map((c,i)=><p key={i}>Parcela {c.parcela} · {c.estado} · {cash?formatBRL(c.valor):"30 dias"} · revisão a partir de {new Date(c.libera).toLocaleDateString("pt-BR")}</p>)}
   </>}
  </section>
 })}
 <h2>Condições do piloto</h2><p>Participação gratuita sujeita a aprovação. Apenas lojas novas, sem autoindicação. Benefícios não se acumulam. Cálculo sobre o valor efetivamente pago. Testes, planos anuais e extras não contam. Estornos revertem benefícios. Revisão após 30 dias e previsão de repasse no próximo dia 10 após aprovação, sem garantia de renda.</p>
 </main>
}
