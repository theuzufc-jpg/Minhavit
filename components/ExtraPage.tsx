import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { currentUser } from "@/lib/supabase-server";

/** Telas extras do painel (caixa, extrato, dono) com o mesmo topo do app. */
export default async function ExtraPage({ children }: { children: ReactNode }) {
  if (!(await currentUser())) redirect("/entrar");
  return (
    <div className="pn" style={{ paddingBottom: 30 }}>
      <div className="pnTop"><div className="in"><a href="/painel#painel" className="brand"><img src="/logo.svg" width="25" height="19" alt="" /> Mypeddi</a><a className="pill" href="/painel#painel">← Voltar ao painel</a></div></div>
      <div className="pnBody">{children}</div>
    </div>
  );
}
