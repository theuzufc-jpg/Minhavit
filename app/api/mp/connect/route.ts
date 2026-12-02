import { NextResponse } from "next/server";
import { createHmac } from "crypto";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mpConfigured, oauthUrl } from "@/lib/mp";
import { mutateConfig } from "@/lib/app/mutateConfig";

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

// Desconectar a conta Mercado Pago da loja
export async function DELETE() {
  try {
    const { store, db } = await requireStore();
    await mutateConfig(db, store.id, (cfg) => {
      if (cfg.receb) { cfg.receb.mpOk = false; if (cfg.receb.modo === "mp") cfg.receb.modo = "chave"; }
      return cfg;
    }, { mp_access_token_enc: null, mp_refresh_token_enc: null, mp_user_id: null, mp_token_expires_at: null, receive_mode: store.pix_key ? "pix_key" : "none" });
    return NextResponse.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
