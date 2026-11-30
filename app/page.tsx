import Link from "next/link";

const FEATS = [
  ["Loja pronta em 2 minutos", "Escolha um dos 495 modelos (incluindo o novo Estilo App, igual aos apps de delivery), coloque suas fotos e preços. Funciona para cardápio e para loja de produtos."],
  ["Pix em qualquer banco", "O cliente vê o QR Code com o valor certinho. Manda o comprovante e o app confere sozinho."],
  ["Pedidos organizados", "Todo pedido chega no painel com aviso sonoro, endereço e forma de pagamento. Imprime e manda status no WhatsApp."],
  ["Caixa, estoque e relatórios", "Abra e feche o caixa, controle o estoque e veja quanto vendeu no dia e no mês. Baixe a planilha."],
  ["Monte seu pedido com fotos", "O cliente monta o açaí, o lanche ou o combo vendo a foto de cada opção. São mais de 200 fotos reais prontas de frutas, caldas, crocantes, lanches e bebidas."],
  ["Pedido de balcão também", "Lance pedidos do telefone, do WhatsApp ou do balcão. Fica tudo no mesmo lugar."],
  ["Sem taxa por venda no Pix", "Com Pix na sua chave você não paga nada por pedido. O dinheiro cai direto na sua conta."],
];
const PLANS = [
  ["Grátis", "R$ 0", "Até 15 produtos, pedidos ilimitados, Pix na chave."],
  ["Essencial", "R$ 29,90/mês", "Até 200 produtos, caixa do dia, relatórios e estoque."],
  ["Profissional", "R$ 59,90/mês", "Produtos ilimitados, tudo do Essencial e suporte prioritário."],
];

export default function Home() {
  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: "20px 18px 60px" }}>
      <header className="row" style={{ justifyContent: "space-between" }}>
        <span className="brand">MINHA<span style={{ color: "var(--ink)" }}>VIT</span></span>
        <Link href="/entrar" className="btnO" style={{ minHeight: 40 }}>Entrar</Link>
      </header>
      <section style={{ padding: "44px 0 28px" }}>
        <h1 style={{ fontSize: "clamp(34px, 8vw, 58px)", lineHeight: 1.02, letterSpacing: "-0.035em", margin: "0 0 14px" }}>
          Sua loja e seu cardápio no link. <span style={{ color: "var(--primary)" }}>O dinheiro direto na sua conta.</span>
        </h1>
        <p className="muted" style={{ fontSize: 18, maxWidth: 620, margin: "0 0 22px" }}>
          Monte sua vitrine, coloque o link no Instagram e no WhatsApp e receba os pedidos organizados num painel só, pelo celular.
        </p>
        <div className="row">
          <Link className="btnP" href="/entrar?criar=1">Criar minha loja grátis</Link>
          <a className="btnO" href="/loja/acai-da-praca" target="_blank" rel="noreferrer">Ver loja de exemplo</a>
        </div>
      </section>
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        {FEATS.map(([t, d]) => <div key={t} className="card"><b style={{ fontSize: 17 }}>{t}</b><p className="muted" style={{ margin: "6px 0 0" }}>{d}</p></div>)}
      </section>
      <section style={{ padding: "40px 0 10px" }}>
        <h2 style={{ fontSize: 30, letterSpacing: "-0.02em", margin: "0 0 14px" }}>Planos</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
          {PLANS.map(([n, p, d], i) => <div key={n} className="card" style={i === 1 ? { borderColor: "var(--primary)", borderWidth: 2 } : undefined}><b>{n}</b><div className="big">{p}</div><p className="muted" style={{ margin: 0 }}>{d}</p></div>)}
        </div>
        <p className="muted" style={{ fontSize: 14 }}>Pix na sua chave, dinheiro e cartão na entrega: sem taxa por pedido. Mercado Pago automático (em breve): taxa do Mercado Pago + R$ 0,49 por pedido online acima de R$ 20.</p>
      </section>
      <footer className="muted" style={{ paddingTop: 30, fontSize: 13 }}>MINHAVIT · feito na Bahia</footer>
    </main>
  );
}
