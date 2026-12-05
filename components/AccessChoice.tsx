"use client";
import {useState,type FormEvent} from "react";

export default function AccessChoice({employee=false}:{employee?:boolean}){
  const [view,setView]=useState(employee?"employee":"choice"),[code,setCode]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  async function join(e:FormEvent){
    e.preventDefault();setBusy(true);setError("");
    try{
      const r=await fetch("/api/equipe/entrada",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code})});
      const d=await r.json();
      if(!r.ok)throw Error(d.error||"Não foi possível entrar.");
      window.location.assign("/equipe?loja="+encodeURIComponent(d.loja));
    }catch(e){setError(e instanceof Error?e.message:"Não foi possível entrar.");setBusy(false);}
  }
  function update(v:string){
    setCode(v.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,16).match(/.{1,4}/g)?.join("-")||"");
  }
  return <main className="page" style={{paddingTop:40,maxWidth:620}}>
    <a href="/" className="brand">MINHAVIT</a>
    <section className="card" style={{marginTop:20}}>
      <p style={{fontSize:12,fontWeight:800,letterSpacing:".12em",color:"#2041df"}}>SEU ACESSO MINHAVIT</p>
      {view==="choice"?<>
        <h1>Como você vai usar a MinhaVit?</h1>
        <p className="mut">Escolha entre criar o seu cardápio ou entrar na equipe de uma loja existente.</p>
        <div style={{display:"grid",gap:12,marginTop:20}}>
          <a className="btnP" href="/painel?criar=1">Sou lojista · criar minha loja</a>
          <button className="gbtn" onClick={()=>setView("employee")}>Sou funcionário · entrar com código</button>
        </div>
      </>:<>
        <h1>Entrar na equipe</h1>
        <p className="mut">Cole o código de 16 caracteres que recebeu do lojista. A função e as mesas liberadas são definidas pela loja.</p>
        <form onSubmit={join} style={{display:"grid",gap:13,marginTop:20}}>
          <label className="lbl">Código da equipe<input className="inp" required value={code} onChange={e=>update(e.target.value)} placeholder="0000-0000-0000-0000" autoCapitalize="characters" autoComplete="off" spellCheck={false} style={{letterSpacing:".12em",fontSize:18}} /></label>
          {error&&<p role="alert" className="note">{error}</p>}
          <button className="btnP" disabled={busy||code.length!==19}>{busy?"Validando código…":"Entrar na loja"}</button>
          <button type="button" className="link" onClick={()=>{setError("");setView("choice");}}>Voltar</button>
        </form>
      </>}
    </section>
  </main>;
}
