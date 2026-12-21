import { PLAN_PRICES } from "@/lib/app/plano";

const mensal = (centavos: number) => (centavos / 100).toFixed(2).replace(".", ",");
const essencial = mensal(PLAN_PRICES.essencial);
const max = mensal(PLAN_PRICES.max);

export const homeMarkup = `
<a class="skip" href="#main">Ir ao conteúdo</a>
<header class="mpnav"><div class="wrap"><a class="brand" href="/"><img src="/logo.svg" width="32" height="24" alt=""> Mypeddi</a><nav id="links" aria-label="Principal"><a href="#cardapio">Cardápios</a><a href="#simular">Simular pedido</a><a href="#mypeddi-3d">Mypeddi 3D</a><a href="#planos">Planos</a><a href="#duvidas">Dúvidas</a></nav>__SESSION_LINK__<a class="btn short" href="/entrar?criar=1">Testar grátis <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a><button id="navtoggle" aria-label="Menu" aria-controls="links" aria-expanded="false"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div></header>

<main id="main">
<section class="start first">
 <div class="front"><div class="pitch">
 <p class="marker">MYPEDDI &nbsp; / &nbsp; DELIVERY + SALÃO</p>
 <h1>Seu cardápio.<br>Seu jeito de <em>vender.</em></h1>
 <p>O cliente monta o pedido pelo link ou pelo QR da mesa. Você recebe os detalhes na cozinha e acompanha cada etapa até a entrega.</p>
 <div class="pick"><a href="/demonstracao">Ver minha loja pronta ↗</a><a href="#simular">Simular pedido ↓</a></div>
 <small>18 dias grátis &nbsp; · &nbsp; Sem cartão &nbsp; · &nbsp; A partir de R$ ${essencial}/mês</small>
 </div><div class="plate">
 <div class="sun"></div>
 <img src="/apresentacao/duplo.webp" alt="Hambúrguer duplo com queijo" fetchpriority="high">
 <div class="receipt"><b>✓ &nbsp; Pedido #104</b><small>2 × Duplo com cheddar</small><span>Na cozinha</span></div>
 <a class="menuCard" href="/exemplo/estudio-hamburgueria">Abrir cardápio &nbsp; ↗</a>
 </div></div>
</section>
<section id="simular" class="journey">
 <div><p class="marker">PEDIDO DE TESTE</p><h2>Da sacola<br>à sua porta.</h2><p>Experimente os dois lados do balcão. Escolha o lanche e depois assuma o comando da cozinha.</p><ol id="stepper"></ol></div>
 <div id="orderLab" aria-live="polite"></div>
</section>
<section class="studioIntro">
<div><p class="marker">NO PAINEL DA LOJA</p><h2>Antes, durante e depois da venda.</h2></div>
<div class="studioGrid">
<article><strong>01 / Vitrine</strong><h3>Coloque o especial do dia no topo.</h3><p>Arraste um banner, uma categoria ou seu produto favorito e confira a prévia antes de publicar.</p></article>
<article><strong>02 / Cozinha</strong><h3>Quanto custa cada lanche?</h3><p>Monte a receita, confira a margem e acompanhe o saldo dos ingredientes a cada pedido.</p></article>
<article><strong>03 / Clientes</strong><h3>Um motivo para voltar.</h3><p>Encontre clientes que sumiram, revise uma mensagem no WhatsApp ou ofereça um cupom de aniversário.</p></article>
</div></section>
<span id="exemplos"></span><section class="wide demo" id="cardapio"><div class="demo-info"><p class="eyebrow">Cardápios de exemplo</p><h2>Escolha uma loja e faça <em>um pedido?</em></h2><p class="lede">Escolha uma loja, personalize um produto e monte a sacola. A demonstração não gera cobrança.</p>
<div class="menu-tabs" role="group" aria-label="Escolha um cardápio de demonstração"><button type="button" aria-pressed="true" data-menu="brasa">Hamburgueria</button><button type="button" aria-pressed="false" data-menu="pizza">Pizzaria</button><button type="button" aria-pressed="false" data-menu="acai">Açaí</button></div>
<div class="demo-name"><p class="smallcap">VOCÊ ESTÁ VENDO</p><h3 id="demo-name">Minha hamburgueria</h3><p id="demo-desc">Escolha o hambúrguer e personalize os adicionais.</p><a class="btn" id="demo-full" href="/exemplo/estudio-hamburgueria" target="_blank" rel="noopener">Abrir em tela cheia</a></div><p class="subtle"></p><noscript><a href="/exemplo/estudio-hamburgueria">Abrir cardápio de exemplo</a></noscript></div>
<div class="device-stage"><div class="pcBar"><span>Prévia interativa</span><a href="/exemplo/estudio-hamburgueria" target="_blank" rel="noopener">Abrir em outra aba →</a></div><div class="device-note"><b>VITRINE REAL</b><span>Interface do Mypeddi</span></div><div class="preview-device"><iframe id="demo-frame" title="Cardápio de exemplo: Minha hamburgueria" src="/exemplo/estudio-hamburgueria?vitrine=1" loading="lazy"></iframe></div></div>
</section>

<section class="wrap mx-home" id="montadores" aria-labelledby="mx-title">
 <div class="mx-about">
  <p class="mx-sign">Mypeddi <strong>Max</strong></p>
  <h2 id="mx-title">O pedido ganha forma <em>a cada toque.</em></h2>
  <p>Seu cliente monta o prato no seu cardápio e adiciona à mesma sacola. No painel, você escolhe os ingredientes, os preços e as regras de montagem.</p>
 </div>
 <div class="mx-demo">
  <div class="mx-burger" aria-hidden="true">
   <i class="mx-base"></i><i class="mx-meat"></i><i class="mx-extra"></i>
   <i class="mx-bacon"></i><i class="mx-top"></i>
  </div>
  <div class="mx-label"><span>Experimente os extras</span><output id="mx-sum" aria-label="Preço ilustrativo" aria-live="polite">R$ 32,90</output></div>
  <div class="mx-extras" role="group" aria-label="Adicionais do hambúrguer de exemplo">
   <button type="button" data-mx="cheese" data-cents="300" aria-pressed="true">Cheddar</button>
   <button type="button" data-mx="bacon" data-cents="500" aria-pressed="true">Bacon</button>
   <button type="button" data-mx="extra" data-cents="800" aria-pressed="false">Carne extra</button>
  </div>
 </div>
 <div class="mx-more">
  <a class="btn" href="/montadores/burger/index.html">Montar meu hambúrguer <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a>
  <p class="mx-more-label">Explore os outros montadores</p>
  <div class="mx-other">
   <a class="mx-pizza" href="/montadores/pizza/index.html"><span class="mx-dish"><img src="/midia-demonstracao/1262851ac031a1d5f5434e47.webp" alt="" loading="lazy"></span><span><b>Montar pizza</b><small>Sabores, massa e borda</small></span><i aria-hidden="true">→</i></a>
   <a class="mx-sushi" href="/montadores/sushi/index.html"><span class="mx-dish"><img src="/montadores/sushi/img/a0.webp" alt="" loading="lazy"></span><span><b>Montar sushi</b><small>Peças e acompanhamentos</small></span><i aria-hidden="true">→</i></a>
  </div>
  <a class="mx-config" href="/painel">Configurar no meu painel <span aria-hidden="true">→</span></a>
 </div>
</section>
<a class="acaiTry" href="/exemplo/estudio-acai">Conhecer também o cardápio de açaí →</a><span id="novidades" aria-hidden="true"></span><section class="pratica" id="recursos"><div class="wrap"><div class="intro"><p class="eyebrow"><span></span> Veja na prática</p><h2>Nos bastidores <em>da loja.</em></h2><p>Telas reais da Mypeddi, gravadas com uma loja de demonstração.</p></div></div>
<div class="rail" id="rail" tabindex="0" aria-label="Funcionalidades da Mypeddi"><article class="slide" data-key="pedidos"><div class="stage"><div class="dev laptop"><div class="lid"><i class="cam"></i><div class="scr"><video muted loop playsinline preload="none" poster="/apresentacao/videos/pedidos.jpg" data-src="/apresentacao/videos/pedidos.mp4" aria-label="Gravação da tela: Painel de pedidos"></video></div></div><div class="base"><i></i></div></div></div><div class="cap"><div><h3>Painel de pedidos</h3><p>Todo pedido do link e da mesa cai num painel só. Aceite, avise o cliente no WhatsApp e acompanhe até sair.</p></div><button type="button" class="full" data-full="pedidos" aria-label="Ver em tela cheia: Painel de pedidos"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></article><article class="slide" data-key="cardapio"><div class="stage"><div class="dev cel"><div class="scr"><video muted loop playsinline preload="none" poster="/apresentacao/videos/cardapio.jpg" data-src="/apresentacao/videos/cardapio.mp4" aria-label="Gravação da tela: Cardápio no celular do cliente"></video></div></div></div><div class="cap"><div><h3>Cardápio no celular do cliente</h3><p>O cliente monta o lanche com ponto da carne, adicionais e observação. Sem baixar aplicativo.</p></div><button type="button" class="full" data-full="cardapio" aria-label="Ver em tela cheia: Cardápio no celular do cliente"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></article><article class="slide" data-key="cozinha"><div class="stage"><div class="dev tablet"><div class="scr"><video muted loop playsinline preload="none" poster="/apresentacao/videos/cozinha.jpg" data-src="/apresentacao/videos/cozinha.mp4" aria-label="Gravação da tela: Tela da cozinha"></video></div></div></div><div class="cap"><div><h3>Tela da cozinha</h3><p>Novos, em preparo e prontos numa tela só, com a observação do cliente em destaque e aviso sonoro.</p></div><button type="button" class="full" data-full="cozinha" aria-label="Ver em tela cheia: Tela da cozinha"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></article><article class="slide" data-key="mesas"><div class="stage"><div class="dev tablet"><div class="scr"><video muted loop playsinline preload="none" poster="/apresentacao/videos/mesas.jpg" data-src="/apresentacao/videos/mesas.mp4" aria-label="Gravação da tela: Comandas por mesa"></video></div></div></div><div class="cap"><div><h3>Comandas por mesa</h3><p>Cada mesa com sua comanda. Garçom chamado e conta pedida aparecem na hora.</p></div><button type="button" class="full" data-full="mesas" aria-label="Ver em tela cheia: Comandas por mesa"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></article><article class="slide" data-key="relat"><div class="stage"><div class="dev laptop"><div class="lid"><i class="cam"></i><div class="scr"><video muted loop playsinline preload="none" poster="/apresentacao/videos/relat.jpg" data-src="/apresentacao/videos/relat.mp4" aria-label="Gravação da tela: Relatórios de venda"></video></div></div><div class="base"><i></i></div></div></div><div class="cap"><div><h3>Relatórios de venda</h3><p>Faturamento, ticket médio, campeões de venda e os melhores horários pra divulgar.</p></div><button type="button" class="full" data-full="relat" aria-label="Ver em tela cheia: Relatórios de venda"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></article><article class="slide" data-key="aparencia"><div class="stage"><div class="dev laptop"><div class="lid"><i class="cam"></i><div class="scr"><video muted loop playsinline preload="none" poster="/apresentacao/videos/aparencia.jpg" data-src="/apresentacao/videos/aparencia.mp4" aria-label="Gravação da tela: 566 modelos de cardápio"></video></div></div><div class="base"><i></i></div></div></div><div class="cap"><div><h3>566 modelos de cardápio</h3><p>Troque o visual e veja a prévia ao vivo. Cores, logo e capa do seu jeito.</p></div><button type="button" class="full" data-full="aparencia" aria-label="Ver em tela cheia: 566 modelos de cardápio"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></article></div>
<div class="wrap railnav"><div class="dots" role="group" aria-label="Escolher funcionalidade"><button type="button" aria-label="Ir para Painel de pedidos" data-dot="0"></button><button type="button" aria-label="Ir para Cardápio no celular do cliente" data-dot="1"></button><button type="button" aria-label="Ir para Tela da cozinha" data-dot="2"></button><button type="button" aria-label="Ir para Comandas por mesa" data-dot="3"></button><button type="button" aria-label="Ir para Relatórios de venda" data-dot="4"></button><button type="button" aria-label="Ir para 566 modelos de cardápio" data-dot="5"></button></div><div class="arrows"><button type="button" id="prev" aria-label="Anterior"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" id="next" aria-label="Próxima"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div></div>
<div class="wrap pratica-cta"><a class="btn" href="/entrar?criar=1">Testar 18 dias grátis <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a><a class="tour" href="/apresentacao/jornada.html"><i><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5v14l11-7z"/></svg></i>Fazer um pedido de teste</a></div>
</section>
<dialog id="player" aria-label="Vídeo em tela cheia"><button type="button" class="close" id="player-close" aria-label="Fechar"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><video id="player-video" controls playsinline muted loop></video><p id="player-title"></p></dialog>
<section class="wrap salao" id="salao" aria-labelledby="salao-title"><div class="salao-grid"><div>
<p class="eyebrow"><span></span> Atendimento na mesa</p><h2 id="salao-title">O cliente chama, <em>a equipe vê na hora.</em></h2>
<p class="salao-lead">Com o QR Code da mesa, o cliente pede pelo celular, chama o garçom e pede a conta sem levantar a mão. Sem baixar aplicativo.</p>
<ul class="salao-list">
<li><b>Chamar garçom e pedir a conta</b><span>Dois botões no cardápio da mesa. A conta já chega com o total consumido.</span></li>
<li><b>Fila de chamados com tempo de espera</b><span>Mais antigos primeiro. Passou de 5 minutos, o chamado fica vermelho.</span></li>
<li><b>Som e vibração no celular da equipe</b><span>O garçom não precisa ficar olhando a tela para saber que chamaram.</span></li>
<li><b>Código da mesa contra trote</b><span>Só quem está sentado e recebeu o código consegue pedir e chamar.</span></li>
</ul></div>
<div class="salao-mock" aria-hidden="true"><div class="sm-head"><b>Chamados</b><i>3</i><small>mais antigos primeiro</small></div>
<div class="sm-call late"><strong><small>MESA</small>03</strong><div><b>Chamou o garçom</b><span>há 7 min</span></div><em>Resolvido</em></div>
<div class="sm-call bill"><strong><small>MESA</small>05</strong><div><b>Pedir a conta</b><span>há 2 min · R$ 124,50</span></div><em class="g">Ver mesa</em></div>
<div class="sm-call"><strong><small>MESA</small>01</strong><div><b>Chamou o garçom</b><span>agora</span></div><em>Resolvido</em></div>
</div></div></section>
<section class="m3d" id="mypeddi-3d"><div class="wrap m3d-grid"><div class="m3d-stage" id="m3d-stage"><img src="/img/minhavit-3d-card.webp" alt="Cliente vendo um hambúrguer em 3D no celular, em cima da mesa" loading="lazy" id="m3d-photo"><span class="m3d-badge"><i></i> Realidade aumentada</span></div>
<div class="m3d-copy"><p class="m3d-kick"><i></i> Mypeddi 3D <span>Biblioteca</span></p><h2>Do cardápio <em>para a mesa do cliente.</em></h2><p class="m3d-lead">Escolha um modelo da biblioteca para ilustrar seu produto. Seu cliente pode girar, aproximar e explorar o prato antes de pedir.</p>
<ul class="m3d-list"><li><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6"/></svg><span><b>Gira 360° com o dedo</b>Pão, queijo e molho de todos os ângulos.</span></li><li><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3M8 12l4-3 4 3-4 3z"/></svg><span><b>Veja na sua mesa</b>Realidade aumentada em celulares compatíveis.</span></li><li><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20"/></svg><span><b>Sem baixar aplicativo</b>Abre direto no cardápio, pelo navegador.</span></li><li><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg><span><b>Modelos da biblioteca</b>Até 3 produtos no Essencial e até 10 no Max.</span></li></ul>
<div class="m3d-pick" role="group" aria-label="Escolha o prato"><button type="button" data-m3d="hamburguer" aria-pressed="true">Hambúrguer</button><button type="button" data-m3d="pizza" aria-pressed="false">Pizza</button><button type="button" data-m3d="sushi" aria-pressed="false">Sushi</button></div>
<details class="m3d-extra"><summary>Mais 7 modelos do Max</summary>
<div class="m3d-pick" role="group" aria-label="Modelos da biblioteca exclusivos do Max">
<button type="button" data-m3d="acai" aria-pressed="false">Açaí</button>
<button type="button" data-m3d="hotdog" aria-pressed="false">Cachorro-quente</button>
<button type="button" data-m3d="lamen" aria-pressed="false">Lámen</button>
<button type="button" data-m3d="milkshake" aria-pressed="false">Milk-shake</button>
<button type="button" data-m3d="sorvete" aria-pressed="false">Sorvete</button>
<button type="button" data-m3d="panquecas" aria-pressed="false">Panquecas</button>
<button type="button" data-m3d="donut" aria-pressed="false">Donut</button>
</div></details>
<div class="m3d-actions"><button type="button" class="btn light" id="m3d-try"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6"/></svg> Girar em 3D agora</button><a class="btn ghost" href="/entrar?criar=1">Quero na minha loja <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a></div>
<small class="m3d-credit" id="m3d-credit" hidden></small><small class="m3d-note">Os modelos são ilustrativos. A criação de modelos 3D com fotos do seu prato continua em lista de espera.</small></div></div></section>



<section id="economia" class="calc"><div class="wide"><div><p class="eyebrow">Calculadora de economia</p><h2>Quanto fica <em>na sua loja?</em></h2><p>Compare a comissão do aplicativo com os mesmos pedidos pagos por Pix direto na sua chave.</p>
<div class="calc-plans" role="group" aria-label="Plano usado na comparação">
<button type="button" data-monthly="${PLAN_PRICES.essencial}" aria-pressed="true">Essencial</button>
<button type="button" data-monthly="${PLAN_PRICES.max}" aria-pressed="false">Max</button>
</div>
<label for="calc-pedidos">Pedidos por dia <b id="calc-pedidos-valor">25</b></label><input id="calc-pedidos" type="range" min="1" max="200" step="1" value="25">
<label for="calc-ticket">Valor médio do pedido <b id="calc-ticket-valor">R$ 40</b></label><input id="calc-ticket" type="range" min="10" max="150" step="1" value="40">
<label for="calc-taxa">Comissão do aplicativo <b id="calc-taxa-valor">20%</b></label><input id="calc-taxa" type="range" min="0" max="35" step="1" value="20"></div>
<div class="balance" aria-live="polite"><p id="result-caption">Economia estimada por mês</p><output id="calc-total">R$ 0</output><strong id="annual"></strong><div>Vendas no mês (30 dias) <b id="calc-vendas-valor">R$ 0</b></div><div>Comissão mensal <b id="commission">R$ 0</b></div><div><span id="calc-plan">Plano Essencial</span> <b id="calc-fee">R$ ${essencial}/mês</b></div><small>Estimativa com 30 dias de venda e 12 mensalidades, sem considerar o período grátis, custos de divulgação, entrega ou pagamento integrado.</small></div></div></section>
<section class="quiz" id="operacao"><div class="wrap quiz-grid"><div><p class="eyebrow"><span></span> Qual é a sua operação?</p><h2>Veja o que a Mypeddi <em>faz por você.</em></h2><p>Escolha como você vende hoje.</p><div class="quiz-opts" role="group" aria-label="Como você vende"><button type="button" data-op="delivery" aria-pressed="true">Delivery</button><button type="button" data-op="salao" aria-pressed="false">Salão com mesas</button><button type="button" data-op="ambos" aria-pressed="false">Delivery e salão</button><button type="button" data-op="balcao" aria-pressed="false">Retirada no balcão</button></div></div><div class="quiz-out" aria-live="polite"><p class="smallcap" id="quiz-kicker"></p><ul id="quiz-list"></ul><a class="btn" href="/entrar?criar=1">Começar os 18 dias grátis <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a><small>Incluído no Essencial por R$ ${essencial}/mês e no Max.</small></div></div></section>
<section class="wide commercial" id="planos"><div class="intro"><p class="eyebrow"><span></span> Planos</p><h2>Comece com <em>18 dias grátis.</em></h2></div>
<div class="prices">
 <article class="price trial">
  <p class="smallcap">Para experimentar</p><h3>Teste grátis</h3>
  <p class="amount">R$ 0 <small>por 18 dias</small></p>
  <ul><li>Até 15 produtos cadastrados</li><li>Cardápio digital com suas cores</li><li>Recebimento de pedidos</li><li>Pix direto na sua conta</li><li>Sem cartão de crédito</li></ul>
  <a class="btn quiet" href="/entrar?criar=1">Criar meu acesso</a>
 </article>
 <article class="price paid">
  <p class="smallcap">Para vender todo dia</p><h3>Essencial</h3>
  <p class="amount">R$ ${essencial} <small>/mês</small></p>
  <ul><li>Produtos ilimitados e modelos de cardápio</li><li><b>Montador clássico</b> com opções e adicionais</li><li>Modelos da biblioteca 3D em até <b>3 produtos</b></li><li>Pedidos por QR Code na mesa e comanda impressa</li><li>Mensagens prontas no WhatsApp</li><li>Cupons, fidelidade e desconto no Pix</li><li>Caixa e relatórios de venda</li></ul>
  <a class="btn" href="/entrar?criar=1">Começar o teste grátis</a>
 </article>
 <article class="price mx-plan">
  <p class="smallcap">Para personalizar</p><h3>Max</h3>
  <p class="amount">R$ ${max} <small>/mês</small></p>
  <ul><li>Tudo do Essencial</li><li><b>4 montadores visuais</b> de hambúrguer, pizza, açaí e sushi</li><li>Prévia e preço a cada escolha</li><li>Busca entre centenas de ingredientes</li><li>Cadastro de ingredientes próprios com foto</li><li>Modelos da biblioteca 3D em até <b>10 produtos</b></li></ul>
  <a class="mx-preview-link" href="#montadores">Conhecer os montadores</a>
  <a class="btn" href="/entrar?criar=1">Criar conta para o Max</a>
  <p class="mx-subscribe">Depois de criar sua conta, assine o Max pelo painel.</p>
 </article>
</div><p class="plan-note">Pix na própria chave, dinheiro e cartão na entrega: sem taxa por pedido. Mercado Pago automático: taxa do Mercado Pago mais R$ 0,49 por pedido online acima de R$ 20. </p><div class="garantia"><div class="gicon"><svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zm-3 9 2 2 4-4"/></svg></div><div class="gtext"><p class="smallcap">Garantia simples</p><h3>Não gostou? <em>Não paga.</em></h3></div><div class="glist"><div><b>18 dias grátis</b><span>Teste com a sua loja de verdade. Não pede cartão.</span></div><div><b>Sem fidelidade e sem multa</b><span>Escolha a opção mensal no Pix para renovar quando quiser.</span></div><div><b>7 dias de arrependimento</b><span>Na contratação pela internet, como manda o Código de Defesa do Consumidor.</span></div></div></div></section>

<section class="assist" id="demonstracao"><div class="wide assist-grid"><div><p class="eyebrow"><span></span> Demonstração personalizada</p><h2>Vamos falar sobre a sua loja?</h2><p>Conte como você atende hoje e o que gostaria de testar. O formulário monta a mensagem e abre o WhatsApp da Mypeddi. Você revisa e envia.</p></div>
<form id="demo-form" data-contato="__SUPORTE__" method="post" action="/suporte"><h3>Fale com a Mypeddi</h3><div class="fields"><label>Seu nome<input name="nome" autocomplete="name" required maxlength="100" placeholder="Como você se chama?"></label><label>Nome do negócio<input name="loja" autocomplete="organization" required maxlength="100" placeholder="Ex.: Minha hamburgueria"></label><label>Tipo de operação<select aria-label="Tipo de operação" name="tipo" required><option value="">Selecione</option><option>Delivery</option><option>Salão</option><option>Delivery e salão</option><option>Outro</option></select></label><label>WhatsApp com DDD <span>(opcional)</span><input name="telefone" type="tel" autocomplete="tel" maxlength="22" placeholder="(00) 00000-0000"></label></div><label>O que você quer ver? <span>(opcional)</span><textarea name="interesse" maxlength="420" rows="2" placeholder="Ex.: pedido chegando na cozinha"></textarea></label><button class="btn wa" type="submit">Enviar pelo WhatsApp</button><p class="form-note" id="form-status" aria-live="polite">Abre o WhatsApp com a mensagem pronta. Nada é salvo nesta página. Prefere e-mail? <a href="mailto:__SUPORTE__?subject=Demonstra%C3%A7%C3%A3o%20Mypeddi">__SUPORTE__</a></p></form></div></section>


<section class="wide faq" id="duvidas"><div class="intro"><p class="eyebrow"><span></span> Dúvidas frequentes</p><h2>Antes de começar</h2></div><div class="faq-list">
<details><summary>Qual é a diferença entre Essencial e Max?</summary><p>O Essencial custa R$ ${essencial}/mês e mantém o montador clássico de opções e adicionais. Com o Max, por R$ ${max}/mês, você também pode mostrar a montagem de hambúrguer, pizza, açaí e sushi na tela. O limite de produtos com modelos 3D da biblioteca passa de 3 para 10.</p></details>
<details><summary>Posso usar um ingrediente que não está no catálogo?</summary><p>Sim. No Max, você pode buscar os ingredientes disponíveis ou cadastrar um ingrediente da sua loja com nome, preço e foto.</p></details>
<details><summary>Posso testar os montadores antes de assinar?</summary><p>Sim. <a href="/montador.html">Abra a demonstração dos quatro montadores</a> sem criar conta. Para usá-los no cardápio da sua loja, escolha o Max. O teste grátis da loja dura 18 dias e permite até 15 produtos.</p></details>
<details><summary>O modelo 3D é uma cópia do meu prato?</summary><p>Os modelos da biblioteca são ilustrativos. A geração de um modelo a partir das fotos do seu produto continua em lista de espera. As fotos dos ingredientes servem para o montador visual.</p></details>
<details><summary>O cliente precisa baixar algum aplicativo?</summary><p>Não. Ele abre o cardápio pelo navegador, usando o link ou o QR da mesa.</p></details><details><summary>O que dá pra testar sem criar conta?</summary><p>Abra uma das lojas de exemplo, navegue, veja as opções dos produtos e explore a sacola. Não há cobrança na demonstração.</p></details><details><summary>Como o Pix é confirmado?</summary><p>Depende da modalidade configurada. Pix na chave da loja e pagamento online integrado são fluxos diferentes. Consulte as regras do plano antes de ativar.</p></details><details><summary>Posso atender salão e delivery?</summary><p>Sim. A loja pode configurar as formas de atendimento que usa, incluindo retirada e pedidos com QR por mesa.</p></details><details><summary>Já uso outro sistema. Posso testar antes de trocar?</summary><p>Pode. Você tem 18 dias grátis, sem cartão, pra montar o cardápio e receber pedidos de verdade. Antes disso, dá pra abrir as lojas de exemplo.</p></details><details><summary>Preciso de computador?</summary><p>Não. O painel funciona no celular. O computador ou tablet ajuda na tela da cozinha e no caixa, mas não é obrigatório.</p></details><details><summary>A Mypeddi emite nota fiscal?</summary><p>Ainda não. A Mypeddi organiza pedidos, cozinha e caixa. A nota fiscal continua no sistema que você já usa.</p></details><details><summary>Como funciona a entrega?</summary><p>A entrega é sua, com seu motoboy. Você define taxa por bairro, pedido mínimo e frete grátis acima de um valor.</p></details></div></section>

<section class="end"><div class="wide"><p class="eyebrow">Mypeddi</p><h2>Pronto para receber pedidos?</h2><div class="actions"><a class="btn" href="/entrar?criar=1">Criar meu cardápio</a><a class="btn quiet" href="/demonstracao">Ver o meu cardápio em 1 minuto</a></div></div></section>
</main>
<footer class="wide footer"><a class="brand" href="/"><img src="/logo.svg" width="27" height="21" alt=""> Mypeddi</a><div><a href="https://wa.me/5575999233911" target="_blank" rel="noopener">WhatsApp (75) 99923-3911</a><a href="mailto:__SUPORTE__">__SUPORTE__</a><a href="/suporte">Suporte</a><a href="/privacidade">Privacidade</a><a href="/termos">Termos</a></div><small>Feito na Bahia.</small></footer>
<div class="stickybar" id="stickybar" aria-hidden="true"><div><b>Mypeddi</b><span>18 dias grátis, sem cartão</span></div><a class="btn short" href="/entrar?criar=1" tabindex="-1">Testar grátis</a><a class="talk" href="https://wa.me/5575999233911?text=Ol%C3%A1!%20Quero%20conhecer%20a%20Mypeddi." target="_blank" rel="noopener" tabindex="-1" aria-label="Falar no WhatsApp"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/></svg></a></div>
`;
