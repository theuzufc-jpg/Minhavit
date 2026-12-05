import { NextResponse } from "next/server";
import { requireUser, errorResponse, HttpError } from "@/lib/auth";
import { adminDb } from "@/lib/admin";
import { inviteDigest, normalizeInvite } from "@/lib/app/staff";
export async function POST(req: Request) {
  try {
    const user=await requireUser();
    if(!user.email_confirmed_at) throw new HttpError(403,"Confirme seu acesso antes de usar o código.");
    if(!req.headers.get("content-type")?.startsWith("application/json")) throw new HttpError(415,"Requisição inválida.");
    const body=await req.json().catch(()=>null);
    const code=normalizeInvite(body?.code);
    if(!/^[0-9A-HJKMNP-TV-Z]{16}$/.test(code)) throw new HttpError(400,"Confira os 16 caracteres do código.");
    const name=String(user.user_metadata?.full_name||user.user_metadata?.name||"Funcionário").trim().slice(0,80);
    const {data,error}=await adminDb().rpc("mv_redeem_staff_invite",{p_hash:inviteDigest(code),p_user_id:user.id,p_name:name||"Funcionário"});
    if(error) {console.error("Não foi possível validar o convite da equipe",error.code);throw new HttpError(503,"O acesso por código está temporariamente indisponível.");}
    if(!data) throw new HttpError(400,"Código inválido, expirado ou já utilizado. Peça outro ao lojista.");
    return NextResponse.json({loja:data},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return errorResponse(e);}
}
