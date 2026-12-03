/* Faixas de frete grátis: a oferta é calculada a partir das regras reais de entrega local. */
(function () {
  if (typeof HERO === 'undefined' || typeof TPL === 'undefined') return;

  function oferta(s) {
    var local = s && s.entrega && s.entrega.local;
    if (!local || local.on !== true || !Array.isArray(local.bairros) || !local.bairros.length) return null;
    var bairros = local.bairros.filter(function (b) { return b && String(b.n || '').trim(); });
    if (!bairros.length) return null;
    var limite = Number(local.gratisAcima);
    if (Number.isFinite(limite) && limite > 0) {
      return { titulo: 'Frete grátis', detalhe: 'A partir de ' + brl(Math.max(limite, Number(local.minimo) || 0)) + ' em pedidos para entrega local' };
    }
    var gratis = bairros.filter(function (b) { return Number(b.taxa) === 0; });
    if (!gratis.length) return null;
    var min = Number(local.minimo) || 0;
    return {
      titulo: 'Entrega grátis',
      detalhe: (gratis.length === bairros.length ? 'Nos bairros atendidos' : 'Em regiões selecionadas') + (min > 0 ? ' · pedido mínimo ' + brl(min) : '')
    };
  }

  function faixa(s) {
    var o = oferta(s);
    if (!o) return '';
    var comida = s.tipo === 'comida';
    var key = String(s.template || ''), seed = 0;
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    var variant = seed % 3 + 1;
    var tipo = comida ? 'cardapio' : 'vitrine';
    return '<div class="fg-wrap wrap"><div class="fg-banner fg-' + tipo + '-' + variant + '" style="background-image:url(/img/frete-gratis/' + tipo + '-' + variant + '.webp)" role="note" aria-label="' + esc(o.titulo + '. ' + o.detalhe) + '"><span class="fg-copy"><strong>' + esc(o.titulo) + '</strong><span>' + esc(o.detalhe) + '</span><button class="fg-link" data-act="info">Ver condições de entrega →</button></span></div></div>';
  }

  Object.keys(HERO).forEach(function (key) {
    var original = HERO[key];
    HERO[key] = function (s) { return original(s) + faixa(s); };
  });
})();
