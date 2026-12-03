/* MINHAVIT · aba Aparência organizada em partes (Modelo, Cores, Logo, Capa e textos) com a prévia ao lado */
(function () {
  var _ap = pAparencia, PARTS = [['modelo', 'Modelo', 'Modelo da loja'], ['cores', 'Cores', 'Cores'], ['logo', 'Logo', 'Logo'], ['capa', 'Capa e textos', 'Banner e textos']];
  pAparencia = function (s) {
    if (!UI.tf) UI.tf = (TPL[s.template] || {}).cat || 'todos';
    var sub = UI.apsub && UI.apsub !== 'modelo' ? UI.apsub : 'cores';
    var box = document.createElement('div'); box.innerHTML = _ap(s);
    var cards = {}, first = null;
    box.querySelectorAll('.card').forEach(function (c) {
      var h = c.querySelector('h3'); if (!h) return;
      var t = h.textContent.trim();
      PARTS.forEach(function (p) { if (t.indexOf(p[2]) === 0) { cards[p[0]] = c; if (!first) first = c; } });
    });
    if (!first) return box.innerHTML;
    PARTS.forEach(function (p) { if (cards[p[0]] && (p[0] === 'modelo' || p[0] !== sub)) cards[p[0]].remove(); });
    first = cards.cores || cards.logo || cards.capa;
    var col = first.parentNode && first.parentNode.parentNode ? first.parentNode : null;
    var bar = '<div class="apsub" role="tablist">' + PARTS.filter(function (p) { return p[0] !== 'modelo' && cards[p[0]]; }).map(function (p) { return '<button role="tab" aria-selected="' + (sub === p[0]) + '" class="' + (sub === p[0] ? 'on' : '') + '" data-act="apsub" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>';
    if (col) col.insertAdjacentHTML('afterbegin', bar); else box.insertAdjacentHTML('afterbegin', bar);
    return '<h2 style="font-size:22px;margin-bottom:12px">Aparência</h2>' + box.innerHTML;
  };
  Object.assign(ACT, {
    apsub: function (d) { UI.apsub = d.v; UI.tlim = 8; },
    tmore: function () { UI.tlim = (UI.tlim || 8) + 12; }
  });
  var _tf = ACT.tf; ACT.tf = function (d) { UI.tlim = 8; return _tf ? _tf(d) : (UI.tf = d.v); };
})();
