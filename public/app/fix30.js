/* MINHAVIT · correções pedidas em 30/11
   - preços que caíam para a linha de baixo (cartões, banner de promoção, prévia ao vivo)
   - "Lançar pedido" num botão fixo embaixo, na aba Pedidos
   - loja nova começa vazia (sem produtos de exemplo)
   - milkshake fica em bebidas */
(function () {
  /* ---------- milkshake em bebidas ---------- */
  if (typeof NCATS !== 'undefined' && NCATS.acai) NCATS.acai = ['🍧 Açaí no copo', '🥣 Açaí na tigela', '🍦 Sorvetes', '🥤 Bebidas e milkshakes'];

  /* ---------- loja nova começa vazia ---------- */
  if (window.MV_MODE === 'painel') {
    ACT.wex = function () { UI.wiz.exemplo = false; };
    var _wc = ACT.wcreate;
    if (_wc) ACT.wcreate = function () { if (UI.wiz) UI.wiz.exemplo = false; return _wc.apply(this, arguments); };
    var _pv = typeof previewStore === 'function' ? previewStore : null;
    if (_pv) previewStore = function (w) { if (w && view && view() === 'cadastro') { var st = typeof wizSteps === 'function' ? wizSteps(w) : []; if (st[Math.min(w.i || 0, st.length - 1)] === 'fim') w.exemplo = false; } return _pv.apply(this, arguments); };
  }

  /* ---------- depois de desenhar a tela ---------- */
  function depois() {
    var app = document.getElementById('app'); if (!app) return;
    /* selo de % vai para o canto da foto (não empurra o preço para baixo) */
    app.querySelectorAll('.aprow').forEach(function (row) {
      var pct = row.querySelector('.appr .appct'), im = row.querySelector('.apim');
      if (pct && im) { pct.classList.add('appct-img'); im.appendChild(pct); }
    });
    /* loja nova: sem a opção de produtos de exemplo */
    var ex = app.querySelector('[data-act="wex"]');
    if (ex) { var row = ex.closest('.row'); if (row) row.remove(); }
    /* aba Pedidos: botão "Lançar pedido" fixo embaixo */
    var ol = app.querySelector('main .olanc');
    if (ol) {
      ol.remove();
      if (!app.querySelector('.olfab')) app.querySelector('main').insertAdjacentHTML('beforeend', '<button class="olfab" data-act="simorder" aria-label="Lançar pedido do balcão, telefone ou WhatsApp">' + ic('plus', 20, 2.6) + '<span>Lançar pedido</span></button>');
    }
  }
  var _r = render;
  render = function () { _r.apply(this, arguments); try { depois(); } catch (e) {} };
  try { if (document.getElementById('app').innerHTML) render(); } catch (e) {}
})();
