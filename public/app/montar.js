/* MINHAVIT · montadores (como o de pizza) para outros nichos: hambúrguer, açaí e sorvete, marmita, poke e sushi, salada.
   - Recursos: liga cada montador e ajusta as etapas (nome, mínimo, máximo, quantas grátis, opções e preços).
   - Editor do item: interruptor "Este item é montável" e qual montador usa.
   - Loja: o cliente monta etapa por etapa, com foto real das opções, contador "0/3" e botão que avisa o que falta.
   - O servidor recalcula o preço (lib/app/montar.ts). Preço = preço do item + opções; as primeiras N de cada etapa podem ser grátis. */
(function () {
  if (typeof store !== 'function') return;
  var O = function (n, p, img) { return { n: n, p: p || 0, img: img ? 'ing:' + img : '' }; };
  var MTDEF = {
    burger: { t: 'Monte seu hambúrguer', e: '🍔', d: 'Pão, carne, ponto, queijo, adicionais e molhos.', etapas: [
      { n: 'Pão', min: 1, max: 1, free: 0, ops: [O('Pão brioche', 0, 'pao-hamburguer'), O('Pão australiano', 200, 'pao-hamburguer'), O('Pão tradicional', 0, 'pao-hamburguer'), O('Pão sem glúten', 400, 'pao-integral')] },
      { n: 'Carne', min: 1, max: 3, free: 1, ops: [O('Blend bovino 150 g', 900, 'carne-hamburguer'), O('Smash 90 g', 600, 'carne-hamburguer'), O('Frango empanado', 700, 'frango-empanado'), O('Costela desfiada', 1000, 'costela')] },
      { n: 'Ponto da carne', min: 1, max: 1, free: 0, ops: [O('Mal passada'), O('Ao ponto'), O('Bem passada')] },
      { n: 'Queijo', min: 0, max: 2, free: 1, ops: [O('Cheddar', 300, 'cheddar'), O('Mussarela', 300, 'mussarela'), O('Queijo prato', 300, 'queijo-prato'), O('Catupiry', 400, 'requeijao'), O('Cheddar cremoso', 400, 'cheddar-cremoso')] },
      { n: 'Adicionais', min: 0, max: 6, free: 0, ops: [O('Bacon', 500, 'bacon'), O('Ovo', 250, 'ovo'), O('Cebola caramelizada', 300, 'cebola-caramelizada'), O('Picles', 200, 'picles'), O('Alface', 0, 'alface'), O('Tomate', 0, 'tomate'), O('Cebola roxa', 0, 'cebola-roxa'), O('Anéis de cebola', 500, 'aneis-cebola')] },
      { n: 'Molhos', min: 0, max: 3, free: 2, ops: [O('Maionese da casa', 150, 'maionese'), O('Barbecue', 150, 'barbecue'), O('Ketchup', 150, 'ketchup'), O('Mostarda', 150, 'mostarda'), O('Maionese verde', 150, 'maionese-verde'), O('Molho de alho', 150, 'molho-alho')] }
    ] },
    acai: { t: 'Monte seu açaí', e: '🍧', d: 'Tamanho, creme, frutas, complementos e cobertura.', etapas: [
      { n: 'Tamanho', min: 1, max: 1, free: 0, ops: [O('Copo 300 ml', 0, 'acai'), O('Copo 500 ml', 400, 'acai'), O('Copo 700 ml', 800, 'acai'), O('Barca 1 litro', 1700, 'acai-morango')] },
      { n: 'Creme', min: 1, max: 2, free: 2, ops: [O('Açaí puro', 0, 'acai'), O('Açaí com banana', 0, 'acai-banana'), O('Açaí com morango', 0, 'acai-morango'), O('Açaí zero', 0, 'acai-zero'), O('Creme de ninho', 300, 'creme-ninho-trufado'), O('Creme de cupuaçu', 300, 'creme-maracuja')] },
      { n: 'Frutas', min: 0, max: 4, free: 2, ops: [O('Morango', 300, 'morango'), O('Banana', 200, 'banana'), O('Kiwi', 300, 'kiwi'), O('Manga', 250, 'manga'), O('Uva', 250, 'uva')] },
      { n: 'Complementos', min: 0, max: 6, free: 3, ops: [O('Granola', 200, 'granola'), O('Leite em pó', 200, 'leite-em-po'), O('Paçoca', 200, 'pacoca'), O('Amendoim', 200, 'amendoim'), O('Confete', 250, 'confeitos-coloridos'), O('Gotas de chocolate', 250, 'gotas-chocolate'), O('Cereal de chocolate', 250, 'cereal-chocolate'), O('Jujuba', 200, 'jujuba'), O('Marshmallow', 250, 'marshmallow'), O('Coco ralado', 200, 'coco-ralado')] },
      { n: 'Cobertura', min: 0, max: 2, free: 1, ops: [O('Leite condensado', 200, 'leite-condensado'), O('Calda de chocolate', 200, 'calda-chocolate'), O('Calda de morango', 200, 'calda-morango'), O('Mel', 200, 'mel'), O('Doce de leite', 250, 'doce-de-leite')] },
      { n: 'Turbine', min: 0, max: 3, free: 0, ops: [O('Creme de avelã', 500, 'creme-avela'), O('Creme de ninho trufado', 450, 'creme-ninho-trufado'), O('Brigadeiro', 400, 'brigadeiro'), O('Bombom', 400, 'bombom')] }
    ] },
    marmita: { t: 'Monte sua marmita', e: '🍱', d: 'Tamanho, base, mistura, acompanhamentos e bebida.', etapas: [
      { n: 'Tamanho', min: 1, max: 1, free: 0, ops: [O('Pequena (P)'), O('Média (M)', 300), O('Grande (G)', 700)] },
      { n: 'Base', min: 1, max: 3, free: 3, ops: [O('Arroz branco'), O('Arroz integral', 0, 'pao-integral'), O('Feijão carioca'), O('Feijão tropeiro'), O('Macarrão', 0, 'molho-tomate'), O('Purê de batata')] },
      { n: 'Mistura', min: 1, max: 2, free: 1, ops: [O('Frango grelhado', 600, 'frango-assado'), O('Bife acebolado', 800, 'bife-cru'), O('Carne de panela', 800, 'carne-moida'), O('Frango assado', 600, 'frango-assado'), O('Costela', 1000, 'costela'), O('Peixe grelhado', 900, 'salmao-grelhado'), O('Almôndega', 700, 'almondega')] },
      { n: 'Acompanhamentos', min: 0, max: 3, free: 2, ops: [O('Farofa', 200, 'farofa-biscoito'), O('Vinagrete', 200, 'tomate'), O('Salada verde', 200, 'salada'), O('Batata frita', 400, 'batata-frita'), O('Ovo frito', 250, 'ovo'), O('Legumes no vapor', 300, 'brocolis')] },
      { n: 'Bebida', min: 0, max: 1, free: 0, ops: [O('Refrigerante lata', 600, 'lata-cola'), O('Guaraná lata', 600, 'lata-guarana'), O('Suco natural', 700, 'suco-laranja'), O('Água', 300, 'agua-sem-gas')] }
    ] },
    poke: { t: 'Monte seu poke', e: '🍣', d: 'Tamanho, base, proteína, toppings, crocantes e molho.', etapas: [
      { n: 'Tamanho', min: 1, max: 1, free: 0, ops: [O('Regular', 0, 'sushi'), O('Grande', 1000, 'sushi')] },
      { n: 'Base', min: 1, max: 1, free: 0, ops: [O('Arroz de sushi'), O('Arroz integral'), O('Mix de folhas', 0, 'alface'), O('Quinoa', 300)] },
      { n: 'Proteína', min: 1, max: 2, free: 1, ops: [O('Salmão', 900, 'salmao'), O('Atum', 900), O('Camarão', 1100, 'camarao'), O('Frango teriyaki', 600, 'frango-desfiado'), O('Salmão grelhado', 900, 'salmao-grelhado')] },
      { n: 'Toppings', min: 0, max: 6, free: 4, ops: [O('Manga', 250, 'manga'), O('Abacate', 300, 'abacate'), O('Pepino', 200), O('Cebola roxa', 200, 'cebola-roxa'), O('Milho', 200, 'milho'), O('Edamame', 300, 'ervilha'), O('Tomate', 200, 'tomate'), O('Cream cheese', 300, 'requeijao')] },
      { n: 'Crocantes', min: 0, max: 2, free: 1, ops: [O('Gergelim', 150), O('Couve crispy', 200), O('Cebola crispy', 200, 'aneis-cebola'), O('Amendoim', 200, 'amendoim')] },
      { n: 'Molho', min: 1, max: 2, free: 1, ops: [O('Shoyu', 150, 'shoyu'), O('Tarê', 150, 'barbecue'), O('Maionese de wasabi', 200, 'maionese-verde'), O('Molho de pimenta', 150, 'molho-pimenta'), O('Ponzu', 150, 'suco-limao')] }
    ] },
    salada: { t: 'Monte sua salada', e: '🥗', d: 'Tamanho, folhas, legumes, proteína, extras e molho.', etapas: [
      { n: 'Tamanho', min: 1, max: 1, free: 0, ops: [O('Média', 0, 'salada'), O('Grande', 700, 'salada')] },
      { n: 'Folhas', min: 1, max: 2, free: 2, ops: [O('Alface', 0, 'alface'), O('Rúcula'), O('Agrião'), O('Mix de folhas', 0, 'salada')] },
      { n: 'Legumes', min: 0, max: 6, free: 4, ops: [O('Tomate', 200, 'tomate'), O('Cenoura', 200), O('Pepino', 200), O('Beterraba', 200), O('Brócolis', 250, 'brocolis'), O('Milho', 200, 'milho'), O('Cebola roxa', 200, 'cebola-roxa'), O('Tomate seco', 300, 'tomate-seco')] },
      { n: 'Proteína', min: 0, max: 2, free: 0, ops: [O('Frango grelhado', 800, 'frango-assado'), O('Ovo cozido', 300, 'ovo'), O('Atum', 900), O('Queijo branco', 600, 'queijo-minas'), O('Salmão grelhado', 1200, 'salmao-grelhado')] },
      { n: 'Extras', min: 0, max: 3, free: 0, ops: [O('Croutons', 300, 'pao-frances'), O('Castanhas', 500, 'castanha'), O('Abacate', 500, 'abacate'), O('Azeitonas', 300, 'azeitona'), O('Parmesão', 400, 'parmesao')] },
      { n: 'Molho', min: 1, max: 1, free: 0, ops: [O('Mostarda e mel', 0, 'mel'), O('Caesar', 0, 'maionese'), O('Iogurte e ervas', 0, 'maionese-verde'), O('Azeite e limão', 0, 'azeite')] }
    ] }
  };
  var MTK = ['burger', 'acai', 'marmita', 'poke', 'salada'];
  var SEGMT = { hamburguer: 'burger', lanches: 'burger', acai: 'acai', marmitas: 'marmita', fit: 'salada', japones: 'poke' };
  window.MTDEF = MTDEF;
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function mtCfg(s, k) { return s && s.mt && s.mt[k]; }
  function mtOn(s, p) { return !!(s && s.tipo === 'comida' && p && p.mt && s.mt && s.mt[p.mt] && s.mt[p.mt].on); }
  window.mtOn = mtOn;
  function money(c) { return typeof window.money === 'function' ? window.money(c) : (c / 100).toFixed(2).replace('.', ','); }
  function cents(v) { return Math.round(parseFloat(String(v).replace(/\./g, '').replace(',', '.')) * 100) || 0; }

  /* preço: igual ao servidor */
  function mtCalc(s, p, sel) {
    var M = s.mt[p.mt], extra = 0, ops = [], falta = null;
    (M.etapas || []).forEach(function (E, i) {
      var idx = (sel[i] || []).filter(function (n) { return E.ops[n] && E.ops[n].off !== true; }), free = +E.free || 0, nomes = [];
      idx.forEach(function (n, j) { var o = E.ops[n], v = j < free ? 0 : (+o.p || 0); extra += v; nomes.push(o.n + (v ? ' (+' + brl(v) + ')' : '')); });
      if (nomes.length) ops.push(E.n + ': ' + nomes.join(', '));
      if (!falta && idx.length < (+E.min || 0)) falta = { i: i, t: (E.cta || ('Escolha ' + (E.min > 1 ? E.min + ' em ' : '') + artigo(E.n))) };
    });
    return { extra: extra, ops: ops, falta: falta };
  }
  function artigo(n) { var f = /^(base|mistura|carne|proteína|cobertura|bebida|fruta)/i.test(n) ? 'a ' : /s$/i.test(n) ? 'os ' : 'o '; return f + String(n).toLowerCase(); }

  /* ---------- na loja: o montador ---------- */
  var _sh = sheetHTML;
  sheetHTML = function () {
    var sh = UI.sheet; if (!sh || sh.kind) return _sh();
    var s = store(sh.sid), p = s && s.prods.find(function (x) { return x.id === sh.pid; }); if (!mtOn(s, p)) return _sh();
    var M = s.mt[p.mt], D = MTDEF[p.mt] || {}, sel = sh.mt || (sh.mt = M.etapas.map(function () { return []; })), C = mtCalc(s, p, sel), base = p.promo || p.preco || 0;
    var resumo = [];
    M.etapas.forEach(function (E, i) { (sel[i] || []).forEach(function (n) { var o = E.ops[n]; if (o) resumo.push('<span class="mtchip">' + (o.img ? '<i>' + prodImg(o.img, o.n) + '</i>' : '') + esc(o.n) + '</span>'); }); });
    var etapas = M.etapas.map(function (E, i) {
      var ch = sel[i] || [], free = +E.free || 0, max = Math.max(1, +E.max || 1), min = +E.min || 0, ok = ch.length >= min, full = ch.length >= max;
      var q = (sh.mtq || {})[i] || '', L = E.ops.map(function (o, j) { return [o, j]; }).filter(function (x) { return x[0].off !== true && (!q || apNorm(x[0].n).indexOf(apNorm(q)) >= 0); });
      var hint = (min ? 'Escolha ' + (min === max ? min : min + ' a ' + max) : 'Escolha até ' + max) + (free ? ' · ' + (free === 1 ? 'a 1ª é grátis' : 'as ' + free + ' primeiras são grátis') : '');
      return '<div class="pzs mts" id="mte' + i + '"><div class="pzh mth"><span><b>' + (i + 1) + '. ' + esc(E.n) + '</b><small>' + esc(hint) + '</small></span><span class="mtcnt">' + ch.length + '/' + max + '</span>' + (min ? (ok ? '<span class="apok">' + ic('check', 14) + '</span>' : '<span class="apob">Obrigatório</span>') : '<small class="mut">opcional</small>') + '</div>' +
        (E.ops.length > 8 ? '<label class="mtq">' + ic('search', 16) + '<input class="inp" data-in="mtq.' + i + '" value="' + esc(q) + '" placeholder="Buscar em ' + esc(String(E.n).toLowerCase()) + '"></label>' : '') +
        L.map(function (x) {
          var o = x[0], j = x[1], pos = ch.indexOf(j), on = pos >= 0, gratis = on ? pos < free : ch.length < free, v = +o.p || 0;
          var pr = v ? (gratis ? '<em class="mtfree"><s>+ ' + brl(v) + '</s> grátis</em>' : '<em>+ ' + brl(v) + '</em>') : '<em class="mtfree">grátis</em>';
          return '<button class="pzo mto' + (on ? ' on' : '') + (!on && full && max > 1 ? ' dis' : '') + '" data-act="mtop" data-e="' + i + '" data-o="' + j + '" aria-pressed="' + on + '">' + (o.img ? '<span class="mtim">' + prodImg(o.img, o.n) + '</span>' : '') + '<span class="mtn"><b>' + esc(o.n) + '</b></span>' + pr + '<i class="mtck' + (max === 1 ? ' rd' : '') + '">' + (on ? ic('check', 15, 3) : '') + '</i></button>';
        }).join('') + (!L.length ? '<p class="mut">Nada com “' + esc(q) + '”.</p>' : '') + '</div>';
    }).join('');
    var tot = (base + C.extra) * sh.qtd, closed = !isOpen(s);
    var foot = '<div class="pzfoot mtfoot">' + (closed ? '<div class="pzclosed">' + esc(openTxt(s)) + ' · você pode montar a sacola e agendar.</div>' : '') + '<div class="pzfr"><div class="stp pzq"><button data-act="qm" aria-label="Menos">−</button><b>' + sh.qtd + '</b><button data-act="qp" aria-label="Mais">+</button></div>' + (C.falta ? '<button class="go apmiss" data-act="mtfalta">' + esc(C.falta.t.charAt(0).toUpperCase() + C.falta.t.slice(1)) + '</button>' : '<button class="go" data-act="mtadd">Adicionar <span>' + brl(tot) + '</span></button>') + '</div></div>';
    return '<div class="scrim" data-act="closesheet"><div class="sheet ps pzsheet mtsheet ' + (typeof sfCls === 'function' ? sfCls(s) : 't-' + s.template) + '" style="' + vars(s) + '" data-stop="1" role="dialog" aria-label="' + esc(D.t || 'Montar') + ' ' + esc(p.n) + '"><button class="x" data-act="closesheet" aria-label="Fechar">×</button><div class="pzimg">' + prodImg(p.img, p.n) + '</div><div class="pzbody"><small class="pzk">' + esc(String(M.t || 'Monte o seu').toUpperCase()) + '</small><h2>' + esc(p.n) + '</h2>' + (p.d ? '<p class="mut">' + esc(p.d) + '</p>' : '') + (base ? '<p class="mtbase">A partir de <b>' + brl(base) + '</b> + o que você escolher</p>' : '') +
      (resumo.length ? '<div class="mtres"><small>Seu pedido até agora</small><div>' + resumo.join('') + '</div></div>' : '') + etapas +
      '<label class="lbl" style="margin-top:6px">Alguma observação?<textarea class="inp" data-in="obs" rows="2" placeholder="Ex.: sem cebola, molho à parte">' + esc(sh.obs || '') + '</textarea></label></div>' + foot + '</div></div>';
  };
  Object.assign(ACT, {
    mtop: function (d) {
      var sh = UI.sheet, s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }), E = s.mt[p.mt].etapas[+d.e], ch = sh.mt[+d.e], j = +d.o, max = Math.max(1, +E.max || 1), at = ch.indexOf(j);
      if (at >= 0) ch.splice(at, 1);
      else if (max === 1) { ch.length = 0; ch.push(j); }
      else if (ch.length < max) ch.push(j);
      else { toast('Em “' + E.n + '” dá para escolher até ' + max); return; }
      /* etapa completa: rola para a próxima */
      if (max === 1 && at < 0) setTimeout(function () { var el = document.getElementById('mte' + (+d.e + 1)); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    },
    mtfalta: function () {
      var sh = UI.sheet, s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }), C = mtCalc(s, p, sh.mt);
      if (C.falta) { toast(C.falta.t.charAt(0).toUpperCase() + C.falta.t.slice(1)); var el = document.getElementById('mte' + C.falta.i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return 'nav';
    },
    mtadd: function () {
      var sh = UI.sheet, s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }), C = mtCalc(s, p, sh.mt); if (C.falta) return;
      UI.cart.push({ key: uid(), sid: s.id, pid: p.id, n: p.n, img: p.img, qtd: sh.qtd, preco: p.promo || p.preco || 0, extra: C.extra, ops: C.ops, obs: sh.obs || '', sel: { mt: { k: p.mt, e: sh.mt.map(function (x) { return x.slice(); }) } } });
      UI.sheet = null; toast(((MTDEF[p.mt] || {}).e || '✅') + ' Na sacola!');
    }
  });
  if (typeof setIn === 'function') {
    var _siL = setIn;
    setIn = function (k, v, ch) { var m = /^mtq\.(\d+)$/.exec(k); if (m && UI.sheet) { UI.sheet.mtq = UI.sheet.mtq || {}; UI.sheet.mtq[m[1]] = String(v).slice(0, 30); return; } return _siL(k, v, ch); };
  }
  /* "a partir de" nos cartões */
  if (typeof apFrom === 'function') { var _af = apFrom; apFrom = function (p) { try { var s = store(); if (mtOn(s, p)) return true; } catch (e) {} return _af(p); }; }
  /* abrir o item montável sempre abre o montador (mesmo nos modelos que adicionam direto) */
  var _prod = ACT.prod;
  if (_prod) ACT.prod = function (d) { var r = _prod.apply(this, arguments); try { var s = store(), p = s.prods.find(function (x) { return x.id === d.id; }); if (mtOn(s, p) && (!UI.sheet || UI.sheet.pid !== p.id)) UI.sheet = { sid: s.id, pid: p.id, qtd: 1, sel: {}, obs: '' }; } catch (e) {} return r; };

  if (window.MV_MODE !== 'painel' && !window.MV_DEMO) return;

  /* ---------- painel: Recursos ---------- */
  function card(s) {
    var mt = s.mt || {}, aberto = UI.mtopen;
    return '<section class="card" id="mtcard"><h3>🧩 Montadores</h3><div class="mut" style="font-size:14px;margin-bottom:6px">O cliente monta o item etapa por etapa, com foto de cada opção. Ligue o montador e depois, no Cardápio, ligue “Este item é montável” no item.</div>' +
      MTK.map(function (k) {
        var D = MTDEF[k], M = mt[k], on = !!(M && M.on), n = s.prods.filter(function (p) { return p.mt === k; }).length;
        return '<div class="mtrow"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px"><span><b>' + D.e + ' ' + esc(D.t) + '</b><small class="mut">' + esc(D.d) + (on ? ' · ' + (n ? n + ' ite' + (n > 1 ? 'ns' : 'm') + ' usando' : 'nenhum item ligado ainda') : '') + '</small></span><button class="sw' + (on ? ' on' : '') + '" data-act="mton" data-v="' + k + '" aria-label="' + esc(D.t) + '"></button></div>' +
          (on ? '<button class="btn sm" data-act="mtedit" data-v="' + k + '" style="align-self:flex-start;margin-top:8px">' + (aberto === k ? 'Fechar etapas' : 'Editar etapas e preços') + '</button>' : '') + (on && aberto === k ? editor(s, k) : '') + '</div>';
      }).join('') + '</section>';
  }
  function editor(s, k) {
    var M = s.mt[k];
    return '<div class="mted">' + M.etapas.map(function (E, i) {
      return '<div class="mtee"><div class="row" style="flex-wrap:nowrap;gap:8px"><input class="inp" data-in="mte.' + k + '.' + i + '.n" value="' + esc(E.n) + '" aria-label="Nome da etapa" style="font-weight:700"><button class="btn sm" data-act="mtedel" data-v="' + k + '.' + i + '" aria-label="Remover etapa">×</button></div>' +
        '<div class="mtnum"><label>Mínimo<input class="inp" data-in="mte.' + k + '.' + i + '.min" value="' + (+E.min || 0) + '" inputmode="numeric"></label><label>Máximo<input class="inp" data-in="mte.' + k + '.' + i + '.max" value="' + (+E.max || 1) + '" inputmode="numeric"></label><label>Grátis<input class="inp" data-in="mte.' + k + '.' + i + '.free" value="' + (+E.free || 0) + '" inputmode="numeric"></label></div>' +
        E.ops.map(function (o, j) { return '<div class="row mtopr" style="flex-wrap:nowrap;gap:6px">' + (o.img ? '<span class="mtim sm">' + prodImg(o.img, o.n) + '</span>' : '<span class="mtim sm mtnoim"></span>') + '<input class="inp" data-in="mto.' + k + '.' + i + '.' + j + '.n" value="' + esc(o.n) + '" aria-label="Opção"><input class="inp" style="width:92px;flex:none" data-in="mto.' + k + '.' + i + '.' + j + '.p" value="' + money(+o.p || 0) + '" inputmode="decimal" aria-label="Preço"><button class="btn sm" data-act="mtodel" data-v="' + k + '.' + i + '.' + j + '" aria-label="Remover opção">×</button></div>'; }).join('') +
        '<button class="btn sm" data-act="mtoadd" data-v="' + k + '.' + i + '" style="align-self:flex-start">+ Opção</button></div>';
    }).join('') + '<div class="row" style="gap:8px"><button class="btn sm" data-act="mteadd" data-v="' + k + '">+ Etapa</button><button class="btn sm" data-act="mtreset" data-v="' + k + '">Voltar ao padrão</button></div><small class="mut">Preço = preço do item + opções. Coloque no item o preço do menor tamanho; os tamanhos maiores somam a diferença. “Grátis” = quantas primeiras escolhas da etapa não cobram.</small></div>';
  }
  var _pr = pRecursos;
  pRecursos = function (s) {
    var h = _pr(s); if (s.tipo !== 'comida') return h;
    var i = h.indexOf('<section class="card" id="pzcard">');
    if (i >= 0) { var j = h.indexOf('</section>', i) + 10; return h.slice(0, j) + card(s) + h.slice(j); }
    var k = h.indexOf('</div></div>', h.indexOf('Recursos da loja')); return k > 0 ? h.slice(0, k + 12) + card(s) + h.slice(k + 12) : card(s) + h;
  };
  function get(path) { var a = path.split('.'), s = store(); return { s: s, k: a[0], i: +a[1], j: a[2] != null ? +a[2] : null, M: s.mt && s.mt[a[0]] }; }
  Object.assign(ACT, {
    mton: function (d) { var s = store(); s.mt = s.mt || {}; if (!s.mt[d.v]) { s.mt[d.v] = { on: true, etapas: clone(MTDEF[d.v].etapas) }; UI.mtopen = d.v; } else s.mt[d.v].on = !s.mt[d.v].on; save(); },
    mtedit: function (d) { UI.mtopen = UI.mtopen === d.v ? null : d.v; },
    mtedel: function (d) { var g = get(d.v); if (g.M.etapas.length < 2) { toast('Deixe pelo menos uma etapa'); return; } if (!confirm('Remover a etapa “' + g.M.etapas[g.i].n + '”?')) return; g.M.etapas.splice(g.i, 1); save(); },
    mteadd: function (d) { var g = get(d.v + '.0'); g.M.etapas.push({ n: 'Nova etapa', min: 0, max: 3, free: 0, ops: [{ n: 'Opção', p: 0, img: '' }] }); save(); },
    mtoadd: function (d) { var g = get(d.v); g.M.etapas[g.i].ops.push({ n: 'Nova opção', p: 0, img: '' }); save(); },
    mtodel: function (d) { var g = get(d.v), E = g.M.etapas[g.i]; if (E.ops.length < 2) { toast('Deixe pelo menos uma opção'); return; } E.ops.splice(g.j, 1); save(); },
    mtreset: function (d) { if (!confirm('Voltar as etapas e preços para o padrão?')) return; store().mt[d.v].etapas = clone(MTDEF[d.v].etapas); save(); }
  });
  var _si = setIn;
  setIn = function (k, v, ch) {
    var m = /^mte\.(\w+)\.(\d+)\.(n|min|max|free)$/.exec(k);
    if (m) { var E = store().mt[m[1]].etapas[+m[2]]; if (!E) return; if (m[3] === 'n') E.n = String(v).slice(0, 40); else E[m[3]] = Math.max(m[3] === 'max' ? 1 : 0, Math.min(20, parseInt(v, 10) || 0)); if (E.min > E.max) E.min = E.max; save(); return; }
    m = /^mto\.(\w+)\.(\d+)\.(\d+)\.(n|p)$/.exec(k);
    if (m) { var o = store().mt[m[1]].etapas[+m[2]].ops[+m[3]]; if (!o) return; if (m[4] === 'n') { o.n = String(v).slice(0, 40); if (!o.img && typeof ingGuess === 'function') { var g = ingGuess(o.n); if (g) o.img = 'ing:' + g; } } else o.p = cents(v); save(); return; }
    return _si(k, v, ch);
  };

  /* ---------- painel: editor do item ---------- */
  var _eh = editHTML;
  editHTML = function () {
    var h = _eh(), s = store(), p = UI.edit; if (!p || s.tipo !== 'comida') return h;
    var ligados = MTK.filter(function (k) { return s.mt && s.mt[k] && s.mt[k].on; });
    var on = !!p.mt;
    var box = '<div class="pzed mted2"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:10px"><span><b>🧩 Este item é montável</b><br><small class="mut">' + (ligados.length ? 'O cliente monta etapa por etapa no montador escolhido.' : 'Ligue um montador em Recursos › Montadores.') + '</small></span><button class="sw' + (on ? ' on' : '') + '" data-act="mtitem" aria-label="Este item é montável"' + (ligados.length || on ? '' : ' disabled') + '></button></div>' +
      (on ? '<div class="xseg" style="margin-top:10px">' + MTK.filter(function (k) { return ligados.indexOf(k) >= 0 || p.mt === k; }).map(function (k) { return '<button class="' + (p.mt === k ? 'on' : '') + '" data-act="mtitemk" data-v="' + k + '">' + MTDEF[k].e + ' ' + esc(MTDEF[k].t.replace(/^Monte (seu|sua) /, '')) + '</button>'; }).join('') + '</div><small class="mut">Coloque o preço do menor tamanho. O cliente vê “a partir de” e o total vai somando o que ele escolher.</small>' : '') + '</div>';
    if (h.indexOf('<div class="pzed">') >= 0) return h.replace('<div class="pzed">', box + '<div class="pzed">');
    return h.replace(/(<div class="grid" style="grid-template-columns:1fr 1fr 1fr">)/, box + '$1');
  };
  var _spM = ACT.saveprod;
  ACT.saveprod = function (d) { var p = UI.edit; if (p && p.mt && !(p.preco > 0)) { toast('Coloque o preço do item (o do menor tamanho)'); return; } return _spM.apply(this, arguments); };
  Object.assign(ACT, {
    mtitem: function () { var p = UI.edit, s = store(); if (p.mt) { delete p.mt; return; } var l = MTK.filter(function (k) { return s.mt && s.mt[k] && s.mt[k].on; }); if (!l.length) { toast('Ligue um montador em Recursos › Montadores'); return; } p.mt = l.indexOf(SEGMT[s.segId]) >= 0 ? SEGMT[s.segId] : l[0]; if (Array.isArray(p.pz)) delete p.pz; },
    mtitemk: function (d) { UI.edit.mt = d.v; }
  });
  /* loja nova de hambúrguer, açaí, marmita, japonês ou fit já nasce com o montador certo ligado */
  var _wc = ACT.wcreate;
  if (_wc && typeof previewStore === 'function') {
    var _pv = previewStore;
    previewStore = function (w) { var o = _pv.apply(this, arguments); try { var k = SEGMT[w && w.seg]; if (k && o.tipo === 'comida') { o.mt = o.mt || {}; if (!o.mt[k]) o.mt[k] = { on: true, etapas: clone(MTDEF[k].etapas) }; } } catch (e) {} return o; };
  }
})();
