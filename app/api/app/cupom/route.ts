import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { recursosEssencial } from "@/lib/app/plano";
import { findCoupon } from "@/lib/app/pricing";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const { data: row } = await adminDb().from("stores").select("config,created_at,plan,plan_paid_until").eq("slug", u.searchParams.get("slug") ?? "").maybeSingle();
  const c = row?.config && recursosEssencial(row) ? findCoupon(row.config, u.searchParams.get("cod") ?? "") : null;
  return NextResponse.json({ cupom: c ? { ...c, usos: 0 } : null });
}
