import "server-only";
import { timingSafeEqual } from "node:crypto";
import { adminDb } from "@/lib/admin";
import { HttpError } from "@/lib/auth";
import { tableNumber } from "./staffRules";
type Db=ReturnType<typeof adminDb>;
export const tableToken=/^([a-f0-9-]{36})\.([a-f0-9]{64})$/;
export function validTable(cfg:{tipo?:string;rec?:{mesa?:{on?:boolean;qtd?:unknown}}}|null, raw:unknown) {
 const n=tableNumber(raw), max=tableNumber(cfg?.rec?.mesa?.qtd)||0;
 return cfg?.tipo==="comida"&&cfg.rec?.mesa?.on&&n!==null&&n<=max?n:null;
}
export async function activeTable(db:Db,storeId:number,n:number){
 const {data,error}=await db.from("table_sessions").select("id,table_no,secret,waiter_at,bill_at").eq("store_id",storeId).eq("table_no",n).is("closed_at",null).maybeSingle();
 if(error)throw Error(error.message);
 return data;
}
export function checkTableToken(table:{id:string;secret:string}, token:unknown) {
 const m=typeof token==="string"&&token.match(tableToken);
 return !!(m&&m[1]===table.id&&/^[a-f0-9]{64}$/.test(table.secret)
 &&timingSafeEqual(Buffer.from(m[2],"hex"),Buffer.from(table.secret,"hex")));
}
export async function authorizeTable(db:Db,storeId:number,n:number,token:unknown,ordering=false){
 const table=await activeTable(db,storeId,n);
 if(!table)throw new HttpError(409,"A mesa está fechada. Fale com a equipe para abrir a comanda.");
 if(!checkTableToken(table,token))throw new HttpError(403,"Confirme o código do atendimento para usar esta mesa.");
 if(ordering&&table.bill_at)throw new HttpError(409,"A conta já foi pedida. Fale com a equipe para fazer outro pedido.");
 return table;
}
