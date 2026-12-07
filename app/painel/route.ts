import { NextResponse } from "next/server";
import { currentUser } from "@/lib/supabase-server";
import { panelData } from "@/lib/app/panelData";
import { appShell, html } from "@/lib/app/shell";
import { memberRows } from "@/lib/app/staff";
import { DEMO_IMGS } from "@/lib/app/demoImgs";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL("/entrar", req.url));
  const data = { ...(await panelData(user)), supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL, imgs: DEMO_IMGS, food3dAvailable: false };
  if (!data.store && new URL(req.url).searchParams.get("criar") !== "1") {
    const member = (await memberRows(user).catch(() => [])).length > 0;
    return NextResponse.redirect(new URL(member ? "/equipe" : "/acesso?escolher=1", req.url));
  }
  return html(appShell({ title: data.store ? `Painel · ${data.store.nome} | Mypeddi` : "Criar minha loja · Mypeddi", mode: "painel", data, hash: data.store ? "#painel" : "#cadastro", noindex: true }));
}
