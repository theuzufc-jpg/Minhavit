/* eslint-disable @typescript-eslint/no-explicit-any */
import EXEMPLOS from "@/lib/exemplos.json";
import ESTUDIO from "@/lib/exemplosStudio.json";
import { demoSlug } from "@/lib/app/exemplo-slugs";
import { THEMES } from "@/lib/themes";
import { appShell, html } from "@/lib/app/shell";

export const dynamic = "force-dynamic";

const ICON: Record<string, string> = { "Açaíteria": "tigela", Hamburgueria: "chama", Pizzaria: "pizza", Confeitaria: "bolo", Sorveteria: "casquinha", "Lanchonete e café": "xicara", "Adega e conveniência": "taca", Moda: "camisa", Semijoias: "diamante" };


/** Loja de exemplo completa, com fotos, para quem quer conhecer o MINHAVIT antes de criar a sua. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = demoSlug((await params).slug);
  const estudio = (ESTUDIO as any[]).find((s) => s.slug === slug);
  const base = estudio ?? (EXEMPLOS as any[]).find((s) => s.slug === slug);
  if (!base) return html('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Exemplo não encontrado | Mypeddi</title><body style="font-family:system-ui;max-width:34rem;margin:3rem auto;padding:1rem"><h1>Cardápio de exemplo não encontrado</h1><p>Este link pode ter mudado. Selecione uma das lojas disponíveis.</p><a href="/#tipos">Ver cardápios de exemplo</a></body></html>', 404);
  const s = JSON.parse(JSON.stringify(base));
  if(estudio){
    const origem=({ "estudio-hamburgueria":"brasa-smash","estudio-pizzaria":"forno-napoli","estudio-acai":"acai-da-vila","estudio-sushi":"brasa-smash"} as Record<string,string>)[slug];
    const catalogo=(EXEMPLOS as any[]).find(x=>x.slug===origem);
    if(catalogo){
      const nomes=new Set(s.prods.map((x:any)=>x.n.toLowerCase()));
      const novos=catalogo.prods.filter((x:any)=>!nomes.has(x.n.toLowerCase())&&(slug!=="estudio-sushi"||/refrigerante|suco|água|guaraná/i.test(x.n)));
      s.cats.push(...catalogo.cats.filter((c:any)=>novos.some((x:any)=>x.cat===c.id)).map((c:any)=>({...c,id:"extra-"+c.id})));
      s.prods.push(...novos.map((x:any)=>({...x,cat:"extra-"+x.cat,id:"extra-"+x.id})));
      s.bio=s.bio.replace(" Só burgers."," Combos, porções e bebidas.");
    }
  }
  const th = THEMES[s.template]; if (th && !estudio) s.pal = { ...th.pal };
  if (!estudio) s.logo = { ...s.logo, icone: ICON[s.segmento] ?? s.logo?.icone };
  const q = new URL(req.url).searchParams, minha = q.get("minha") === "1";
  if (minha) {
    const clean = (v: string | null, n: number) => (v ?? "").replace(/[<>"`\u0000-\u001f]/g, "").trim().slice(0, n);
    const nome = clean(q.get("nome"), 40), cidade = clean(q.get("cidade"), 40), cor = q.get("cor") ?? "";
    if (nome) { s.nome = nome; s.bio = `Peça online na ${nome}. Escolha, pague no Pix e acompanhe pelo celular.`; }
    if (cidade) s.cidade = cidade;
    if (/^#[0-9a-fA-F]{6}$/.test(cor)) s.pal = { ...(s.pal || {}), p: cor };
  }
  const page = appShell({ title: `${s.nome} · ${minha ? "prévia" : "loja de exemplo"} | Mypeddi`, desc: s.bio, mode: "loja", data: { store: s, mesa: 0, balcao: false }, hash: "#loja", demo: true, noindex: minha });
  if (!minha) return html(page);
  // Logo escolhida na demonstração: fica só neste aparelho (sessionStorage), nunca é enviada ao servidor.
  const logo = `<script>try{var l=sessionStorage.getItem("mp-demo-logo");if(l&&/^data:image\\/(png|jpeg|webp);base64,/.test(l))window.MV_REAL.store.logo={img:l};}catch(e){}</script>`;
  const bar = `<style>#mv-cookies-notice{bottom:calc(84px + env(safe-area-inset-bottom))!important}</style><div id="mp-demo-bar" style="position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 14px;border-radius:16px;background:#0f1630;color:#fff;font:600 13px/1.3 system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.35)"><span style="flex:1">Prévia da sua loja na Mypeddi. Gostou?</span><a href="/entrar?criar=1" style="background:#1d3fe0;color:#fff;text-decoration:none;padding:10px 14px;border-radius:11px;font-weight:800;white-space:nowrap">Criar a minha</a><a href="/demonstracao" aria-label="Mudar a prévia" style="color:#c7d2fe;text-decoration:none;padding:6px">Mudar</a></div>`;
  return html(page.replace('<script src="/app/data.js', logo + '<script src="/app/data.js').replace("</body>", bar + "</body>"));
}
