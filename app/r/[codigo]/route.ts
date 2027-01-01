import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import {adminDb} from "@/lib/admin";
export async function GET(req:Request,{params}:{params:Promise<{codigo:string}>}){
 const res=NextResponse.redirect(new URL("/entrar?criar=1",req.url));
 const codigo=(await params).codigo.toUpperCase();
 if(!/^[A-F0-9]{12}$/.test(codigo)||(await cookies()).has("mv_ref"))return res;
 const db=adminDb();
 const {data:p}=await db.from("mv_parceiros").select("codigo").eq("codigo",codigo).eq("estado","ativo").maybeSingle();
 if(p){
  const {data}=await db.from("mv_visitas").insert({codigo}).select("id").single();
  if(data)res.cookies.set("mv_ref",data.id,{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:2592000});
 }
 return res;
}
