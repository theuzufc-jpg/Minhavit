import Link from "next/link";
import CAPAS from "@/lib/exemplosCapa.json";

const STEPS = [
  ["1", "Crie em 2 minutos", "Diga o nome, o que você vende e a cidade. A loja já nasce com modelo, cores e cardápio ou catálogo de exemplo."],
  ["2", "Coloque seus produtos", "Foto do celular ou da nossa biblioteca com mais de 340 fotos reais prontas: comida, bebidas, roupas, beleza, pet, eletrônicos e casa."],
  ["3", "Divulgue o link", "Coloque no Instagram, no WhatsApp e no Google. Os pedidos chegam organizados no painel, com aviso sonoro."],
];
const FEATS = [
  ["🛵", "Delivery e retirada", "Taxa por bairro, pedido mínimo, frete grátis acima de um valor e o cliente calcula tudo antes de pedir."],
  ["🥤", "Monte seu pedido com fotos", "Açaí, lanche, pizza ou combo: o cliente vê a foto de cada opção, busca na lista e o botão avisa o que falta."],
  ["💸", "Pix direto na sua conta", "QR Code com o valor certinho. O cliente manda o comprovante e o app confere sozinho."],
  ["🛍️", "Loja de produtos completa", "Filtros, frete por CEP, tamanhos e cores, parcelamento e carrinho com barra de frete grátis."],
  ["📣", "Cupons, promoções e fidelidade", "Aba de promoções com desconto em %, cupons, cartão fidelidade e avaliações dos clientes."],
  ["📊", "Caixa, estoque e relatórios", "Abra e feche o caixa, controle o estoque e veja quanto vendeu no dia e no mês."],
  ["🧾", "Comanda e pedido na mesa", "Imprima a comanda e coloque um QR em cada mesa. O pedido chega com o número da mesa."],
  ["📱", "Tudo pelo celular", "Cadastre, edite e acompanhe os pedidos do celular. Sem instalar nada."],
];
const PLANS = [
  ["Grátis", "R$ 0", "Até 15 produtos, pedidos ilimitados, Pix na chave."],
  ["Essencial", "R$ 39/mês", "Até 200 produtos, caixa do dia, relatórios e estoque."],
  ["Profissional", "R$ 89/mês", "Produtos ilimitados, tudo do Essencial e suporte prioritário."],
];
const FAQ = [
  ["Preciso de CNPJ?", "Não. Dá para vender com CPF e receber no Pix da sua chave."],
  ["Vocês cobram por pedido?", "No Pix na sua chave, dinheiro e cartão na entrega: não. Com o Mercado Pago automático, só a taxa dele e R$ 0,49 por pedido online acima de R$ 20."],
  ["Serve para loja de roupas ou só para comida?", "Para os dois. São 566 modelos: cardápios de delivery e lojas de produtos (moda, beleza, semijoias, pet, tech, casa e mais)."],
  ["Posso trocar o modelo depois?", "Sim, quando quiser. Seus produtos e pedidos continuam iguais."],
];

export default function Home() {
  const capas = CAPAS as { slug: string; nome: string; segmento: string; bio: string; img: string }[];
  return (
    <main className="lp">
      <header className="lpTop">
        <span className="brand">MINHA<span style={{ color: "var(--ink)" }}>VIT</span></span>
        <nav><a href="#exemplos">Exemplos</a><a href="#planos">Planos</a><Link href="/entrar" className="btnO" style={{ minHeight: 40 }}>Entrar</Link></nav>
      </header>

      <section className="lpHero">
        <div>
          <span className="lpTag">Cardápio digital e loja virtual no link</span>
          <h1>Sua loja pronta hoje. <span>O dinheiro direto na sua conta.</span></h1>
          <p className="muted lpLead">Monte sua vitrine em 2 minutos, coloque o link no Instagram e no WhatsApp e receba os pedidos organizados num painel só, pelo celular. Sem taxa por venda no Pix.</p>
          <div className="row">
            <Link className="btnP" href="/entrar?criar=1">Criar minha loja grátis</Link>
            <a className="btnO" href="#exemplos">Ver lojas prontas</a>
          </div>
          <div className="lpNums"><div><b>566</b><span>modelos prontos</span></div><div><b>200+</b><span>fotos prontas</span></div><div><b>R$ 0</b><span>por pedido no Pix</span></div></div>
        </div>
        <div className="lpPhone" aria-label="Loja de exemplo funcionando">
          <iframe src="/exemplo/acai-da-vila" title="Loja de exemplo Açaí da Vila" loading="lazy" />
        </div>
      </section>

      <section id="exemplos" className="lpSec">
        <h2>Entre numa loja pronta e teste tudo</h2>
        <p className="muted">Lojas completas, com fotos, preços e montagem do pedido. Navegue como cliente e veja como fica a sua.</p>
        <div className="lpEx">
          {capas.map((c) => (
            <a key={c.slug} className="lpExC" href={`/exemplo/${c.slug}`} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt="" loading="lazy" />
              <div><small>{c.segmento}</small><b>{c.nome}</b><span>{c.bio}</span><i>Abrir loja →</i></div>
            </a>
          ))}
        </div>
      </section>

      <section className="lpSec">
        <h2>Como funciona</h2>
        <div className="lpSteps">{STEPS.map(([n, t, d]) => <div key={n} className="card"><span className="lpN">{n}</span><b>{t}</b><p className="muted">{d}</p></div>)}</div>
      </section>

      <section className="lpSec">
        <h2>Tudo o que os grandes apps têm, no seu link</h2>
        <div className="lpFeats">{FEATS.map(([e, t, d]) => <div key={t} className="card"><span className="lpE">{e}</span><b>{t}</b><p className="muted">{d}</p></div>)}</div>
      </section>

      <section id="planos" className="lpSec">
        <h2>Planos</h2>
        <div className="lpPlans">
          {PLANS.map(([n, p, d], i) => <div key={n} className="card" style={i === 1 ? { borderColor: "var(--primary)", borderWidth: 2 } : undefined}>{i === 1 && <span className="lpTag">Mais escolhido</span>}<b>{n}</b><div className="big">{p}</div><p className="muted" style={{ margin: 0 }}>{d}</p></div>)}
        </div>
        <p className="muted" style={{ fontSize: 14 }}>Pix na sua chave, dinheiro e cartão na entrega: sem taxa por pedido. Mercado Pago automático: taxa do Mercado Pago + R$ 0,49 por pedido online acima de R$ 20.</p>
      </section>

      <section className="lpSec">
        <h2>Perguntas frequentes</h2>
        <div className="lpFaq">{FAQ.map(([q, a]) => <details key={q} className="card"><summary>{q}</summary><p className="muted">{a}</p></details>)}</div>
      </section>

      <section className="lpCta">
        <h2>Sua loja no ar ainda hoje</h2>
        <p>Comece grátis. Sem cartão, sem contrato.</p>
        <Link className="btnP" href="/entrar?criar=1">Criar minha loja grátis</Link>
      </section>
      <footer className="muted" style={{ padding: "30px 0", fontSize: 13, textAlign: "center" }}>MINHAVIT · feito na Bahia</footer>
    </main>
  );
}
