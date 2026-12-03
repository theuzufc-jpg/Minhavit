import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { reqOk, dadosCentral, darDias, excluirConta } from "@/lib/central";
import { mutateConfig } from "@/lib/app/mutateConfig";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const no = () => NextResponse.json({ error: "Não encontrado" }, { status: 404 });
const err = (e: unknown) => NextResponse.json({ error: e instanceof Error ? e.message : "Erro" }, { status: 400 });

export async function GET(req: Request) {
  if (!reqOk(req)) return no();
  try { return NextResponse.json(await dadosCentral(adminDb()), { headers: { "cache-control": "no-store" } }); } catch (e) { return err(e); }
}
export async function POST(req: Request) {
  if (!reqOk(req) || req.headers.get("origin") !== new URL(req.url).origin) return no();
  try {
    const b = await req.json().catch(() => ({}));
    if (b.acao === "dias") { await darDias(adminDb(), Number(b.storeId), Number(b.dias)); return NextResponse.json({ ok: true }); }
    if (b.acao === "avaliacao_enviada") {
      const id = Number(b.storeId);
      if (!Number.isSafeInteger(id) || id <= 0) return err(new Error("Loja inválida."));
      await mutateConfig(adminDb(), id, (cfg) => {
        if (cfg.marketing?.reviewRequest?.status !== "pendente") throw new Error("Não há solicitação pendente.");
        cfg.marketing.reviewRequest = { ...cfg.marketing.reviewRequest, status: "enviado", sentAt: new Date().toISOString() };
        return cfg;
      });
      return NextResponse.json({ ok: true });
    }
    return err(new Error("Ação desconhecida."));
  } catch (e) { return err(e); }
}
export async function DELETE(req: Request) {
  if (!reqOk(req) || req.headers.get("origin") !== new URL(req.url).origin) return no();
  try {
    const b = await req.json().catch(() => ({}));
    if (!b.userId) return err(new Error("Conta não informada."));
    return NextResponse.json({ ok: true, lojas: await excluirConta(adminDb(), String(b.userId)) });
  } catch (e) { return err(e); }
}
