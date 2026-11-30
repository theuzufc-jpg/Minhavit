import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";

export const dynamic = "force-dynamic";
const slugify = (s: string) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const RESERVED = new Set(["painel", "entrar", "loja", "pedido", "api", "app", "admin", "dono", "nova-senha", "img", "exemplo", "entregador", "caixa", "extrato"]);

// O link da loja está livre? (cadastro mostra "Link disponível!" na hora)
export async function GET(req: Request) {
  const want = slugify(new URL(req.url).searchParams.get("s") ?? "");
  if (want.length < 3) return NextResponse.json({ slug: want, ok: false, msg: "Use pelo menos 3 letras." });
  if (RESERVED.has(want)) return NextResponse.json({ slug: want, ok: false, msg: "Esse nome é reservado. Tente outro." });
  const { data } = await adminDb().from("stores").select("id").eq("slug", want).maybeSingle();
  return NextResponse.json({ slug: want, ok: !data, msg: data ? "Esse link já é de outra loja. Tente outro." : "Link disponível!" });
}
