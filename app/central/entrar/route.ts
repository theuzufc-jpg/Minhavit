import { NextResponse } from "next/server";
import { CK, keyOk } from "@/lib/central";

export const dynamic = "force-dynamic";
// Abre a Central do dono: o link com a chave guarda um cookie no celular e leva para /central.
export async function GET(req: Request) {
  const u = new URL(req.url), k = u.searchParams.get("k");
  if (!keyOk(k)) return new Response("Não encontrado", { status: 404 });
  const r = NextResponse.redirect(new URL("/central", u.origin));
  r.cookies.set(CK, k!, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return r;
}
