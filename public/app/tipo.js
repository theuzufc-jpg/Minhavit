/* MINHAVIT · o app muda conforme o tipo de loja (cardápio ou vitrine).
   Cada função só aparece para o tipo de loja que usa ela:
   - Cardápio (comida): sem envio pelos Correios / Melhor Envio / etiqueta / "é para presente".
   - Vitrine (produtos): sem mesa, comanda de cozinha, número do pedido do dia, montadores e "estilo app de delivery".
   O servidor também confere (lib/app/store.ts e lib/app/pricing.ts). */
(function () {
  function food(s) { return !!s && s.tipo === 'comida'; }
  window.mvFood = food;

  /* ---------- dados: desliga o que não serve para o tipo ---------- */
  function norm(s) {
    if (!s || typeof s !== 'object' || !s.tipo) return s;
    var e = s.entrega;
    if (food(s)) {
      if (e && e.brasil && e.brasil.on) e.brasil.on = false;
    } else {
      if (s.rec && s.rec.mesa && s.rec.mesa.on) s.rec.mesa.on = false;
      if (s.pz && s.pz.on) s.pz.on = false;
      if (s.mt) Object.keys(s.mt).forEach(function (k) { if (s.mt[k]) s.mt[k].on = false; });
    }
    return s;
  }
  window.mvTipoNorm = norm;
  if (typeof store === 'function') {
    var _st = store;
    store = function () { return norm(_st.apply(this, arguments)); };
  }
  try { (ST.stores || []).forEach(norm); } catch (e) {}

  /* ---------- tela: some com o que não serve ---------- */
  /* [tipo em que some, onde procurar, começo do texto, o que remover] */
  var REGRAS = [
    ['comida', 'main h3', 'Envio para todo o Brasil', '.card'],
    ['comida', 'main b', 'Perguntar se é para presente', '.oprow'],
    ['comida', 'main h3', 'Loja de produtos', '.card'],
    ['produtos', 'main h3', 'Comanda impressa', '.card'],
    ['produtos', 'main b', 'Número do pedido do dia', '.oprow'],
    ['produtos', 'main h3', 'Pedido na mesa', '.card'],
    ['produtos', 'main h3', 'Vitrine estilo app de delivery', '.card'],
    ['produtos', 'main h3', '🍕 Pizza clássica por tamanho', '.card'],
    ['produtos', 'main h3', 'Montadores', '.card'],
    ['produtos', 'main button', 'Mesas e QR Code', 'button']
  ];
  /* cadastro (passo "Como seus clientes recebem?") e outras listas de botões */
  var BOTOES = [
    ['comida', 'Envio para todo o Brasil'],
    ['comida', 'Correios e transportadoras']
  ];
  function tipoAtual() {
    try {
      if (window.MV_MODE === 'painel' && UI && UI.wiz && view && view() === 'cadastro') {
        var w = UI.wiz, sg = (typeof SEGS !== 'undefined' ? SEGS : []).find(function (x) { return x.id === w.seg; });
        if (w.ramo) return w.ramo === 'cardapio' ? 'comida' : 'produtos';
        if (sg) return sg.tipo;
      }
      var s = store(); return s && s.tipo;
    } catch (e) { return null; }
  }
  function limpar() {
    var t = tipoAtual(); if (!t) return;
    var root = document.getElementById('app'); if (!root) return;
    REGRAS.forEach(function (r) {
      if (r[0] !== t) return;
      root.querySelectorAll(r[1]).forEach(function (el) {
        if (el.textContent.trim().indexOf(r[2]) !== 0) return;
        var alvo = r[3] === 'button' ? el : r[3] ? el.closest(r[3]) : (el.closest('.oprow') || el.closest('.card'));
        if (alvo && alvo.parentNode) alvo.parentNode.removeChild(alvo);
      });
    });
    if (t === 'comida') {
      root.querySelectorAll('.obbody button, .obbody label, .obbody .opt').forEach(function (b) {
        var tx = b.textContent;
        if (BOTOES.some(function (x) { return tx.indexOf(x[1]) >= 0; })) {
          var alvo = b.closest('button') || b;
          if (alvo.classList.contains('on') && alvo.getAttribute('data-act')) { try { alvo.click(); } catch (e) {} }
          if (alvo.parentNode) alvo.parentNode.removeChild(alvo);
        }
      });
      /* textos que falam de Correios no cardápio */
      root.querySelectorAll('main small, main .mut, main span').forEach(function (x) {
        if (x.children.length) return;
        if (/Bairros, taxas, Correios e retirada/.test(x.textContent)) x.textContent = 'Bairros, taxas, retirada e entregador';
      });
    }
  }
  window.mvTipoLimpar = limpar;
  var _r = render;
  render = function () { _r.apply(this, arguments); try { limpar(); } catch (e) {} };
  try { if (document.getElementById('app').innerHTML) render(); } catch (e) {}
})();
