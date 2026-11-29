import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Entrar | MINHAVIT" };

export default async function EntrarPage({ searchParams }: { searchParams: Promise<{ criar?: string }> }) {
  const sp = await searchParams;
  return (
    <main className="page" style={{ paddingTop: 40 }}>
      <a href="/" className="brand">MINHAVIT</a>
      <LoginForm initial={sp.criar ? "criar" : "entrar"} />
    </main>
  );
}
