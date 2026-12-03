/* Faixas de frete grátis: a oferta é calculada a partir das regras reais de entrega local. */
(function () {
  if (typeof HERO === 'undefined' || typeof TPL === 'undefined') return;

  function oferta(s) {
    var local = s && s.entrega && s.entrega.local;
    if (!local || local.on !== true || !Array.isArray(local.bairros) || !local.bairros.length) return null;
    var bairros = local.bairros.filter(function (b) { return b && String(b.n || '').trim(); });
    if (!bairros.length) return null;
    var limite = Number(local.gratisAcima);
    var gratis = bairros.filter(function (b) { return Number(b.taxa) === 0; });
    if (!(Number.isFinite(limite) && limite > 0) && !gratis.length) return null;
    // Antes de saber o bairro, só mostramos as condições da oferta.
    var ck = typeof UI !== 'undefined' && UI.ck || {};
    if (typeof UI !== 'undefined' && (UI.mesa || (UI.fgStoreId === s.id && ck.modo && ck.modo !== 'local'))) return null;
    var selected = typeof UI !== 'undefined' && UI.fgStoreId === s.id && ck.bairro !== '' && ck.bairro != null ? Number(ck.bairro) : -1;
    var bairro = Number.isInteger(selected) && selected >= 0 ? local.bairros[selected] : null;
    var min = Math.max(0, Number(local.minimo) || 0);
    var subtotal = typeof cartTotal === 'function' ? cartTotal(s) : 0;
    var meta = Math.max(limite > 0 ? limite : 0, min);
    var titulo, detalhe;
    if (bairro && String(bairro.n || '').trim()) {
      var taxa = Number(bairro.taxa);
      if (taxa === 0 && subtotal >= min || limite > 0 && subtotal >= meta) {
        titulo = 'Seu frete é grátis';
        detalhe = 'Entrega para ' + bairro.n + ' · ' + brl(subtotal) + ' no carrinho';
      } else if (limite > 0) {
        titulo = 'Faltam ' + brl(Math.max(0, meta - subtotal));
        detalhe = 'Para frete grátis em ' + bairro.n;
      } else if (taxa === 0) {
        titulo = 'Entrega grátis em ' + bairro.n;
        detalhe = 'Pedido mínimo: ' + brl(min);
      } else return null;
    } else if (limite > 0) {
      titulo = 'Frete grátis a partir de ' + brl(meta);
      detalhe = 'Escolha o bairro para conferir seu frete';
    } else {
      titulo = 'Entrega grátis em regiões selecionadas';
      detalhe = 'Escolha o bairro para conferir seu frete' + (min ? ' · mínimo ' + brl(min) : '');
    }
    return { titulo: titulo, detalhe: detalhe, selected: bairro ? selected : -1, bairros: local.bairros };
  }

  function faixa(s) {
    var o = oferta(s);
    if (!o) return '';
    var comida = s.tipo === 'comida';
    var key = String(s.template || ''), seed = 0;
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    var variant = seed % 3 + 1;
    var tipo = comida ? 'cardapio' : 'vitrine';
    return '<div class="fg-wrap wrap"><div class="fg-banner fg-' + tipo + '-' + variant + '" style="background-image:url(/img/frete-gratis/' + tipo + '-' + variant + '.webp)" role="note" aria-label="' + esc(o.titulo + '. ' + o.detalhe) + '"><span class="fg-copy"><strong>' + esc(o.titulo) + '</strong><span>' + esc(o.detalhe) + '</span><button class="fg-link" data-act="info">Ver condições de entrega →</button></span></div><label class="fg-region">Seu bairro <select data-in="ck.bairro" data-fg-bairro="1" aria-label="Seu bairro para calcular o frete"><option value="">Escolha o bairro</option>' + o.bairros.map(function (b, i) { return b && String(b.n || '').trim() ? '<option value="' + i + '"' + (o.selected === i ? ' selected' : '') + '>' + esc(b.n) + '</option>' : ''; }).join('') + '</select></label></div>';
  }

  Object.keys(HERO).forEach(function (key) {
    var original = HERO[key];
    HERO[key] = function (s) { return original(s) + faixa(s); };
  });
  document.addEventListener('change', function (e) {
    if (!e.target || e.target.getAttribute('data-in') !== 'ck.bairro') return;
    var s = typeof store === 'function' ? store() : null;
    if (!s) return;
    UI.fgStoreId = s.id;
    if (e.target.getAttribute('data-fg-bairro')) UI.ck.modo = 'local';
  }, true);
})();
