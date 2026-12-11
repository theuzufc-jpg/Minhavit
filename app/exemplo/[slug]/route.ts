/* eslint-disable @typescript-eslint/no-explicit-any */
import EXEMPLOS from "@/lib/exemplos.json";
import ESTUDIO from "@/lib/exemplosStudio.json";
import { THEMES } from "@/lib/themes";
import { appShell, html } from "@/lib/app/shell";

export const dynamic = "force-dynamic";

const ICON: Record<string, string> = { "Açaíteria": "tigela", Hamburgueria: "chama", Pizzaria: "pizza", Confeitaria: "bolo", Sorveteria: "casquinha", "Lanchonete e café": "xicara", "Adega e conveniência": "taca", Moda: "camisa", Semijoias: "diamante" };


/** Loja de exemplo completa, com fotos, para quem quer conhecer o MINHAVIT antes de criar a sua. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const estudio = (ESTUDIO as any[]).find((s) => s.slug === slug);
  const base = estudio ?? (EXEMPLOS as any[]).find((s) => s.slug === slug);
  if (!base) return Response.redirect(new URL("/#exemplos", req.url), 302);
  const s = JSON.parse(JSON.stringify(base));
  const th = THEMES[s.template]; if (th && !estudio) s.pal = { ...th.pal };
  if (!estudio) s.logo = { ...s.logo, icone: ICON[s.segmento] ?? s.logo?.icone };
  return html(appShell({ title: `${s.nome} · loja de exemplo | Mypeddi`, desc: s.bio, mode: "loja", data: { store: s, mesa: 0, balcao: false }, hash: "#loja", demo: true }));
}
