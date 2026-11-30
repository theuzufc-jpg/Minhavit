/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";

export const dynamic = "force-dynamic";
// Encomendas: quantos pedidos já tem no dia e quais horários já foram pegos
export async function GET(req: Request) {
  const u = new URL(req.url), slug = String(u.searchParams.get("slug") || ""), data = String(u.searchParams.get("data") || "").slice(0, 10);
  const db = adminDb();
  const { data: row } = await db.from("stores").select("id").eq("slug", slug).maybeSingle();
  if (!row || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return NextResponse.json({ n: 0, horas: [] });
  const { data: l } = await db.from("orders").select("doc").eq("store_id", row.id).neq("status", "cancelado").gte("created_at", new Date(Date.now() - 120 * 864e5).toISOString()).limit(1000);
  const dia = (l ?? []).filter((o: any) => o.doc?.enc?.data === data && !o.doc?.cancelado);
  return NextResponse.json({ n: dia.length, horas: dia.map((o: any) => o.doc.enc.hora).filter(Boolean) });
}
