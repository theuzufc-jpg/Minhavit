import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { currentUser } from "@/lib/supabase-server";
import PanelShell from "@/components/painel/PanelShell";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel · MINHAVIT" };

export default async function PainelLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/entrar");
  return <PanelShell>{children}</PanelShell>;
}
