import { NextResponse } from "next/server";
import { currentUser } from "@/lib/supabase-server";
import { panelData } from "@/lib/app/panelData";
import { appShell, html } from "@/lib/app/shell";
import { DEMO_IMGS } from "@/lib/app/demoImgs";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL("/entrar", req.url));
  const data = { ...(await panelData(user)), supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL, imgs: DEMO_IMGS, food3dAvailable: !!process.env.MESHY_API_KEY };
  return html(appShell({ title: data.store ? `Painel · ${data.store.nome}` : "Criar minha loja · MINHAVIT", mode: "painel", data, hash: data.store ? "#painel" : "#cadastro", noindex: true }));
}
