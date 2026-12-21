import { pages } from "@/lib/app/pages";
import { NextResponse } from "next/server";
import { requireStore, errorResponse } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { store, db } = await requireStore();
    const u = new URL(req.url);
    const today=new Date(Date.now()-10800000).toISOString().slice(0,10);
    const from=u.searchParams.get("from")??new Date(Date.parse(today)-29*86400000).toISOString().slice(0,10);
    const to=u.searchParams.get("to")??today;
    if(from>to || ![from,to].every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d)) return NextResponse.json({error:"Revise o período."},{status:400});
    const end=new Date(Date.parse(to)+27*3600000).toISOString();
    const data=await pages(()=>db.from("orders").select("id, code, customer_name, customer_phone, fulfillment, items, subtotal_cents, delivery_fee_cents, discount_cents, total_cents, pay_method, pay_status, status, source, platform_fee_cents, paid_at, created_at")
      .eq("store_id", store.id).gte("created_at", `${from}T00:00:00-03:00`).lt("created_at",end).order("created_at").order("id"));
    return NextResponse.json({ orders: data ?? [], from, to, storeName: store.name });
  } catch (e) { return errorResponse(e); }
}
