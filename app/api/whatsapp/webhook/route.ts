import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { verifyMetaSignature } from "@/lib/whatsapp/rules";
import { handleInboundValue, handleStatuses } from "@/lib/whatsapp/server";

/**
 * Webhook da WhatsApp Cloud API (Meta).
 * GET: verificação com WHATSAPP_VERIFY_TOKEN.
 * POST: mensagens/status. Se WHATSAPP_APP_SECRET estiver configurado,
 * a assinatura X-Hub-Signature-256 é obrigatória e validada.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token === expected && challenge) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return NextResponse.json({ ok: false }, { status: 403 });
}

export async function POST(req: Request) {
  const raw = await req.text();
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (secret && !verifyMetaSignature(raw, req.headers.get("x-hub-signature-256"), secret)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const db = adminDb();
    const entries = Array.isArray((body as { entry?: unknown[] })?.entry) ? (body as { entry: unknown[] }).entry : [];
    for (const entry of entries) {
      const changes = Array.isArray((entry as { changes?: unknown[] })?.changes) ? (entry as { changes: unknown[] }).changes : [];
      for (const change of changes) {
        const value = (change as { value?: unknown })?.value;
        if (!value) continue;
        await handleInboundValue(db, value);
        await handleStatuses(db, value);
      }
    }
  } catch (e) {
    // Responde 200 para a Meta não reenviar em loop; o erro fica no log/outbox.
    console.error("whatsapp webhook", e);
  }
  return NextResponse.json({ ok: true });
}
