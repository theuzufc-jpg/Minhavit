import { NextResponse } from "next/server";
import { CK, centralSession, keyOk } from "@/lib/central";

export const dynamic = "force-dynamic";
const page = (error = false) => new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Central MINHAVIT</title></head><body style="font-family:system-ui;max-width:420px;margin:12vh auto;padding:24px"><h1>Central MINHAVIT</h1><form method="post"><label>Chave de acesso<input type="password" name="key" autocomplete="off" required style="display:block;width:100%;padding:14px;margin:12px 0;box-sizing:border-box"></label><button style="padding:14px;width:100%">Entrar</button></form>${error ? "<p>Chave inválida.</p>" : ""}</body></html>`, { status: error ? 401 : 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex" } });

export function GET() { return page(); }

export async function POST(req: Request) {
  if (req.headers.get("origin") !== new URL(req.url).origin) return page(true);
  const form = await req.formData();
  if (!keyOk(String(form.get("key") || ""))) return page(true);
  const res = NextResponse.redirect(new URL("/central", req.url), 303);
  res.cookies.set(CK, centralSession(), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 12 * 60 * 60 });
  res.headers.set("referrer-policy", "no-referrer");
  return res;
}
