import { NextResponse } from "next/server";
import { staffAccess } from "@/lib/app/staff";
import { canAdvance, tableNumber } from "@/lib/app/staffRules";
import { errorResponse, HttpError } from "@/lib/auth";
import { docOf, statusColumns } from "@/lib/app/orders";
import { deliveryReadyForKitchen, deliveryStageError } from "@/lib/app/deliveryPayment";
import type { StaffRole } from "@/lib/app/staffRules";
import { enqueueOrderEvent } from "@/lib/whatsapp/server";

const noStore={headers:{"Cache-Control":"no-store"}};
async function chosen(req: Request) {
  const access=await staffAccess(),url=new URL(req.url),id=Number(url.searchParams.get("loja"));
  const membership=url.searchParams.has("loja")?access.memberships.find(m=>m.store_id===id):access.memberships[0];
  if(!membership) throw new HttpError(403,"Você não tem acesso a esta equipe. Confira o convite com o lojista.");
  return {...access,membership,url};
}
// Send only the operational information shown on team screens. No phone, address, Pix token,
// proof image, cost, history or contact details are needed by this entry point.
function teamOrder(row: {id:number;updated_at?:string;doc?:unknown;table_label?:string;fulfillment?:string}, role:StaffRole) {
  const d=docOf(row,false);
  return {
    dbId:d.dbId,num:d.num,cliente:{n:d.cliente?.n||"Cliente"},
    entrega:{tipo:d.entrega?.tipo,mesa:row.fulfillment==="mesa"?tableNumber(row.table_label):null},
    itens:Array.isArray(d.itens)?d.itens.map(({n,qtd,ops,obs}:{n:unknown;qtd:unknown;ops:unknown;obs:unknown})=>({n,qtd,ops,obs})):[],
    criado:d.criado, etapa:d.etapa, cozinhaPronto:d.cozinhaPronto,cancelado:d.cancelado,
    pag:role==="cozinha"?undefined:{status:d.pag?.status},total:role==="cozinha"?undefined:d.total,
    agendado:d.agendado,observacao:d.observacao,revision:row.updated_at
  };
}
export async function GET(req: Request) {
  try {
    const {db,memberships,membership,url}=await chosen(req);
    const {role,tables}=membership;
    const selected=tableNumber(url.searchParams.get("mesa"));
    if(role==="garcom" && url.searchParams.has("mesa") && (selected===null||!tables.includes(selected)))
      throw new HttpError(403,"Essa mesa não foi atribuída ao seu acesso.");
    let orders:ReturnType<typeof teamOrder>[]=[];
    if(role!=="garcom" || tables.length) {
      let q=db.from("orders").select("id,store_id,doc,updated_at,code,fulfillment,table_label,pay_status,pay_method").eq("store_id",membership.store_id).not("doc","is",null)
       .gte("created_at",new Date(Date.now()-48*3600000).toISOString()).order("created_at",{ascending:false}).limit(150);
      if(role==="garcom") q=q.eq("fulfillment","mesa").in("table_label",(selected?[selected]:tables).map(String));
      const {data,error}=await q;
      if(error) throw error;
      orders=(data||[]).filter(deliveryReadyForKitchen).map(row=>teamOrder(row,role));
    }
    return NextResponse.json({memberships:memberships.map(m=>({id:m.store_id,role:m.role,name:m.name})),active:membership.store_id,role,owner:membership.owner,tables,orders},noStore);
  }catch(e){return errorResponse(e);}
}
export async function PATCH(req: Request) {
  try {
    const {db,membership}=await chosen(req),b=await req.json(),id=Number(b.id),next=Number(b.etapa);
    if(!Number.isSafeInteger(id)||![2,3,4].includes(next)) throw new HttpError(400,"Etapa inválida.");
    let q=db.from("orders").select("id,store_id,doc,updated_at,code,fulfillment,table_label,pay_status,pay_method,customer_name,customer_phone,total_cents,public_token,items").eq("id",id).eq("store_id",membership.store_id);
    if(membership.role==="garcom"){
      if(!membership.tables.length) throw new HttpError(403,"Nenhuma mesa atribuída à sua conta.");
      q=q.eq("fulfillment","mesa").in("table_label",membership.tables.map(String));
    }
    const {data:row,error:lookupError}=await q.maybeSingle();
    if(lookupError) throw lookupError;
    if(!row?.doc) throw new HttpError(404,"Pedido não encontrado.");
    const doc=row.doc,isTable=row.fulfillment==="mesa" && tableNumber(row.table_label)!==null;
    if(!canAdvance(membership.role,next,isTable)) throw new HttpError(403,"Sua função não permite essa alteração.");
    if(doc.cancelado||(doc.etapa||0)!==next-1||doc.etapa<1) throw new HttpError(409,"Pedido mudou. Atualize a tela.");
    const deliveryError=deliveryStageError(row,next);
    if(deliveryError)throw new HttpError(409,deliveryError);
    const ready=next===3&&row.fulfillment==="entrega";
    if(ready&&doc.cozinhaPronto) throw new HttpError(409,"O pedido já está pronto.");
    if(ready) doc.cozinhaPronto=true; else doc.etapa=next;
    const label=next===2?"Em preparo":next===3?ready?"Pronto na cozinha · aguardando saída":isTable?"Pronto para levar à mesa":"Pronto para retirada":"Servido na mesa";
    doc.hist=[...(doc.hist||[]),{t:Date.now(),s:label}];
    let update=db.from("orders").update({doc,...statusColumns(doc),updated_at:new Date().toISOString()})
      .eq("id",id).eq("store_id",membership.store_id).eq("updated_at",row.updated_at);
    if(membership.role==="garcom") update=update.eq("fulfillment","mesa").in("table_label",membership.tables.map(String));
    const {data:updated,error}=await update.select("id,store_id,doc,updated_at,code,fulfillment,table_label,pay_status,pay_method,customer_name,customer_phone,total_cents,public_token,items").maybeSingle();
    if(error) throw error;if(!updated) throw new HttpError(409,"Pedido mudou. Atualize a tela.");
    if(!ready) await enqueueOrderEvent(db, updated, next===2?"preparando":next===3?"saiu":"concluido");
    return NextResponse.json({order:teamOrder(updated,membership.role)},noStore);
  }catch(e){return errorResponse(e);}
}
