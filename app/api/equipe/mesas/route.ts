import { randomBytes, randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { HttpError,errorResponse } from "@/lib/auth";
import { staffAccess } from "@/lib/app/staff";
import { tableOptions } from "@/lib/app/staffRules";
import { validTable } from "@/lib/app/tableSessions";
const opts={headers:{"Cache-Control":"no-store"}};
async function context(req:Request){
 const {db,memberships}=await staffAccess(),q=new URL(req.url).searchParams;
 const m=q.has("loja")?memberships.find(x=>x.store_id===Number(q.get("loja"))):memberships[0];
 if(!m||m.role==="cozinha")throw new HttpError(403,"Sua função não pode gerenciar comandas.");
 const {data:store,error}=await db.from("stores").select("config").eq("id",m.store_id).single();
 if(error)throw Error(error.message);
 const tables=(m.role==="garcom"?m.tables:tableOptions(store.config)).filter(n=>validTable(store.config,n)!==null);
 return {db,m,tables};
}
export async function GET(req:Request){
 try{
  const {db,m,tables}=await context(req);
  let q=db.from("table_sessions").select("id,table_no,pin,opened_at,waiter_at,bill_at,waiter_reason,bill_method").eq("store_id",m.store_id).is("closed_at",null);
  if(m.role==="garcom"){
   if(!tables.length)return NextResponse.json({tables,sessions:[]},opts);
   q=q.in("table_no",tables);
  }
  const {data:sessions,error}=await q;
  if(error)throw Error(error.message);
  const ids=(sessions||[]).map(s=>s.id);
  const orders=ids.length?await db.from("orders").select("table_session_id,total_cents").in("table_session_id",ids).eq("store_id",m.store_id).neq("status","cancelado"):null;
  if(orders?.error)throw Error(orders.error.message);
  const totals=new Map<string,{total:number,count:number}>();
  for(const o of orders?.data||[]){
   const p=totals.get(o.table_session_id)||{total:0,count:0};
   p.total+=Number(o.total_cents)||0;p.count++;totals.set(o.table_session_id,p);
  }
  return NextResponse.json({tables:[...new Set([...tables,...(sessions||[]).map(s=>s.table_no)])].sort((a,b)=>a-b),
   sessions:(sessions||[]).map(s=>({...s,...(totals.get(s.id)||{total:0,count:0})}))},opts);
 }catch(e){return errorResponse(e);}
}
export async function POST(req:Request){
 try{
  const {db,m,tables}=await context(req),b=await req.json(),n=Number(b.mesa);
  if(b.action==="open"){
   if(!tables.includes(n)||m.role==="caixa")throw new HttpError(403,"Você não pode abrir esta mesa.");
   const {error}=await db.from("table_sessions").insert({store_id:m.store_id,table_no:n,pin:String(randomInt(100000,1000000)),secret:randomBytes(32).toString("hex")});
   if(error?.code==="23505")throw new HttpError(409,"Esta mesa já tem uma comanda aberta.");
   if(error)throw Error(error.message);
   return NextResponse.json({ok:true},opts);
  }
  if(typeof b.id!=="string"||!/^[a-f0-9-]{36}$/.test(b.id))throw new HttpError(400,"Comanda inválida.");
  if(b.action==="close"){
   if(!["caixa","gerente"].includes(m.role))throw new HttpError(403,"Apenas o caixa ou gerente pode confirmar o pagamento.");
   if(!Number.isSafeInteger(b.total)||b.total<0)throw new HttpError(400,"Total inválido.");
   const {error}=await db.rpc("mv_close_table",{p_store:m.store_id,p_session:b.id,p_total:b.total,p_method:b.method});
   if(error)throw new HttpError(409,error.message);
  }else if(b.action==="attended"||b.action==="reopen"){
   const patch=b.action==="reopen"?{bill_at:null,bill_method:null}:{waiter_at:null,waiter_reason:null};
   let q=db.from("table_sessions").update(patch).eq("id",b.id).eq("store_id",m.store_id).is("closed_at",null);
   if(m.role==="garcom"){if(!tables.length)throw new HttpError(403,"Nenhuma mesa liberada.");q=q.in("table_no",tables);}
   const {error}=await q;
   if(error)throw Error(error.message);
  }else throw new HttpError(400,"Ação inválida.");
  return NextResponse.json({ok:true},opts);
 }catch(e){return errorResponse(e);}
}
