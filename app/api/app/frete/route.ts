import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { cotar, meOn } from "@/lib/melhorenvio";

// Cotação de frete real (Melhor Envio) para a vitrine.
export async function POST(req: Request) {
  try {
    const b = await req.json().catch(() => ({}));
    const slug = String(b.slug || "").slice(0, 80);
    const { data: row } = await adminDb().from("stores").select("slug, config").eq("slug", slug).maybeSingle();
    if (!row?.config || !meOn(row.config)) return NextResponse.json({ error: "Esta loja não calcula frete pelo Melhor Envio." }, { status: 400 });
    const qtd = Math.min(50, Math.max(1, Math.floor(Number(b.qtd) || 1)));
    const valor = Math.min(10_000_00, Math.max(0, Math.floor(Number(b.valor) || 0)));
    const qs = await cotar(row.config, row.slug, String(b.cep || ""), qtd, valor);
    if (!qs.length) return NextResponse.json({ error: "Nenhuma transportadora atende esse CEP. Confira o número." }, { status: 400 });
    return NextResponse.json({ qs });
  } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 400 }); }
}
