import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { adminDb } from "@/lib/admin";
import { checkProof } from "@/lib/proofCheck";

export const maxDuration = 60;
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

// step "url": endereço para o cliente enviar o arquivo; step "done": registra e confere com IA
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const b = await req.json();
    const db = adminDb();
    const { data: o } = await db.from("orders").select("id, store_id, pay_method, pay_status, status, proof_url").eq("public_token", token).maybeSingle();
    if (!o) return fail("Pedido não encontrado", 404);
    if (o.pay_method !== "pix_chave") return fail("Este pedido não usa Pix na chave.");
    if (o.pay_status === "pago") return NextResponse.json({ verdict: "ok" });
    if (o.status === "cancelado") return fail("Este pedido foi cancelado.");
    if (b.step === "url") {
      const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" } as Record<string, string>)[String(b.contentType)];
      if (!ext) return fail("Envie foto (JPG/PNG) ou PDF do comprovante.");
      const path = `lojas/${o.store_id}/pedido-${o.id}-${randomBytes(4).toString("hex")}.${ext}`;
      const { data, error } = await db.storage.from("comprovantes").createSignedUploadUrl(path);
      if (error) throw error;
      return NextResponse.json({ path, token: data.token });
    }
    const path = String(b.path ?? "");
    if (!path.startsWith(`lojas/${o.store_id}/pedido-${o.id}-`)) return fail("Arquivo inválido.");
    await db.from("orders").update({ proof_url: path, pay_status: o.pay_status === "aguardando" || o.pay_status === "expirado" ? "comprovante_enviado" : o.pay_status }).eq("id", o.id);
    const pc = await checkProof(db, o.id);
    return NextResponse.json({ verdict: pc.verdict });
  } catch (e) { console.error(e); return fail(e instanceof Error ? e.message : "Erro", 500); }
}
