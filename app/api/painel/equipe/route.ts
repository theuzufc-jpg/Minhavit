import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { inviteCode, inviteDigest } from "@/lib/app/staff";
import { staffRoles, tableOptions, type StaffRole } from "@/lib/app/staffRules";

function checkedTables(value:unknown, config:Parameters<typeof tableOptions>[0], role:string) {
  if(role!=="garcom" || value==null) return [];
  const valid=tableOptions(config);
  if(!Array.isArray(value)||value.length>99||value.some(v => typeof v!=="number" || !valid.includes(v))) throw new HttpError(400,"Selecione apenas as mesas cadastradas na loja.");
  return [...new Set(value as number[])].sort((a,b)=>a-b);
}
export async function GET() {
  try {
    const {store,db}=await requireStore();
    const [{data:staff,error},{data:invites,error:inviteError}]=await Promise.all([
      db.from("store_staff").select("id,display_name,email,role,active,created_at,table_numbers").eq("store_id",store.id).eq("active",true).order("id"),
      db.from("store_staff_invites").select("id,code_suffix,role,table_numbers,expires_at").eq("store_id",store.id).is("redeemed_at",null).is("revoked_at",null).gt("expires_at",new Date().toISOString()).order("id",{ascending:false}).limit(30)
    ]);
    if(error||inviteError) throw error||inviteError;
    return NextResponse.json({staff:(staff||[]).map(({email,display_name,...m})=>({...m,name:display_name||email||"Funcionário"})),invites:invites||[],tables:tableOptions(store.config)},{headers:{"Cache-Control":"no-store"}});
  } catch(e){return errorResponse(e);}
}
export async function POST(req:Request) {
  try {
    const {store,db,user}=await requireStore(),b=await req.json(),role=String(b.role||"");
    if(!staffRoles.includes(role as StaffRole)) throw new HttpError(400,"Escolha uma função válida.");
    const tables=checkedTables(b.tables,store.config,role),code=inviteCode();
    const {data,error}=await db.rpc("mv_issue_staff_invite",{p_store_id:store.id,p_owner_id:user.id,p_hash:inviteDigest(code),p_suffix:code.slice(-4),p_role:role,p_table_numbers:tables});
    if(error){
      if(error.code==="P0001") throw new HttpError(400,error.message);
      console.error("Não foi possível emitir convite",error.code);
      throw new HttpError(503,"Convites temporariamente indisponíveis.");
    }
    return NextResponse.json({code:code.match(/.{4}/g)?.join("-"),expiresAt:data},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return errorResponse(e);}
}
export async function PATCH(req:Request) {
  try {
    const {store,db}=await requireStore(), b=await req.json(),id=Number(b.id);
    if(!Number.isSafeInteger(id)||id<1) throw new HttpError(400,"Funcionário inválido.");
    const table_numbers=checkedTables(b.tables,store.config,"garcom");
    const {data,error}=await db.from("store_staff").update({table_numbers}).eq("id",id).eq("store_id",store.id).eq("role","garcom").eq("active",true).select("id").maybeSingle();
    if(error) throw error;
    if(!data) throw new HttpError(404,"Garçom não encontrado.");
    return NextResponse.json({ok:true});
  }catch(e){return errorResponse(e);}
}
export async function DELETE(req:Request) {
  try {
    const {store,db}=await requireStore(),u=new URL(req.url);
    const invite=u.searchParams.has("convite"),id=Number(u.searchParams.get(invite?"convite":"id"));
    if(!Number.isSafeInteger(id)||id<1) throw new HttpError(400,"Registro inválido.");
    const {error}=invite
      ?await db.from("store_staff_invites").update({revoked_at:new Date().toISOString()}).eq("id",id).eq("store_id",store.id).is("redeemed_at",null).is("revoked_at",null)
      :await db.from("store_staff").delete().eq("id",id).eq("store_id",store.id);
    if(error) throw error;return NextResponse.json({ok:true});
  }catch(e){return errorResponse(e);}
}
