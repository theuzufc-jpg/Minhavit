/* Depois da entrega, convida o cliente a avaliar a loja no Google.
   Pede para todo mundo, sem filtrar pela nota (regra do Google). */
(function () {
  'use strict';
  if (typeof renderPedido !== 'function') return;
  function target(raw) {
    try {
      var u = new URL(String(raw || ''));
      if (u.protocol !== 'https:') return '';
      var place = u.searchParams.get('placeid') || '';
      if (u.hostname === 'search.google.com' && u.pathname === '/local/writereview' && /^ChIJ[A-Za-z0-9_-]{12,}$/.test(place)) return 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(place);
      if (u.hostname === 'g.page' && /^\/r\/[A-Za-z0-9_-]{5,}\/review\/?$/.test(u.pathname)) return 'https://g.page' + u.pathname.replace(/\/$/, '');
    } catch (e) {}
    return '';
  }
  function seen(id) { try { return localStorage.getItem('mv-greview:' + id) === '1'; } catch (e) { return false; } }
  var old = renderPedido;
  renderPedido = function () {
    var h = old.apply(this, arguments);
    try {
      var o = ST.orders.find(function (x) { return x.id === UI.orderId; }), s = o && store(o.storeId);
      if (!o || !s || o.cancelado || o.etapa < 4) return h;
      var url = target(s.marketing && s.marketing.reviewUrl);
      if (!url) return h;
      var done = seen(o.id);
      var box = '<div class="bx mv-greview"><div class="mv-greview-top"><span class="mv-greview-g" aria-hidden="true">G</span><div><b>' + (done ? 'Obrigado por avaliar!' : 'Pode avaliar a ' + esc(s.nome) + ' no Google?') + '</b><small>' + (done ? 'Sua avaliação ajuda muito a loja.' : 'Leva 10 segundos e ajuda a loja a ser encontrada no Google Maps.') + '</small></div></div>' +
        (done ? '' : '<a class="btn p mv-greview-go" href="' + esc(url) + '" target="_blank" rel="noopener" data-greview="' + esc(o.id) + '">Avaliar no Google</a>') + '</div>';
      return h.indexOf('<a class="btn" href="#" data-act="wa"') >= 0 ? h.replace('<a class="btn" href="#" data-act="wa"', box + '<a class="btn" href="#" data-act="wa"') : h.replace(/<\/div>\s*$/, box + '</div>');
    } catch (e) { return h; }
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-greview]');
    if (!a) return;
    try { localStorage.setItem('mv-greview:' + a.dataset.greview, '1'); } catch (_) {}
    setTimeout(function () { if (typeof render === 'function') render(); }, 800);
  });
})();
