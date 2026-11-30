/* eslint-disable @typescript-eslint/no-explicit-any */
import { timingSafeEqual } from "crypto";
import { adminDb } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
// Página temporária para zerar o MINHAVIT (contas, lojas, pedidos e arquivos) antes dos testes de verdade.
const ok = (t: string | null) => { const k = process.env.ZERAR_TOKEN || ""; return !!k && !!t && t.length === k.length && timingSafeEqual(Buffer.from(t), Buffer.from(k)); };
const page = (b: string) => new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Zerar MINHAVIT</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#0B1020;color:#fff;min-height:100vh;display:grid;place-items:center;padding:20px}div{max-width:420px;width:100%}h1{font-size:26px;margin:0 0 10px}p,li{color:#C7CDE0;line-height:1.5}button{width:100%;min-height:56px;border:0;border-radius:16px;background:#DC2626;color:#fff;font-size:17px;font-weight:800;margin-top:16px}b{color:#fff}</style></head><body><div>${b}</div></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

async function counts(db: any) {
  const n = async (t: string) => (await db.from(t).select("*", { count: "exact", head: true })).count ?? 0;
  const { data: u } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  return { contas: u?.users?.length ?? 0, lojas: await n("stores"), pedidos: await n("orders"), produtos: await n("products") };
}
async function wipeBucket(db: any, bucket: string, prefix = ""): Promise<number> {
  let n = 0;
  for (let i = 0; i < 50; i++) {
    const { data } = await db.storage.from(bucket).list(prefix, { limit: 1000 });
    if (!data?.length) break;
    const files = data.filter((x: any) => x.id).map((x: any) => (prefix ? prefix + "/" : "") + x.name);
    for (const d of data.filter((x: any) => !x.id)) n += await wipeBucket(db, bucket, (prefix ? prefix + "/" : "") + d.name);
    if (files.length) { await db.storage.from(bucket).remove(files); n += files.length; }
    if (!files.length) break;
  }
  return n;
}

export async function GET(req: Request) {
  const t = new URL(req.url).searchParams.get("t");
  if (!ok(t)) return new Response("Não encontrado", { status: 404 });
  const c = await counts(adminDb());
  return page(`<h1>Zerar o MINHAVIT</h1><p>Isso apaga <b>tudo</b> e não tem volta:</p><ul><li><b>${c.contas}</b> contas</li><li><b>${c.lojas}</b> lojas</li><li><b>${c.pedidos}</b> pedidos</li><li><b>${c.produtos}</b> produtos antigos</li><li>Fotos e comprovantes enviados</li></ul><p>As lojas de exemplo da página inicial continuam.</p><form method="post"><input type="hidden" name="t" value="${t}"><button>Apagar tudo e começar do zero</button></form>`);
}

export async function POST(req: Request) {
  const f = await req.formData(); const t = String(f.get("t") || "");
  if (!ok(t)) return new Response("Não encontrado", { status: 404 });
  const db = adminDb(), log: string[] = [];
  const del = async (tb: string) => { const { error, count } = await db.from(tb).delete({ count: "exact" }).not("id", "is", null); log.push(tb + ": " + (error ? "erro " + error.message : (count ?? 0) + " apagados")); };
  for (const tb of ["cash_moves", "cash_sessions", "plan_payments", "orders", "products", "stores", "profiles"]) await del(tb);
  for (const b of ["comprovantes", "public"]) { try { log.push("arquivos " + b + ": " + (await wipeBucket(db, b))); } catch (e: any) { log.push("arquivos " + b + ": erro " + e?.message); } }
  let u = 0;
  for (let i = 0; i < 20; i++) {
    const { data } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const l = data?.users ?? []; if (!l.length) break;
    for (const x of l) { const r = await db.auth.admin.deleteUser(x.id); if (!r.error) u++; }
  }
  log.push("contas: " + u + " apagadas");
  const c = await counts(db);
  return page(`<h1>Pronto, MINHAVIT zerado</h1><p>Agora tem <b>${c.contas}</b> contas, <b>${c.lojas}</b> lojas e <b>${c.pedidos}</b> pedidos.</p><p style="font-size:13px">${log.join("<br>")}</p><p><a href="/entrar?criar=1" style="color:#93C5FD;font-weight:700">Criar uma conta nova →</a></p>`);
}
