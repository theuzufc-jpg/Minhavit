import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { planoPago } from "@/lib/entregador";

// Cria (ou troca) o link secreto do app do entregador. Trocar o link desconecta o link antigo.
export async function POST() {
  try {
    const { store, db } = await requireStore();
    if (!planoPago(store)) throw new HttpError(403, "O app do entregador faz parte do plano Essencial.");
    const token = randomBytes(18).toString("base64url");
    const cfg = { ...(store.config || {}), drv: { token, criado: new Date().toISOString() } };
    const { error } = await db.from("stores").update({ config: cfg }).eq("id", store.id);
    if (error) throw error;
    return NextResponse.json({ token, slug: store.slug });
  } catch (e) { return errorResponse(e); }
}
