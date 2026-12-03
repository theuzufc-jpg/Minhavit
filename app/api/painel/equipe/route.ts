import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
const roles = new Set(["cozinha","garcom","caixa","gerente"]);
export async function GET() {
 try { const {store,db}=await requireStore(); const {data,error}=await db.from("store_staff").select("id,email,role,active,created_at").eq("store_id",store.id).order("id"); if(error) throw error; return NextResponse.json({staff:data||[]}); } catch(e) {return errorResponse(e);}
}
export async function POST(req:Request) {
 try { const {store,db,user}=await requireStore(), b=await req.json(), email=String(b.email||"").trim().toLowerCase(), role=String(b.role||"");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254) throw new HttpError(400,"Informe um e-mail válido.");
  if(email===user.email?.toLowerCase()) throw new HttpError(400,"O dono já tem acesso completo.");
  if(!roles.has(role)) throw new HttpError(400,"Função inválida.");
  const {count}=await db.from("store_staff").select("id",{count:"exact",head:true}).eq("store_id",store.id);
  if((count||0)>=30) throw new HttpError(400,"Limite de 30 pessoas por loja.");
  const {data,error}=await db.from("store_staff").upsert({store_id:store.id,email,role,active:true},{onConflict:"store_id,email"}).select("id,email,role,active,created_at").single();
  if(error) throw error; return NextResponse.json({staff:data}); } catch(e){return errorResponse(e);}
}
export async function DELETE(req:Request) {
 try { const {store,db}=await requireStore(), id=Number(new URL(req.url).searchParams.get("id"));
  if(!Number.isSafeInteger(id)) throw new HttpError(400,"Pessoa inválida.");
  const {error}=await db.from("store_staff").delete().eq("id",id).eq("store_id",store.id);
  if(error) throw error; return NextResponse.json({ok:true}); } catch(e){return errorResponse(e);}
}
