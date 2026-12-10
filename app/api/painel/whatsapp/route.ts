/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { encryptWhatsappToken, whatsappCryptoConfigured } from "@/lib/whatsapp/crypto";
import { normalizePhone } from "@/lib/whatsapp/rules";
import { DEFAULT_SETTINGS, normalizeSettings, publicConnection } from "@/lib/whatsapp/server";

/**
 * Configuração da automação de WhatsApp da loja logada.
 * Nunca devolve o token: só `hasToken`. O token recebido é criptografado
 * no servidor (WHATSAPP_TOKEN_KEY) antes de ir para o banco.
 */
export async function GET() {
  try {
    const { store, db } = await requireStore();
    const { data, error } = await db.from("whatsapp_connections").select("*").eq("store_id", store.id).maybeSingle();
    if (error) throw new HttpError(503, "Automação de WhatsApp ainda não ativada no banco (migration pendente).");
    return NextResponse.json({
      connection: publicConnection(data),
      defaults: DEFAULT_SETTINGS,
      cryptoConfigured: whatsappCryptoConfigured(),
      webhookPath: "/api/whatsapp/webhook",
    });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PUT(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json().catch(() => ({}));
    const { data: current, error: readError } = await db.from("whatsapp_connections").select("*").eq("store_id", store.id).maybeSingle();
    if (readError) throw new HttpError(503, "Automação de WhatsApp ainda não ativada no banco (migration pendente).");

    const phoneNumberId = String(b.phoneNumberId ?? current?.phone_number_id ?? "").replace(/\D/g, "").slice(0, 32);
    if (!phoneNumberId) throw new HttpError(400, "Informe o Phone Number ID da Meta.");
    const wabaId = String(b.wabaId ?? current?.waba_id ?? "").replace(/\D/g, "").slice(0, 32) || null;
    const display = normalizePhone(b.displayPhoneNumber ?? current?.display_phone_number) || null;

    let tokenEnc = current?.access_token_enc || null;
    const token = typeof b.accessToken === "string" ? b.accessToken.trim() : "";
    if (token) {
      if (!whatsappCryptoConfigured()) throw new HttpError(503, "Servidor sem WHATSAPP_TOKEN_KEY: não é seguro guardar o token.");
      tokenEnc = encryptWhatsappToken(token);
    }
    const active = typeof b.active === "boolean" ? b.active : !!current?.active;
    if (active && !tokenEnc) throw new HttpError(400, "Informe o token da Meta antes de ativar a automação.");

    const settings = normalizeSettings({ ...(current?.settings || {}), ...(b.settings || {}) });
    const row = {
      store_id: store.id,
      phone_number_id: phoneNumberId,
      waba_id: wabaId,
      display_phone_number: display,
      access_token_enc: tokenEnc,
      active,
      settings,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await db.from("whatsapp_connections")
      .upsert(row, { onConflict: "store_id" }).select("*").single();
    if (error) {
      if (error.code === "23505") throw new HttpError(409, "Este Phone Number ID já está ligado a outra loja.");
      throw error;
    }
    return NextResponse.json({ connection: publicConnection(data) });
  } catch (e) {
    return errorResponse(e);
  }
}

export const PATCH = PUT;

export async function DELETE() {
  try {
    const { store, db } = await requireStore();
    const { error } = await db.from("whatsapp_connections")
      .update({ active: false, access_token_enc: null, updated_at: new Date().toISOString() })
      .eq("store_id", store.id);
    if (error) throw new HttpError(503, "Automação de WhatsApp ainda não ativada no banco (migration pendente).");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
