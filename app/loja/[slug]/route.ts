import { storefront } from "@/lib/app/storefront";
import { adminDb } from "@/lib/admin";
import { configFromColumns, publicConfig, withServerFields } from "@/lib/app/store";
import { appShell, html } from "@/lib/app/shell";
import { validTable } from "@/lib/app/tableSessions";
import { lojaAtiva } from "@/lib/app/plano";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = adminDb();
  const { data: row } = await db.from("stores").select("*").eq("slug", slug).maybeSingle();
  if (!row) return html(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Loja não encontrada</title></head><body style="font-family:system-ui;padding:40px;text-align:center"><h1>Loja não encontrada</h1><p>Confira o link com a loja.</p><a href="/">Mypeddi</a></body></html>`, 404);
  if (!lojaAtiva(row)) return html(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Loja indisponível</title></head><body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#F5F6F8;color:#111827;display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box"><div style="max-width:420px;text-align:center;background:#fff;border-radius:24px;padding:32px 24px;box-shadow:0 10px 30px rgba(0,0,0,.06)"><div style="font-size:44px">🔒</div><h1 style="font-size:22px;margin:10px 0 8px">Loja indisponível no momento</h1><p style="color:#5B6478;line-height:1.5;margin:0">Esta loja não está recebendo pedidos agora. Volte mais tarde ou fale direto com a loja.</p></div></body></html>`, 200);
  let cfg = row.config;
  if (!cfg) {
    const { data: prods } = await db.from("products").select("*").eq("store_id", row.id).eq("is_active", true).order("sort_order");
    cfg = configFromColumns(row, prods ?? []);
  }
  const pub = publicConfig(withServerFields(cfg, row));
  const u = new URL(req.url);
  const mesa = validTable(cfg,u.searchParams.get("mesa")) || 0;
  const img = pub.banner?.img || pub.logo?.img || pub.prods?.find((p: { img?: string }) => p.img && !p.img.startsWith("svg:") && !p.img.startsWith("ing:"))?.img || null;
  const abs = img ? (img.startsWith("http") ? img : `${u.origin}/app/${img.replace(/^\/?(app\/)?/, "")}`) : null;
  return html(appShell({ title: `${pub.nome} | Mypeddi`, desc: pub.bio || `Peça pelo link da ${pub.nome}.`, image: abs, mode: "loja", data: { studio:await storefront(db,row.id),store: pub, mesa, balcao: u.searchParams.get("balcao") === "1" }, hash: "#loja" }));
}
