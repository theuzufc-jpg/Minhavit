import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { findCoupon } from "@/lib/app/pricing";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const { data: row } = await adminDb().from("stores").select("config").eq("slug", u.searchParams.get("slug") ?? "").maybeSingle();
  const c = row?.config ? findCoupon(row.config, u.searchParams.get("cod") ?? "") : null;
  return NextResponse.json({ cupom: c ? { ...c, usos: 0 } : null });
}
