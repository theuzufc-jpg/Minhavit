import { NextResponse } from "next/server";
import { createHmac } from "crypto";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mpConfigured, oauthUrl } from "@/lib/mp";

export async function GET() {
  try {
    const { store } = await requireStore();
    if (!mpConfigured()) throw new HttpError(400, "Mercado Pago ainda não está ativo no MINHAVIT.");
    if (!store.fee_accepted_at) throw new HttpError(400, "Aceite a taxa de R$ 0,49 por pedido online antes de conectar.");
    const payload = `${store.id}.${Date.now()}`;
    const sig = createHmac("sha256", process.env.MP_CLIENT_SECRET!).update(payload).digest("base64url").slice(0, 22);
    return NextResponse.redirect(oauthUrl(`${payload}.${sig}`));
  } catch (e) { return errorResponse(e); }
}
