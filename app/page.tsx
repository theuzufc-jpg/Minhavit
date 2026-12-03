import type React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase-server";
import CAPAS from "@/lib/exemplosCapa.json";
import THEMES from "@/lib/themes.json";
import Calculadora from "./Calculadora";

const P: Record<string, string> = {
  moto: "M5 17a2 2 0 1 0 0 .1M19 17a2 2 0 1 0 0 .1M7 17h8l3-6h-4l-2-4H9M14 11l-2 6",
  bowl: "M3 11h18a9 9 0 0 1-18 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5",
  pix: "M12 3l9 9-9 9-9-9zM8 12l4 4 4-4-4-4z",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  tag: "M3 12V4h8l10 10-8 8zM7.5 7.5h.1",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2",
  phone: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2",
  check: "M5 12l5 5L20 7",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  arrow: "M5 12h14M13 6l6 6-6 6",
  wa: "M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2z",
};
const Logo = ({ s = 26, c = "#1d3fe0" }: { s?: number; c?: string }) => (
  <svg width={s} height={Math.round(s * 0.75)} viewBox="0 0 895 672" aria-hidden="true"><path fill={c} d="M0 62Q0 0 62 0H190Q215 0 235 20L440 222Q447 229 454 222L660 20Q680 0 705 0H833Q895 0 895 62V618Q895 672 843 672H568V455Q568 415 528 415H365Q325 415 325 455V672H52Q0 672 0 618Z" /></svg>
);
const I = ({ n, s = 22 }: { n: string; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>
);

const NICHOS = ["Moda", "Maquiagem", "Semijoias", "Perfumes", "Açaí", "Hamburgueria", "Pizzaria", "Confeitaria", "Cafeteria", "Marmitaria", "Artesanato", "Presentes"];
const STEPS = [
  ["Escolha Loja ou Delivery", "Diga o nome, o que você vende e a cidade. Sua página começa com cores e categorias sugeridas."],
  ["Coloque seus produtos", "Cadastre fotos, preços e opções. No Delivery, adicione complementos; na Loja, organize tamanhos e cores."],
  ["Divulgue o link", "Instagram, WhatsApp e Google. Os pedidos chegam no painel com aviso sonoro."],
];
const FEATS: [string, string, string, string?][] = [
  ["bowl", "Monte seu pedido com fotos", "Açaí, lanche, pizza ou combo. O cliente vê a foto de cada opção, busca na lista e o botão avisa o que falta escolher.", "big"],
  ["pix", "Pix direto na sua conta", "QR Code com o valor certinho. O dinheiro cai na hora, sem intermediário.", "dark"],
  ["pin", "Delivery e retirada", "Taxa por bairro, pedido mínimo e frete grátis acima de um valor."],
  ["bag", "Sua vitrine, sua marca", "Fotos grandes, categorias e modelos de cardápio para montar uma loja com a identidade do seu negócio."],
  ["tag", "Promoções e cupons", "Aba de promoções com desconto em %, cupons e fidelidade."],
  ["chart", "Caixa e relatórios", "Abra e feche o caixa, controle o estoque e veja quanto vendeu."],
  ["qr", "Pedido na mesa", "Um QR em cada mesa. O pedido chega com o número dela."],
  ["moto", "App do entregador", "O motoboy vê as entregas, abre o mapa, liga pro cliente e marca como entregue."],
  ];
const PLANS = [
  { n: "Teste grátis", p: "R$ 0", s: "por 18 dias", d: ["Cardápio digital completo", "Pedidos e Pix direto na sua conta", "Modelos de cardápio", "Até 15 produtos", "Sem cartão de crédito"] },
  { n: "Essencial", p: "R$ 39", s: "/mês", d: ["Produtos ilimitados", "Pedido na mesa com QR Code", "Mensagens prontas no WhatsApp", "Cupons, fidelidade e desconto no Pix", "Comanda impressa, relatórios e caixa", "App do entregador com 11 modelos"], top: true },
];
const FAQ = [
  ["Como funciona o teste grátis?", "Você usa a MINHAVIT por 18 dias sem pagar nada e sem cartão. Depois, assina o Essencial por R$ 39/mês no Pix para a loja continuar no ar. Se não assinar, a loja sai do ar, mas nada é apagado."],
  ["Preciso de CNPJ?", "Não. Dá para vender com CPF e receber no Pix da sua chave."],
  ["Vocês cobram por pedido?", "No Pix na sua chave, dinheiro e cartão na entrega: não. Com o Mercado Pago automático, só a taxa dele e R$ 0,49 por pedido online acima de R$ 20."],
  ["A MINHAVIT serve para quais negócios?", "A Loja atende moda, acessórios, beleza e outros produtos. O Delivery atende comida e bebida com cardápio, cozinha e entregador."],
  ["Posso trocar o modelo depois?", "Sim, quando quiser. Seus produtos e pedidos continuam iguais."],
  ["Como funciona o app do entregador?", "Em qualquer plano, até no teste grátis, você cria um link secreto e manda para o motoboy. Ele abre no celular, sem instalar nada, vê as entregas, abre o mapa e marca como entregue. No Essencial você escolhe entre vários modelos de tela."],
  ["O cliente precisa baixar aplicativo?", "Não. Ele abre o link no celular, escolhe e paga. Funciona em qualquer celular."],
];

type Capa = { slug: string; nome: string; segmento: string; bio: string; img: string; template: string };
type Theme = { nome: string; pal: { p: string; a: string; bg: string; tx: string } };

export default async function Home() {
  // Alguns navegadores móveis reabrem a raiz ao alternar o modo computador.
  // Quem já está logado volta direto ao painel, mantendo a tela de apresentação para visitantes.
  const sessionCookies = await cookies();
  if (sessionCookies.getAll().some((c) => c.name.startsWith("sb-")) && await currentUser()) redirect("/painel");
  const capas = CAPAS as Capa[];
  const templateCount = Object.keys(THEMES).length;
  const th = THEMES as unknown as Record<string, Theme>;
  const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  return (
    <main className="lx">
      <header className="lxTop">
        <div className="lxIn">
          <Link href="/" className="lxBrand"><Logo s={30} c="#3b63ff" />MINHAVIT</Link>
          <nav>
            <a href="#novidades">Novidades</a><a href="#exemplos">Exemplos</a><a href="#planos">Planos</a><a href="#duvidas">Dúvidas</a>
            <Link href="/entrar" className="lxGhost">Entrar</Link>
          </nav>
        </div>
      </header>

      <section className="lxHero">
        <div className="lxIn lxHeroG">
          <div className="lxHeroT">
            <span className="lxPill"><span className="lxLive" /> MinhaVit Loja + MinhaVit Delivery</span>
            <h1>Sua vitrine na internet. <em>Seu cliente escolhe e pede pelo link.</em></h1>
            <p>Venda roupas, acessórios ou comida em uma página com a sua marca. O cliente vê os produtos, monta a sacola e finaliza sem precisar pedir preço pelo WhatsApp.</p>
            <div className="lxCtas">
              <Link className="lxBtn" href="/entrar?criar=1">Testar 18 dias grátis <I n="arrow" s={18} /></Link>
              <a className="lxBtn2" href="#exemplos">Ver lojas prontas</a>
            </div>
            <ul className="lxTrust">
              <li><I n="check" s={16} /> Sem cartão</li><li><I n="check" s={16} /> Sem contrato</li><li><I n="check" s={16} /> Sem taxa no Pix</li>
            </ul>
          </div>
          <div className="lxStage" aria-label="Cardápio de exemplo funcionando">
            <div className="lxGlow" />
            <div className="lxPhone"><iframe src="/exemplo/cafe-esquina" title="Loja de exemplo Café da Esquina" loading="lazy" /></div>
            <div className="lxFloat f1"><span className="ic g"><I n="bell" s={18} /></span><div><b>Novo pedido #128</b><small>Cappuccino + croissant · R$ 21,90</small></div></div>
            <div className="lxFloat f2"><span className="ic t"><I n="pix" s={18} /></span><div><b>Pix recebido</b><small>R$ 21,90 na sua conta</small></div></div>
          </div>
        </div>
        <div className="lxNums lxIn">
          <div><b>{templateCount}</b><span>modelos de loja e cardápio</span></div>
          <div><b>340+</b><span>fotos reais prontas</span></div>
          <div><b>R$ 0</b><span>de comissão no Pix</span></div>
          <div><b>2 min</b><span>para começar a configurar</span></div>
        </div>
      </section>

      <div className="lxMarq" aria-hidden="true"><div>{[...NICHOS, ...NICHOS].map((n, i) => <span key={i}>{n}</span>)}</div></div>

      <section id="novidades" className="lxEditorial lxIn">
        <div className="lxEditorialMedia">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/minhavit-apresentacao.webp" alt="Empreendedora usando o cardápio digital em um tablet, ao lado dos pratos" loading="lazy" />
          <span className="lxEditorialCaption"><i /> Uma vitrine que acompanha seu negócio</span>
        </div>
        <div className="lxEditorialText">
          <span className="lxKick">Feita para o corre do dia a dia</span>
          <h2>Do primeiro clique ao pedido pronto.</h2>
          <p>Seu cliente escolhe pelo link. Você organiza o cardápio, acompanha os pedidos e cuida da entrega em um lugar só.</p>
          <div className="lxEditorialList">
            <div><span>01</span><div><b>Venda do seu jeito</b><small>Loja para produtos ou Delivery para comida, com opções e complementos.</small></div></div>
            <div><span>02</span><div><b>Pedidos sem confusão</b><small>Receba no painel e acompanhe o preparo, a retirada e a entrega.</small></div></div>
            <div><span>03</span><div><b>Uma marca que é sua</b><small>Escolha o visual, publique o link e divulgue onde seus clientes já estão.</small></div></div>
          </div>
          <Link className="lxEditorialLink" href="/entrar?criar=1">Criar minha vitrine <I n="arrow" s={18} /></Link>
        </div>
      </section>

      <section className="lxThreeD lxIn" aria-label="MinhaVit 3D em desenvolvimento">
        <div className="lxThreeDContent">
          <span className="lxThreeDKick"><span /> O PRÓXIMO CAPÍTULO · MINHAVIT 3D</span>
          <h2>Seus pratos vão sair do cardápio.</h2>
          <p>Estamos preparando a criação de modelos 3D dentro da MinhaVit para o cliente explorar a comida na tela e, em aparelhos compatíveis, visualizar no ambiente.</p>
          <div className="lxThreeDStatus">Em desenvolvimento <span>·</span> Lista de interesse no painel Delivery</div>
          <Link href="/entrar?criar=1" className="lxThreeDLink">Conhecer o MinhaVit Delivery <I n="arrow" s={18} /></Link>
          <small>A geração de 3D ainda não está disponível. Inscrição sem cobrança e sem promessa de data ou vaga.</small>
        </div>
        <div className="lxThreeDVisual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/minhavit-3d-pizza.webp" alt="Visualização conceitual de uma pizza na tela de um celular" loading="lazy" />
          <span>Uma prévia da experiência que estamos criando</span>
        </div>
      </section>

      <section id="exemplos" className="lxSec">
        <div className="lxIn">
          <span className="lxKick">Cardápios de exemplo</span>
          <h2>Entre numa loja pronta e teste como cliente</h2>
          <p className="lxSub">Cada uma usa um modelo diferente. Abra, monte um pedido e veja como o seu pode ficar.</p>
        </div>
        <div className="lxRail">
          {capas.map((c) => {
            const t = th[c.template];
            const pal = t?.pal || { p: "#1d3fe0", a: "#ffb800", bg: "#fff", tx: "#111" };
            return (
              <a key={c.slug} className="lxCard" href={`/exemplo/${c.slug}`} target="_blank" rel="noreferrer" style={{ ["--cp" as string]: pal.p, ["--ca" as string]: pal.a, ["--ct" as string]: lum(pal.p) > 0.62 ? "#111" : "#fff" } as React.CSSProperties}>
                <span className="lxCardI">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.img} alt="" loading="lazy" />
                  <span className="lxSeg">{c.segmento}</span>
                </span>
                <span className="lxCardB">
                  <b>{c.nome}</b>
                  <span>{c.bio}</span>
                  <span className="lxModel"><i style={{ background: pal.p }} /><i style={{ background: pal.a }} /><i style={{ background: pal.bg }} />Modelo {t?.nome || ""}</span>
                  <em>Abrir loja <I n="arrow" s={16} /></em>
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="lxSec lxDark">
        <div className="lxIn lxSplit">
          <div>
            <span className="lxKick">Faça a conta</span>
            <h2>Quanto os apps de entrega levam de você?</h2>
            <p className="lxSub">Os apps grandes ficam com uma parte de cada pedido. No seu link, o Pix vai inteiro para a sua conta. Use o iFood para ser encontrado e o seu link para quem já é cliente.</p>
          </div>
          <Calculadora />
        </div>
      </section>

      <section className="lxSec">
        <div className="lxIn">
          <span className="lxKick">Como funciona</span>
          <h2>Do zero ao primeiro pedido hoje</h2>
          <ol className="lxSteps">{STEPS.map(([t, d], i) => <li key={t}><span>{i + 1}</span><b>{t}</b><p>{d}</p></li>)}</ol>
        </div>
      </section>

      <section className="lxSec lxSoft">
        <div className="lxIn">
          <span className="lxKick">Recursos</span>
          <h2>O que os grandes apps têm, no seu link</h2>
          <div className="lxBento">{FEATS.map(([ic, t, d, k]) => <div key={t} className={"lxF" + (k ? " " + k : "")}><span className="lxFi"><I n={ic} /></span><b>{t}</b><p>{d}</p></div>)}</div>
        </div>
      </section>

      <section id="planos" className="lxSec">
        <div className="lxIn">
          <span className="lxKick">Planos</span>
          <h2>Dois planos. Sem pegadinha.</h2>
          <div className="lxPlans">
            {PLANS.map((p) => (
              <div key={p.n} className={"lxPlan" + (p.top ? " top" : "")}>
                {p.top && <span className="lxBadge">Tudo liberado</span>}
                <b>{p.n}</b>
                <div className="lxPrice">{p.p}<small>{p.s}</small></div>
                <ul>{p.d.map((x) => <li key={x}><I n="check" s={16} />{x}</li>)}</ul>
                <Link href="/entrar?criar=1" className={p.top ? "lxBtn" : "lxBtn2 lt"}>{p.n === "Teste grátis" ? "Testar 18 dias grátis" : "Escolher " + p.n}</Link>
              </div>
            ))}
          </div>
          <p className="lxNote">Pix na sua chave, dinheiro e cartão na entrega: sem taxa por pedido. Mercado Pago automático: taxa do Mercado Pago + R$ 0,49 por pedido online acima de R$ 20.</p>
        </div>
      </section>

      <section id="duvidas" className="lxSec lxSoft">
        <div className="lxIn lxFaqW">
          <span className="lxKick">Dúvidas</span>
          <h2>Perguntas frequentes</h2>
          <div className="lxFaq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className="lxIn">
        <div className="lxCta">
          <h2>Sua loja no ar ainda hoje</h2>
          <p>18 dias grátis. Sem cartão, sem contrato.</p>
          <Link className="lxBtn wh" href="/entrar?criar=1">Testar 18 dias grátis <I n="arrow" s={18} /></Link>
        </div>
      </section>
      <footer className="lxFoot"><span className="lxBrand sm"><Logo s={22} />MINHAVIT</span><span className="lxLegal"><a href="/termos">Termos</a><a href="/privacidade">Privacidade</a><a href="/suporte">Suporte</a></span><span>Feito na Bahia · © {new Date().getFullYear()}</span></footer>
    </main>
  );
}
