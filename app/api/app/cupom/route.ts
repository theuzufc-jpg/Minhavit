import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { findCoupon } from "@/lib/app/pricing";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const { data: row } = await adminDb().from("stores").select("id,config").eq("slug", u.searchParams.get("slug") ?? "").maybeSingle();
  const code=String(u.searchParams.get("cod")||"").trim().toUpperCase();
  if(row&&/^MPX[A-F0-9]{16}$/.test(code)){
    const {data:r}=await adminDb().from("mp_rewards").select("amount").eq("store_id",row.id).eq("code",code).is("used_by",null).maybeSingle();
    return NextResponse.json({cupom:r?{on:true,cod:code,v:r.amount,tipo:"valor",min:r.amount+1}:null});
  }
  const c = row?.config ? findCoupon(row.config, u.searchParams.get("cod") ?? "") : null;
  return NextResponse.json({ cupom: c ? { ...c, usos: 0 } : null });
}
