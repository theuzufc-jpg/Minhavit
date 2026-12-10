import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { processOutbox } from "@/lib/whatsapp/server";

/**
 * Processa a fila de mensagens do WhatsApp (retries e follow-ups agendados).
 * Protegido por CRON_SECRET. Chame a cada 5–10 minutos (Vercel Cron em plano
 * que permita, ou um cron externo) com: Authorization: Bearer <CRON_SECRET>
 */
async function run(req: Request) {
  const sec = process.env.CRON_SECRET;
  if (!sec || req.headers.get("authorization") !== `Bearer ${sec}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  try {
    const result = await processOutbox(adminDb(), { limit: 50 });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("cron whatsapp", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export const GET = run;
export const POST = run;
