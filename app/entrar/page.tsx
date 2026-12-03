import LoginForm from "@/components/LoginForm";
import { currentUser } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

export const metadata = { title: "Entrar | MINHAVIT" };

export default async function EntrarPage({ searchParams }: { searchParams: Promise<{ criar?: string; erro?: string; next?: string }> }) {
  const sp = await searchParams;
  const next = sp.next === "/equipe" ? "/equipe" : "/painel";
  if (await currentUser()) redirect(next);
  return (
    <main className="page" style={{ paddingTop: 40 }}>
      <a href="/" className="brand">MINHAVIT</a>
      <LoginForm initial={sp.criar ? "criar" : "entrar"} erro={sp.erro ? String(sp.erro).slice(0, 160) : undefined} next={next} />
    </main>
  );
}
