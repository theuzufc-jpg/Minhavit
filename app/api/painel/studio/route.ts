import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { pages } from "@/lib/app/pages";
import { essencial } from "@/lib/app/plano";

const reply=(obj:unknown)=>NextResponse.json(obj,{headers:{"Cache-Control":"private,no-store"}});
const invalid=():never=>{throw new HttpError(400,"Confira os dados do formulário.")};
const key=(k:string)=>/^[a-zA-Z0-9_-]{1,100}$/.test(k)&&!(k in Object.prototype)?k:invalid();
const num=(n:number,min=0,max=1e8)=>Number.isFinite(n)&&n>=min&&n<=max?n:invalid();
const integer=(n:number,min=0,max=1e8)=>Number.isInteger(n)?num(n,min,max):invalid();
const label=(s:string)=>typeof s==="string"&&s.length<=150?s.trim():invalid();
export async function GET(){
 try{
 const {store,db}=await requireStore();
 const list=(table:string,columns:string,id:string)=>pages(()=>db.from(table).select(columns).eq("store_id",store.id).order(id,{ascending:false}));
 const [{data},orders,moves,rewards]=await Promise.all([
 db.from("mp_studio").select("*").eq("store_id",store.id).maybeSingle().throwOnError(),
 list("orders","id,code,customer_name,customer_phone,total_cents,created_at,items,pay_status,status,birth:doc->>nascimento","id"),
 list("mp_movements","order_id,phone,active,points,credit","order_id"),
 list("mp_rewards","code,phone,amount,points,credit,used_by,kind","code")]);
 return reply({id:store.id,paid:essencial(store),revision:data?.revision||0,settings:data?.settings||{},orders,moves,rewards});
 }catch(e){return errorResponse(e)}
}

export async function POST(req:Request){
 try{
 if(!req.headers.get("content-type")?.startsWith("application/json"))invalid();
 const {store,db}=await requireStore();
 const b=await req.json();
 if(b.id!==store.id) throw new HttpError(409,"A loja mudou. Reabra o painel.");
 if(b.reward){
 if(!essencial(store))throw new HttpError(400,"Cupons exigem plano ativo.");
 const code="MPX"+randomBytes(8).toString("hex").toUpperCase();
 const {error}=await db.rpc("mp_reward",{s:store.id,tel:b.phone,mode:b.reward,v:code});
 if(error)throw new HttpError(409,"Confira saldo, aniversário, resgates anteriores e ativação do clube.");
 return reply({code});
 }
 const {data:current}=await db.from("mp_studio").select("*").eq("store_id",store.id).maybeSingle().throwOnError();
 if((current?.revision||0)!==b.revision)throw new HttpError(409,"Houve movimentação na loja. Reabra o Studio para atualizar.");
 const cfg=current?.settings||{};
 const x=b.value;
 if(JSON.stringify(b).length>350000)invalid();
 if(b.tab==="layout"){
 if(!Array.isArray(x)||x.length>250)invalid();
 cfg.layout=x.map((a:any)=>{
 if(!["category","product","section","banner","text"].includes(a.type))invalid();
 const img=a.img||"";
 if(typeof img!=="string"||img.length>2000||(img&&!/^https:\/\//i.test(img)))invalid();
 return {type:a.type,title:label(a.title),id:String(a.id).slice(0,100),img};
 });
 }else if(b.tab==="stock"){
 for(const id of Object.keys(cfg.stock||{}))if(!x.stock[id])invalid();
 for(const [id,i] of Object.entries<any>(x.stock)){
 key(id);if(!label(i.name)||!["un","g","ml","kg","L"].includes(i.unit))invalid();
 num(i.qty,-1e8);num(i.min);num(i.cost);
 }
 for(const [pid,recipe] of Object.entries<any>(x.recipes)){
 key(pid);for(const [id,q] of Object.entries<number>(recipe)){if(!x.stock[key(id)])invalid();num(q,0.00001)}
 }
 cfg.stock=x.stock;cfg.recipes=x.recipes;
 }else if(b.tab==="club"){
 cfg.club={on:!!x.on,rate:integer(x.rate,0,100),cash:num(x.cash,0,100),threshold:integer(x.threshold,1),prize:integer(x.prize,1),gift:integer(x.gift),vip:integer(x.vip,1)};
 if(cfg.club.on&&!essencial(store))throw new HttpError(400,"Ative um plano com cupons primeiro.");
 }else if(b.tab==="combos")cfg.combos=!!x;
 else invalid();
 const q=db.from("mp_studio");
 const {data,error}=await (current?q.update({settings:cfg,revision:b.revision+1}).eq("store_id",store.id).eq("revision",b.revision):q.insert({store_id:store.id,settings:cfg})).select("revision").single();
 if(error||!data)throw new HttpError(409,"Não foi possível salvar. Reabra o Studio.");
 return reply(data);
 }catch(e){return errorResponse(e)}
}
