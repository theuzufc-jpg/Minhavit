import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { sincronizar } from "@/lib/assinatura";

// Todo dia: confere as assinaturas no cartão e estende os planos cobrados (caso algum aviso do Mercado Pago se perca).
export async function GET(req: Request) {
  const sec = process.env.CRON_SECRET;
  if (!sec || req.headers.get("authorization") !== `Bearer ${sec}`) return NextResponse.json({ ok: false }, { status: 401 });
  const db = adminDb();
  const { data } = await db.from("stores").select("id").not("config->sub", "is", null).limit(500);
  let n = 0;
  for (const s of data ?? []) { try { await sincronizar(db, s.id); n++; } catch (e) { console.error("cron sub", s.id, e); } }
  return NextResponse.json({ ok: true, n });
}
