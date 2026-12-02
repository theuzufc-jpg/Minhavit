import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { reqOk, dadosCentral, darDias, excluirConta } from "@/lib/central";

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
