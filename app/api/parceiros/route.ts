import {randomBytes} from "node:crypto";
import {NextResponse} from "next/server";
import {requireUser,requireStore,errorResponse,HttpError} from "@/lib/auth";
import {adminDb} from "@/lib/admin";
export async function GET(){
 try{
  const u=await requireUser(),db=adminDb();
  const {data,error}=await db.from("mv_parceiros").select("codigo,estado,programa").eq("titular",u.id);
  if(error)throw new HttpError(503,"Programa em configuração.");
  const programas=await Promise.all((data||[]).map(async (p:{codigo:string;estado:string;programa:string})=>{
   const count=(t:string)=>db.from(t).select("codigo",{count:"exact",head:true}).eq("codigo",p.codigo);
   const [v,i,c]=await Promise.all([count("mv_visitas"),count("mv_indicacoes"),db.from("mv_comissoes").select("parcela,valor,estado,criado,libera").eq("codigo",p.codigo).order("criado",{ascending:false})]);
   if(v.error||i.error||c.error)throw new HttpError(503,"Tente atualizar em instantes.");
   return {...p,visitas:v.count,cadastros:i.count,comissoes:c.data};
  }));
  return NextResponse.json({programas},{headers:{"Cache-Control":"private,no-store"}});
 }catch(e){return errorResponse(e)}
}
export async function POST(req:Request){
 try{
  if(req.headers.get("origin")!==new URL(req.url).origin)throw new HttpError(403,"Origem inválida.");
  const u=await requireUser(),{programa,aceite}=await req.json();
  if(!["parceiro","credito"].includes(programa)||aceite!==true)throw new HttpError(400,"Aceite as condições.");
  const loja=programa==="credito"?(await requireStore()).store.id:null;
  const {error}=await adminDb().from("mv_parceiros").insert({titular:u.id,codigo:randomBytes(6).toString("hex").toUpperCase(),programa,loja});
  if(error)throw new HttpError(409,error.code==="23505"?"Você já se cadastrou.":"Programa em configuração.");
  return NextResponse.json({ok:true});
 }catch(e){return errorResponse(e)}
}
