import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { kmRota } from "@/lib/rota";

export const dynamic = "force-dynamic";
// Checkout: distância pelas ruas da loja até o cliente
export async function GET(req: Request) {
  const u = new URL(req.url), lat = Number(u.searchParams.get("lat")), lng = Number(u.searchParams.get("lng"));
  if (!isFinite(lat) || !isFinite(lng)) return NextResponse.json({ km: null });
  const { data: row } = await adminDb().from("stores").select("config").eq("slug", String(u.searchParams.get("slug") || "")).maybeSingle();
  const g = row?.config?.geo;
  if (!g || typeof g.lat !== "number") return NextResponse.json({ km: null });
  return NextResponse.json({ km: await kmRota(g, { lat, lng }) });
}
