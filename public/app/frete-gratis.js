var freteAppearance;
/* Faixas de frete grátis: copy dinâmica sobre regras reais, sem imagem com texto. */
(function () {
  if (typeof HERO === 'undefined' || typeof TPL === 'undefined') return;
  var themes = {
    cardapio: ['Motoboy verde', 'Entrega artesanal', 'Entrega roxa', 'Scooter menta', 'Hambúrguer coral', 'Pizza dourada'],
    vitrine: ['Rota azul', 'Entrega areia', 'Rota dourada', 'Van lavanda', 'Pacote rosé', 'Rota menta']
  };
  var simple = ['Texto discreto', 'Faixa na cor da loja', 'Contorno fino', 'Fundo suave', 'Etiqueta compacta'];
  function oferta(s) {
    var local = s && s.entrega && s.entrega.local;
    if (!local || local.on !== true) return null;
    var modo = typeof xModo === 'function' ? xModo(s) : 'bairro';
    var bairros = Array.isArray(local.bairros) ? local.bairros : [], nomes = bairros.filter(function (b) { return b && String(b.n || '').trim(); });
    if (modo === 'bairro' && !nomes.length) return null;
    var limite = Number(local.gratisAcima), podeMeta = Number.isFinite(limite) && limite > 0;
    var gratis = modo === 'bairro' && nomes.some(function (b) { return b.taxa != null && Number(b.taxa) === 0; });
    var fixa = modo === 'fixa' && Number(local.fixa != null ? local.fixa : (bairros[0] || {}).taxa) === 0;
    if (!podeMeta && !gratis && !fixa) return null;
    var ck = typeof UI !== 'undefined' && UI.ck || {};
    if (typeof UI !== 'undefined' && (UI.mesa || (UI.fgStoreId === s.id && ck.modo && ck.modo !== 'local'))) return null;
    var selected = modo === 'bairro' && typeof UI !== 'undefined' && UI.fgStoreId === s.id && ck.bairro !== '' && ck.bairro != null ? Number(ck.bairro) : -1;
    var bairro = Number.isInteger(selected) && selected >= 0 ? bairros[selected] : null;
    var min = Math.max(0, Number(local.minimo) || 0);
    var subtotal = typeof cartTotal === 'function' ? cartTotal(s) : 0;
    var meta = Math.max(podeMeta ? limite : 0, min);
    var titulo, detalhe;
    if (bairro && String(bairro.n || '').trim()) {
      var taxa = Number(bairro.taxa);
      if (taxa === 0 && subtotal >= min || podeMeta && subtotal >= meta) {
        titulo = 'Seu frete é grátis';
        detalhe = 'Entrega para ' + bairro.n + ' · ' + brl(subtotal) + ' no carrinho';
      } else if (podeMeta && taxa !== 0) {
        titulo = 'Faltam ' + brl(Math.max(0, meta - subtotal));
        detalhe = 'Para frete grátis em ' + bairro.n;
      } else if (taxa === 0) {
        titulo = 'Entrega grátis em ' + bairro.n;
        detalhe = min ? 'Pedido mínimo: ' + brl(min) : 'Consulte o prazo de entrega';
      } else return null;
    } else if (fixa) {
      titulo = 'Entrega grátis';
      detalhe = min ? 'Pedido mínimo de ' + brl(min) : 'Veja as condições da entrega local';
    } else if (podeMeta) {
      titulo = 'Frete grátis a partir de ' + brl(meta);
      detalhe = modo === 'bairro' ? 'Escolha o bairro para conferir seu frete' : modo === 'distancia' ? 'Válido na área de entrega da loja' : 'Válido para entrega local';
    } else {
      titulo = 'Entrega grátis em regiões selecionadas';
      detalhe = 'Escolha o bairro para conferir seu frete' + (min ? ' · mínimo ' + brl(min) : '');
    }
    return { titulo: titulo, detalhe: detalhe, selected: bairro ? selected : -1, bairros: modo === 'bairro' ? bairros : [] };
  }
  function templateType(s) { return s.tipo === 'comida' ? 'cardapio' : 'vitrine'; }
  function styleOf(s) {
    var chosen = Number(s.freteBanner);
    if (Number.isInteger(chosen) && chosen >= 1 && chosen <= 11) return chosen;
    var key = String(s.template || ''), seed = 0;
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    return seed % 3 + 1;
  }
  function art(tipo, v) {
    if (v > 6) return '';
    return '<img class="fg-art" src="/img/frete-gratis/' + tipo + '-' + v + (v <= 3 ? '-lado' : '') + '.svg" alt="" width="300" height="300">';
  }
  function simpleClass(v) { return v > 6 ? ' fg-simple fg-simple-'+v : ''; }
  function simplePalette(s) {
    var p=s.pal||{}, hex=function(k,f){return /^#[0-9a-f]{6}$/i.test(p[k])?p[k]:f;};
    return ' style="--fg-shop-bg:'+hex('bg','#ffffff')+';--fg-shop-text:'+hex('tx','#172032')+';--fg-shop-color:'+hex('p','#1d3fe0')+'"';
  }
  function faixa(s) {
    var o = oferta(s);
    if (!o) return '';
    var tipo = templateType(s), variant = styleOf(s);
    return '<div class="fg-wrap wrap"><div class="fg-banner fg-' + tipo + '-' + variant + (variant <= 3 ? ' fg-classic' : simpleClass(variant)) + '"' + (variant>6?simplePalette(s):'') + ' role="note" aria-label="' + esc(o.titulo + '. ' + o.detalhe) + '">' +
      art(tipo, variant) + '<div class="fg-copy"><strong>' + esc(o.titulo) + '</strong><span>' + esc(o.detalhe) + '</span><button type="button" class="fg-link" data-act="info">Ver condições de entrega →</button></div></div>' +
      (o.bairros.length ? '<label class="fg-region">Seu bairro <select data-in="ck.bairro" data-fg-bairro="1" aria-label="Seu bairro para calcular o frete"><option value="">Escolha o bairro</option>' + o.bairros.map(function (b, i) { return b && String(b.n || '').trim() ? '<option value="' + i + '"' + (o.selected === i ? ' selected' : '') + '>' + esc(b.n) + '</option>' : ''; }).join('') + '</select></label>' : '') + '</div>';
  }

  Object.keys(HERO).forEach(function (key) {
    var original = HERO[key];
    HERO[key] = function (s) { return original(s) + faixa(s); };
  });
  freteAppearance = function (s) {
    var tipo = templateType(s), selected = Number(s.freteBanner) || 0, v = styleOf(s), offer = oferta(s);
    return '<section class="card fg-styles" aria-label="Banner de frete grátis"' + simplePalette(s) + '><header><h3>Banner de frete grátis</h3><p>Escolha como a faixa aparece no seu cardápio. Isso não muda o valor nem as condições do frete.</p></header>' +
      '<div class="fg-panel-preview"><small>' + (offer ? 'PRÉVIA DO BANNER' : 'EXEMPLO DE COMO FICA') + '</small><div class="fg-banner fg-' + tipo + '-' + v + (v <= 3 ? ' fg-classic' : simpleClass(v)) + '">' +
        art(tipo, v) + '<div class="fg-copy"><strong>' + esc(offer ? offer.titulo : 'Frete grátis a partir de R$ 30,00') + '</strong><span>' + esc(offer ? offer.detalhe : 'O valor real vem das suas regras de entrega.') + '</span></div></div></div>' +
      '<div class="fg-gallery"><button type="button" data-act="fgtheme" data-v="0" aria-pressed="' + (selected === 0) + '"><span class="fg-thumb fg-auto">' + ic('brush', 26) + '</span><b>Automático</b></button>' +
      themes[tipo].concat(simple).map(function (label, i) {
        var v = i + 1;
        return '<button type="button" data-act="fgtheme" data-v="' + v + '" aria-pressed="' + (v === selected) + '"><span class="fg-thumb fg-' + tipo + '-' + v + (v <= 3 ? ' fg-classic' : simpleClass(v)) + '">' + art(tipo, v) + '<small>Frete grátis</small></span><b>' + esc(label) + '</b></button>';
      }).join('') + '</div><div class="fg-editor-note"><p>' + (offer ? 'As condições continuam no painel de Entregas.' : 'Sem uma condição de frete grátis ativa, o cliente não vê essa faixa.') + '</p><button type="button" class="btn sm" data-act="tab" data-v="entregas">Configurar entrega</button></div></section>';
  };
  ACT.fgtheme = function (d) {
    var n = Number(d.v);
    if (!Number.isInteger(n) || n < 0 || n > 11) return;
    if (n === 0) delete store().freteBanner;
    else store().freteBanner = n;
    save();
    toast('Modelo do banner atualizado.');
  };
  ACT.fgappearance = function () {
    UI.apsub = 'frete';
    return ACT.tab({v:'aparencia'});
  };
  if (typeof pEntregas === 'function') {
    var old = pEntregas;
    pEntregas = function (s) {
      return old(s) + '<section class="card fg-shortcut"><h3>Banner de frete grátis</h3><p>Escolha o visual em Aparência. As taxas continuam aqui em Entregas.</p><button type="button" class="btn sm" data-act="fgappearance">Editar em Aparência</button></section>';
    };
  }
  document.addEventListener('change', function (e) {
    if (!e.target || !e.target.getAttribute || e.target.getAttribute('data-in') !== 'ck.bairro') return;
    var s = typeof store === 'function' ? store() : null;
    if (!s) return;
    UI.fgStoreId = s.id;
    if (e.target.getAttribute('data-fg-bairro')) UI.ck.modo = 'local';
  }, true);
})();
