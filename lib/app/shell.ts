import "server-only";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const V = "89ops"; // muda para forçar o navegador a baixar os arquivos novos

/** Página HTML que roda o app MINHAVIT (o mesmo do protótipo) com dados reais. */
export function appShell(o: { title: string; desc?: string; image?: string | null; mode: "painel" | "loja" | "pedido"; data: unknown; hash: string; noindex?: boolean; demo?: boolean }) {
  const json = JSON.stringify(o.data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const css = ["base", "v2", "v3", "v4", "v5", "v6", "v7", "v8", "v9", "real", "limpo", "vj", "fin", "fix30", "modelos", "joia2", "montar", "estilos", "mix", "meus-pedidos", "frete-gratis", "marketing", "cardapio3d", "operacao", "table-session", "niche-hub", "item-hours", "product-sheet-niche", "media-controls", "cookies-notice", "desktop", "max-editor", "biblioteca3d", "max-visual", "scene-entry", "scene-bridge", "mobile-org","turno"].map((f) => `<link rel="stylesheet" href="/app/${f}.css?v=${V}">`).join("");
  const js = ["data", "data2", "real-pre", "core", "loja", "painel", "main", "v2", "v3", "v4", "v5", "v6", "ing", "v7", "v8", "v9", "joia", "apar", "ent", "onb", "opc", "real", "drv", "msgs", "lojas", "mesa", "imp", "nicho", "limpo", "vj", "teste", "fin", "max-presets", "scene-presets", ...(o.mode === "painel" ? ["max-catalog"] : []), "montar", "joia2", "estilos", "mix", "modelos", "fix30", "tipo", "meus-pedidos", "frete-gratis", "marketing", "cardapio3d", "operacao", "focus-cardapio", "currency-input", "table-session", "niche-catalog", "niche-hub", "item-hours", "product-sheet-niche", "media-controls", "cookies-notice", "desktop", "biblioteca3d", "max-visual", "studio-art", "scene-patterns", "scene-entry", "scene-bridge", "review-google", "mobile-org","turno"].map((f) => `<script src="/app/${f}.js?v=${V}"></script>`).join("") + `<script src="/mvmap.js?v=${V}" defer></script>`;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>${o.desc ? `<meta name="description" content="${esc(o.desc)}"><meta property="og:description" content="${esc(o.desc)}">` : ""}
<meta property="og:title" content="${esc(o.title)}">${o.image ? `<meta property="og:image" content="${esc(o.image)}">` : ""}${o.noindex ? '<meta name="robots" content="noindex">' : ""}
<meta name="theme-color" content="#1D3FE0"><link rel="icon" href="data:,">${o.mode === "painel" ? '<link rel="manifest" href="/painel.webmanifest"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mypeddi">' : ""}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;600;700&family=Archivo:wght@400;600;800;900&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Space+Grotesk:wght@500;700&family=Baloo+2:wght@600;800&family=Bebas+Neue&family=DM+Serif+Display&family=Pacifico&family=Outfit:wght@400;600;800&display=swap">
${css}</head><body><div id="app"></div><div id="ov"></div>
<script>window.MV_IS_DEMO=${Boolean(o.demo)};window.MV_MODE=${JSON.stringify(o.mode)};window.MV_MBX=${JSON.stringify(process.env.MAPBOX_TOKEN || "")};window.MV_ASSET_ORIGIN=${JSON.stringify(process.env.NEXT_PUBLIC_SUPABASE_URL || "")};window.MV_REAL=${json};if(location.hash!==${JSON.stringify(o.hash)}&&!(window.MV_MODE==="painel"&&location.hash))history.replaceState(null,"",location.pathname+location.search+${JSON.stringify(o.hash)});</script>
<script type="module" src="/vendor/model-viewer.min.js?v=${V}"></script>${js}</body></html>`;
}

export const html = (body: string, status = 200) => new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });

