import { adminDb } from "@/lib/admin";
import { configFromColumns, publicConfig, withServerFields } from "@/lib/app/store";
import { appShell, html } from "@/lib/app/shell";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = adminDb();
  const { data: row } = await db.from("stores").select("*").eq("slug", slug).maybeSingle();
  if (!row) return html(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Loja não encontrada</title></head><body style="font-family:system-ui;padding:40px;text-align:center"><h1>Loja não encontrada</h1><p>Confira o link com a loja.</p><a href="/">MINHAVIT</a></body></html>`, 404);
  let cfg = row.config;
  if (!cfg) {
    const { data: prods } = await db.from("products").select("*").eq("store_id", row.id).eq("is_active", true).order("sort_order");
    cfg = configFromColumns(row, prods ?? []);
  }
  const pub = publicConfig(withServerFields(cfg, row));
  const u = new URL(req.url);
  const mesa = Math.max(0, Math.min(99, Math.floor(Number(u.searchParams.get("mesa")) || 0)));
  const img = pub.banner?.img || pub.logo?.img || pub.prods?.find((p: { img?: string }) => p.img && !p.img.startsWith("svg:") && !p.img.startsWith("ing:"))?.img || null;
  const abs = img ? (img.startsWith("http") ? img : `${u.origin}/app/${img.replace(/^\/?(app\/)?/, "")}`) : null;
  return html(appShell({ title: `${pub.nome} | MINHAVIT`, desc: pub.bio || `Peça pelo link da ${pub.nome}.`, image: abs, mode: "loja", data: { store: pub, mesa, balcao: u.searchParams.get("balcao") === "1" }, hash: "#loja" }));
}
