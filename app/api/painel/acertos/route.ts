import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
export async function GET() {
 try { const {store,db}=await requireStore();
  const [{data,error},{data:used,error:usedError}]=await Promise.all([
    db.from("delivery_settlements").select("*").eq("store_id",store.id).order("created_at",{ascending:false}).limit(30),
    db.from("delivery_settlement_orders").select("order_id").eq("store_id",store.id)
  ]);
  if(error||usedError) throw error||usedError;
  return NextResponse.json({settlements:data||[],settledIds:(used||[]).map(x=>x.order_id)});
 } catch(e){return errorResponse(e);}
}
export async function POST(req:Request) {
 try {const {store,db}=await requireStore(),b=await req.json();
  const ids=[...new Set((Array.isArray(b.orderIds)?b.orderIds:[]).map(Number))] as number[];
  if(!ids.length||ids.length>50||ids.some(id=>!Number.isSafeInteger(id))) throw new HttpError(400,"Selecione até 50 entregas válidas.");
  const {data:orders,error}=await db.from("orders").select("id,total_cents,delivery_fee_cents,change_for_cents,pay_method,fulfillment,status").eq("store_id",store.id).in("id",ids);
  if(error) throw error;
  if(orders?.length!==ids.length||orders.some(o=>o.fulfillment!=="entrega"||o.status!=="concluido")) throw new HttpError(400,"Seleção contém entrega ainda não concluída.");
  const cash=orders.filter(o=>o.pay_method==="dinheiro");
  const received=cash.reduce((s,o)=>s+Number(o.total_cents||0),0);
  const change=cash.reduce((s,o)=>s+Math.max(0,Number(o.change_for_cents||0)-Number(o.total_cents||0)),0);
  const fee=orders.reduce((s,o)=>s+Number(o.delivery_fee_cents||0),0);
  const driverFee=Math.round(Number(b.driverFeeCents)||0), handed=Math.round(Number(b.handedOverCents)||0);
  if(driverFee<0||driverFee>100000000||handed<0||handed>100000000) throw new HttpError(400,"Confira os valores do acerto.");
  const expected=Math.max(0,received-Math.min(received,driverFee)), name=String(b.driverName||"").trim().slice(0,80);
  if(name.length<2) throw new HttpError(400,"Informe o nome do entregador.");
  const {data:id,error:insertError}=await db.rpc("mv_register_delivery_settlement",{
    p_store_id:store.id,p_driver_name:name,p_order_ids:ids,p_received:received,p_change:change,
    p_fee:fee,p_expected:expected,p_handed:handed,p_notes:String(b.notes||"").slice(0,300)
  });
  if(insertError){if(insertError.code==="23505") throw new HttpError(409,"Uma entrega já consta em outro acerto.");throw insertError;}
  return NextResponse.json({settlement:{id,expected_cents:expected,handed_over_cents:handed,difference_cents:handed-expected}});
 } catch(e){return errorResponse(e);}
}
