/* MINHAVIT · aba Aparência organizada em partes (Modelo, Cores, Logo, Capa e textos) com a prévia ao lado */
(function () {
  var _ap = pAparencia, PARTS = [['modelo', 'Modelo', 'Modelo da loja'], ['frete', 'Frete grátis', 'Banner de frete grátis'], ['cores', 'Cores', 'Cores'], ['logo', 'Logo', 'Logo'], ['capa', 'Capa e textos', 'Banner e textos']];
  pAparencia = function (s) {
    if (!UI.tf) UI.tf = (TPL[s.template] || {}).cat || 'todos';
    var sub = UI.apsub || 'modelo', lim = UI.tlim || 8;
    var box = document.createElement('div'); box.innerHTML = _ap(s);
    var cards = {}, first = null;
    box.querySelectorAll('.card').forEach(function (c) {
      var h = c.querySelector('h3'); if (!h) return;
      var t = h.textContent.trim();
      PARTS.forEach(function (p) { if (t.indexOf(p[2]) === 0) { cards[p[0]] = c; if (!first) first = c; } });
    });
    if (!first) return box.innerHTML;
    if (typeof freteAppearance === 'function') {
      first.insertAdjacentHTML('beforebegin', freteAppearance(s));
      cards.frete = first.previousElementSibling;
    }
    if (!cards[sub]) sub = 'modelo';
    var g = cards.modelo && cards.modelo.querySelector('.tplg');
    if (g) {
      var items = [].slice.call(g.children), cur = items.find(function (x) { return x.classList.contains('on'); });
      if (cur) { g.insertBefore(cur, g.firstChild); items = [].slice.call(g.children); }
      items.forEach(function (x, i) { if (i >= lim) x.remove(); });
      if (items.length > lim) g.insertAdjacentHTML('afterend', '<button class="btn apmore" data-act="tmore">Ver mais designs (' + (items.length - lim) + ')</button>');
      var p = cards.modelo.querySelector('p.mut'); if (p) p.textContent = 'Escolha um design de cardápio. Suas cores, pratos e pedidos continuam salvos.';
    }
    PARTS.forEach(function (p) { if (cards[p[0]] && p[0] !== sub) cards[p[0]].remove(); });
    first = cards[sub] || first;
    var col = first.parentNode && first.parentNode.parentNode ? first.parentNode : null;
    var bar = '<div class="apsub apsub-editor" role="tablist" aria-label="Aparência da loja">' + PARTS.filter(function (p) { return cards[p[0]]; }).map(function (p) { return '<button role="tab" aria-selected="' + (sub === p[0]) + '" class="' + (sub === p[0] ? 'on' : '') + '" data-act="apsub" data-v="' + p[0] + '">' + (p[0] === 'modelo' ? 'Designs' : p[1]) + '</button>'; }).join('') + '</div>';
    if (col) col.insertAdjacentHTML('afterbegin', bar); else box.insertAdjacentHTML('afterbegin', bar);
    return '<h2 style="font-size:22px;margin-bottom:12px">Aparência</h2>' + box.innerHTML;
  };
  Object.assign(ACT, {
    apsub: function (d) { UI.apsub = d.v; UI.tlim = 8; },
    tmore: function () { UI.tlim = (UI.tlim || 8) + 12; }
  });
  var _tf = ACT.tf; ACT.tf = function (d) { UI.tlim = 8; return _tf ? _tf(d) : (UI.tf = d.v); };
})();
