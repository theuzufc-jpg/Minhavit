import "server-only";
import type {User} from "@supabase/supabase-js";
import { createHash, randomBytes } from "node:crypto";
import { adminDb } from "@/lib/admin";
import { requireUser } from "@/lib/auth";
import { allowedTables, type StaffRole } from "./staffRules";
type Membership={id:number;store_id:number;role:StaffRole;name:string;owner:boolean;tables:number[]};
const base32="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export function inviteCode() {
  const hex = randomBytes(10).toString("hex");
  let value=BigInt("0x"+hex), chars="";
  for(let i=0;i<16;i++){chars=base32[Number(value&31n)]+chars;value>>=5n;}
  return chars;
}
export function normalizeInvite(code: unknown) {
  return typeof code==="string" && code.length<50 ? code.toUpperCase().replace(/[-\s]/g,"").replace(/O/g,"0").replace(/[IL]/g,"1") : "";
}
export const inviteDigest=(code:string)=>createHash("sha256").update(code).digest("hex");

export async function memberRows(user: User, db=adminDb()) {
  const email=user.email?.toLowerCase();
  if (!email || !user.email_confirmed_at) return [];
  // Code-based memberships follow the authenticated account ID, not a user-supplied email.
  const [bound, legacy]=await Promise.all([
    db.from("store_staff").select("id,store_id,role,table_numbers,stores(name,config)").eq("user_id",user.id).eq("active",true).order("id"),
    db.from("store_staff").select("id,store_id,role,table_numbers,stores(name,config)").is("user_id",null).eq("email",email).eq("active",true).order("id")
  ]);
  if(bound.error||legacy.error) throw bound.error||legacy.error;
  return [...(bound.data||[]),...(user.app_metadata?.provider==="google" ? legacy.data||[] : [])];
}

export async function staffAccess() {
  const user=await requireUser(), db=adminDb();
  const [{data:owned,error}, data]=await Promise.all([
    db.from("stores").select("id,name").eq("owner_id",user.id).order("id"), memberRows(user,db)
  ]);
  if(error) throw error;
  const result=new Map<number,Membership>();
  for(const s of owned || []) result.set(s.id,{id:0,store_id:s.id,role:"gerente",name:s.name||"Loja",owner:true,tables:[]});
  for(const s of data){
    if(result.has(s.store_id)) continue;
    const shop=(Array.isArray(s.stores)?s.stores[0]:s.stores) as {name?:string;config?:Parameters<typeof allowedTables>[0]}|null;
    result.set(s.store_id,{id:s.id,store_id:s.store_id,role:s.role as StaffRole,name:shop?.name||"Loja",owner:false,tables:allowedTables(shop?.config,s.table_numbers)});
  }
  return {db,memberships:[...result.values()]};
}
