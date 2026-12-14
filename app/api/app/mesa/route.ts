import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { HttpError,errorResponse } from "@/lib/auth";
import { lojaAtiva } from "@/lib/app/plano";
import { validTable,activeTable,authorizeTable } from "@/lib/app/tableSessions";
const opts={headers:{"Cache-Control":"no-store"}};
async function context(slug:unknown,raw:unknown){
 const db=adminDb();
 const {data:store,error}=await db.from("stores").select("*").eq("slug",typeof slug==="string"?slug.slice(0,120):"").maybeSingle();
 if(error)throw Error(error.message);
 const table=validTable(store?.config,raw);
 if(!store||table===null||!lojaAtiva(store))throw new HttpError(404,"Mesa não encontrada.");
 return {db,store,table};
}
export async function GET(req:Request){
 try{
  const q=new URL(req.url).searchParams,{db,store,table}=await context(q.get("slug"),q.get("mesa"));
  const s=await activeTable(db,store.id,table);
  return NextResponse.json({state:!s?"closed":s.bill_at?"bill":"open"},opts);
 }catch(e){return errorResponse(e);}
}
export async function POST(req:Request){
 try{
  const b=await req.json(),{db,store,table}=await context(b.slug,b.mesa);
  if(b.action==="join"){
   const pin=typeof b.pin==="string"?b.pin.trim():"";
   if(!/^\d{6}$/.test(pin))throw new HttpError(400,"Informe os seis números do código da mesa.");
   const {data,error}=await db.rpc("mv_join_table",{p_store:store.id,p_table:table,p_pin:pin}).single();
   if(error)throw Error(error.message);
   const j=data as {state:string;session_id:string;session_secret:string};
   if(j.state==="closed")throw new HttpError(409,"A mesa está fechada. Fale com a equipe.");
   if(j.state==="limited")throw new HttpError(429,"Muitas tentativas. Aguarde até dois minutos e fale com a equipe.");
   if(j.state!=="ok")throw new HttpError(403,"Código incorreto. Confira o código com o garçom.");
   return NextResponse.json({token:j.session_id+"."+j.session_secret},opts);
  }
  if(!["status","waiter","bill"].includes(b.action))throw new HttpError(400,"Ação inválida.");
  const s=await authorizeTable(db,store.id,table,b.token);
  if(b.action!=="status"){
   const field=b.action==="bill"?"bill_at":"waiter_at";
   const reason=["pedido","agua","talheres","ajuda"].includes(b.reason)?b.reason:null,method=["pix","cartao","dinheiro"].includes(b.method)?b.method:null;
   const extra=b.action==="bill"?{bill_method:method}:{waiter_reason:reason};
   const {error}=await db.from("table_sessions").update({[field]:new Date().toISOString(),...extra}).eq("id",s.id).is("closed_at",null).is(field,null);
   if(error)throw Error(error.message);
  }
  return NextResponse.json({state:s.bill_at||b.action==="bill"?"bill":"open",waiter:!!s.waiter_at||b.action==="waiter"},opts);
 }catch(e){return errorResponse(e);}
}
