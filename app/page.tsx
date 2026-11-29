export default function Home() {
  return (
    <main className="page" style={{ paddingTop: 48 }}>
      <strong style={{ color: "var(--primary)", fontSize: 22, letterSpacing: "-0.02em" }}>MINHAVIT</strong>
      <h1 style={{ fontSize: 40, lineHeight: 1.05, letterSpacing: "-0.03em", margin: "8px 0" }}>
        Sua loja e seu cardápio no link. <span style={{ color: "var(--primary)" }}>O dinheiro direto na sua conta.</span>
      </h1>
      <p className="muted" style={{ fontSize: 17 }}>
        Monte sua vitrine em 2 minutos, coloque o link no Instagram e no WhatsApp e receba pedidos organizados num painel só.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <a className="btnP" href="/loja/acai-da-praca">Ver loja de exemplo</a>
      </div>
      <p className="muted">Nova versão em construção.</p>
    </main>
  );
}
