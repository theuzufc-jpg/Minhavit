import LoginForm from "@/components/LoginForm";
import { currentUser } from "@/lib/supabase-server";
import Link from "next/link";

export const metadata = { title: "Entrar | MINHAVIT" };

export default async function EntrarPage({ searchParams }: { searchParams: Promise<{ criar?: string; erro?: string; next?: string }> }) {
  const sp = await searchParams;
  const next = sp.next === "/equipe" ? "/equipe" : "/painel";
  const signedIn = !!(await currentUser());
  return (
    <main className="page" style={{ paddingTop: 40 }}>
      <a href="/" className="brand">MINHAVIT</a>
      {signedIn && <p className="note" style={{ margin: "12px 0" }}>Você já está conectado. <Link href={next === "/equipe" ? "/equipe" : "/acesso"}>Voltar ao meu acesso</Link> ou entre com outra conta abaixo.</p>}
      <LoginForm initial={sp.criar ? "criar" : "entrar"} erro={sp.erro ? String(sp.erro).slice(0, 160) : undefined} next={next} />
    </main>
  );
}
