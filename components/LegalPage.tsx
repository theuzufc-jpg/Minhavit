export const WHATSAPP = "5575999233911";
export const CONTATO = "mypeddiweb@gmail.com";
export default function LegalPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <main className="page legal">
      <a href="/" className="brand">Mypeddi</a>
      <article className="card">
        <h1>{title}</h1>
        {updated && <p className="muted">Atualizado em {updated}</p>}
        {children}
      </article>
      <nav className="legalNav"><a href="/termos">Termos de uso</a><a href="/privacidade">Privacidade</a><a href="/suporte">Suporte</a></nav>
    </main>
  );
}
