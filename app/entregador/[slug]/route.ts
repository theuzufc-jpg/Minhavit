/* eslint-disable @typescript-eslint/no-explicit-any */
import { lojaAtiva, recursosEssencial } from "@/lib/app/plano";
import { adminDb } from "@/lib/admin";
import { drvTheme, findDriver } from "@/lib/entregador";

export const dynamic = "force-dynamic";

const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function aviso(titulo: string, txt: string) {
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,-apple-system,sans-serif;background:#0B1020;color:#fff;padding:24px;text-align:center}div{max-width:360px}h1{font-size:22px;margin:0 0 8px}p{color:#aab2c8;line-height:1.5;margin:0}</style></head><body><div><h1>${esc(titulo)}</h1><p>${esc(txt)}</p></div></body></html>`, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = new URL(req.url).searchParams.get("k");
  const { data: row } = await adminDb().from("stores").select("*").eq("slug", slug).maybeSingle();
  const me = row ? findDriver(row, k) : null;
  if (!row || !me) return aviso("Link inválido", "Esse link do entregador não funciona mais. Peça o link novo para a loja.");
  const cfg = row.config || {};
  if (!lojaAtiva(row)) return aviso("App pausado", "A loja está com o plano vencido. O app volta a funcionar quando a loja assinar o Essencial.");
  const t = drvTheme(recursosEssencial(row) ? cfg : { ...cfg, drvTheme: "padrao" });
  const nome = cfg.nome || row.name || "Loja";
  const logo = typeof cfg.logo?.img === "string" && /^https?:/.test(cfg.logo.img) ? cfg.logo.img : "";
  const boot = JSON.stringify({ slug, k, nome, me: me.nome, logo, ini: String(nome).trim().charAt(0).toUpperCase(), wa: String(cfg.whatsapp || row.whatsapp || "").replace(/\D/g, ""), cidade: cfg.cidade || row.city || "", mbx: process.env.MAPBOX_TOKEN || "" }).replace(/</g, "\\u003c");
  const v = "7";
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${esc(t.hd)}"><meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Entregas">
<title>Entregas · ${esc(nome)}</title>
<link rel="icon" href="/icon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/drv/app.css?v=${v}">
<style>:root{--dc:${t.dc};--on:${t.on};--hd:${t.hd};--bg:${t.bg};--sf:${t.sf};--tx:${t.tx};--mt:${t.mt};--ln:${t.ln}}</style>
</head><body><div id="app"></div><div id="ov"></div>
<script>window.DRV=${boot}</script><script src="/mvmap.js?v=${v}"></script><script src="/drv/app.js?v=${v}"></script></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
}
