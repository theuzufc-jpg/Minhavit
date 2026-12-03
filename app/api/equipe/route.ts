import { NextResponse } from "next/server";
import { staffAccess } from "@/lib/app/staff";
import { errorResponse, HttpError } from "@/lib/auth";
import { docOf, statusColumns } from "@/lib/app/orders";

async function chosen(req: Request) {
  const access = await staffAccess(), url = new URL(req.url), id = Number(url.searchParams.get("loja"));
  const membership = url.searchParams.has("loja") ? access.memberships.find(m => m.store_id === id) : access.memberships[0];
  if (!membership) throw new HttpError(403, "Peça ao dono para cadastrar seu e-mail na equipe.");
  return { ...access, membership };
}
export async function GET(req: Request) {
  try {
    const { db, memberships, membership } = await chosen(req);
    let q = db.from("orders").select("*").eq("store_id", membership.store_id).not("doc","is",null)
      .gte("created_at",new Date(Date.now()-48*3600000).toISOString()).order("created_at",{ascending:false}).limit(150);
    if (membership.role === "garcom") q = q.eq("fulfillment","mesa");
    const {data,error}=await q; if(error) throw error;
    const orders=(data||[]).map(row => {
      const d=docOf(row,false);
      delete d.custoItens; delete d.custoCompleto; delete d.nascimento;
      if(membership.role==="cozinha") { d.cliente={n:d.cliente?.n||"Cliente"}; d.entrega={tipo:d.entrega?.tipo,mesa:d.entrega?.mesa}; }
      return {...d, revision:row.updated_at};
    });
    return NextResponse.json({memberships:memberships.map(m => ({id:m.store_id,role:m.role,name:(m.stores as unknown as {name?:string})?.name||"Loja"})),active:membership.store_id,role:membership.role,orders});
  } catch(e) { return errorResponse(e); }
}
export async function PATCH(req: Request) {
  try {
    const {db,membership}=await chosen(req), b=await req.json(), id=Number(b.id), next=Number(b.etapa);
    if(!["cozinha","garcom","gerente"].includes(membership.role)) throw new HttpError(403,"Sua função não permite alterar o preparo.");
    if(!Number.isSafeInteger(id)||![2,3,4].includes(next)) throw new HttpError(400,"Etapa inválida.");
    if(membership.role==="cozinha"&&next===4) throw new HttpError(403,"A entrega à mesa é responsabilidade do garçom ou gerente.");
    const {data:row}=await db.from("orders").select("*").eq("id",id).eq("store_id",membership.store_id).maybeSingle();
    if(!row?.doc) throw new HttpError(404,"Pedido não encontrado.");
    const doc=row.doc;
    if(doc.cancelado||(doc.etapa||0)!==next-1||doc.etapa<1) throw new HttpError(409,"Pedido mudou. Atualize a tela.");
    if(membership.role==="garcom"&&!doc.entrega?.mesa) throw new HttpError(403,"O garçom só pode avançar comandas das mesas.");
    const ready=next===3&&doc.entrega?.tipo==="local"&&!doc.entrega?.mesa;
    if(ready&&doc.cozinhaPronto) throw new HttpError(409,"O pedido já está pronto.");
    if(ready) doc.cozinhaPronto=true; else doc.etapa=next;
    const label=next===2?"Em preparo":next===3?ready?"Pronto na cozinha · aguardando saída":doc.entrega?.mesa?"Pronto para levar à mesa":"Pronto para retirada":"Servido na mesa";
    doc.hist=[...(doc.hist||[]),{t:Date.now(),s:label}];
    const {data:updated,error}=await db.from("orders").update({doc,...statusColumns(doc),updated_at:new Date().toISOString()})
      .eq("id",id).eq("store_id",membership.store_id).eq("updated_at",row.updated_at).select("*").maybeSingle();
    if(error) throw error; if(!updated) throw new HttpError(409,"Pedido mudou. Atualize a tela.");
    const safe=docOf(updated,false); delete safe.custoItens; delete safe.custoCompleto; delete safe.nascimento;
    return NextResponse.json({order:safe});
  } catch(e) {return errorResponse(e);}
}
