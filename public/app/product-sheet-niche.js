/* Ficha inteira no celular apenas nos modelos escolhidos e em produtos longos. */
(function () {
  if (typeof sheetHTML !== 'function' || typeof store !== 'function') return;

  function useFullSheet(s, p, html) {
    if (s.tipo !== 'comida') return false;
    // O modelo de Açaí da Vila precisa de espaço mesmo em itens sem adicionais.
    if (s.template === 'doces-fd3') return true;
    // Montadores de pizza, açaí, hambúrguer e outros: preserve os controles originais.
    if (/class="sheet\s+ps\s+[^"]*\bpzsheet\b/.test(html) || p.porPeso) return true;
    var groups = Array.isArray(p.grupos) ? p.grupos : [];
    return groups.length >= 2 || groups.some(function (g) {
      return g && Array.isArray(g.ops) && g.ops.length >= 7;
    }) || (Array.isArray(p.vars) && p.vars.length >= 5);
  }

  var oldSheet = sheetHTML;
  sheetHTML = function () {
    var html = oldSheet.apply(this, arguments), sh = UI.sheet;
    if (!html || !sh || sh.kind || !sh.pid) return html;
    var s = store(sh.sid), p = s && Array.isArray(s.prods) && s.prods.find(function (x) { return x.id === sh.pid; });
    if (!p || !useFullSheet(s, p, html)) return html;
    return html
      .replace('class="scrim"', 'class="scrim mv-full-product-scrim"')
      .replace(/class="sheet ps(?=[\s"])/, 'class="sheet ps mv-full-product')
      .replace('role="dialog"', 'role="dialog" aria-modal="true"');
  };

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || (e.key !== 'Tab' && e.key !== 'Escape') || UI.food3d) return;
    var dialog = document.querySelector('#ov .mv-full-product');
    if (!dialog) return;
    if (e.key === 'Escape') {
      var close = dialog.querySelector('[data-act="closesheet"]');
      if (!close) return;
      e.preventDefault(); close.click(); return;
    }
    var stops = Array.from(dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]'))
      .filter(function (el) { return el.getClientRects().length > 0; });
    if (!stops.length) return;
    var active = document.activeElement, first = stops[0], last = stops[stops.length - 1];
    if (!dialog.contains(active) || active === (e.shiftKey ? first : last)) {
      e.preventDefault(); (e.shiftKey ? last : first).focus();
    }
  });
})();
