/* MINHAVIT · modelos "Cardápio Limpo": o padrão dos cardápios de delivery (capa, logo, status aberto/fechado,
   busca, categorias com emoji, destaques e cardápio em grade), mais limpo e com mais cuidado */
(function () {
  var C = function (id, nome, p, desc, img) { return { nome: nome, base: 'limpo', cat: 'limpo', tipo: 'comida', desc: desc, fh: 'jak', fb: 'jak', r: 'r', cs: '', pal: { n: nome, p: p, a: '#FFB800', bg: '#F5F6F8', tx: '#111827' }, img: img, icn: 'panela' }; };
  var NEW = {
    'limpo-roxo': C('limpo-roxo', 'Limpo Roxo', '#7C3AED', 'Cardápio limpo e direto: capa, logo, aberto ou fechado, frete grátis, busca, categorias com emoji e cardápio em grade.', 'img/vo-frango1.jpg'),
    'limpo-acai': C('limpo-acai', 'Limpo Açaí', '#D61F69', 'Cardápio limpo em rosa açaí: destaques no topo, promoções com selo de desconto e grade com foto grande.', 'img/ge-sundae.jpg'),
    'limpo-brasa': C('limpo-brasa', 'Limpo Brasa', '#E4002B', 'Cardápio limpo em vermelho, ótimo para hamburgueria, pizzaria e lanches.', 'img/bb-duplo.jpg'),
    'limpo-laranja': C('limpo-laranja', 'Limpo Laranja', '#EA580C', 'Cardápio limpo em laranja, para pizzaria, pastelaria e salgados.', 'img/fp-banner.jpg'),
    'limpo-verde': C('limpo-verde', 'Limpo Verde', '#0F9D58', 'Cardápio limpo em verde, para marmita, comida fit, japonês e hortifruti.', 'img/vo-colorido.jpg'),
    'limpo-azul': C('limpo-azul', 'Limpo Azul', '#1D3FE0', 'Cardápio limpo em azul, sério e confiável, para qualquer cardápio.', 'img/wo-sushi.jpg'),
    'limpo-preto': C('limpo-preto', 'Limpo Grafite', '#111827', 'Cardápio limpo em preto e branco, elegante, para adega, japonês e hamburgueria artesanal.', 'img/bb-classico.jpg')
  };
  var out = {}; Object.keys(NEW).forEach(function (k) { out[k] = NEW[k]; }); Object.keys(TPL).forEach(function (k) { if (!out[k]) out[k] = TPL[k]; });
  TPL = out;
  if (typeof TCAT !== 'undefined' && !TCAT.some(function (c) { return c[0] === 'limpo'; })) TCAT.splice(1, 0, ['limpo', '✨ Cardápio limpo']);
  if (typeof tplCard === 'function') { var _tc = tplCard; tplCard = function (t, on, act) { var d = TPL[t]; if (!d || d.base !== 'limpo') return _tc(t, on, act); d.base = 'app'; var h = _tc(t, on, act); d.base = 'limpo'; return h; }; }

  function emo(n) { var m = /^(\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*)\s*(.*)$/u.exec(String(n || '')); return m ? [m[1], m[2]] : ['', String(n || '')]; }
  function catN(c) { var e = emo(c.n); return (e[0] ? '<span class="lmce">' + e[0] + '</span>' : '') + esc(e[1]); }
  function entrega(s) { var e = s.entrega || {}, L = e.local || {}; if (!L.on) return ''; if (L.gratisAcima) return '<span class="lmpill ok">' + ic('moto', 15) + ' Frete grátis acima de ' + brl(L.gratisAcima) + '</span>'; return ''; }
  function tempo(s) { var e = s.entrega || {}, b = ((e.local || {}).bairros || [])[0]; var t = ((e.local || {}).on && b && b.tempo) || s.preparo || ''; return t ? '<span class="lmpill">' + ic('clock', 15) + ' ' + esc(t) + '</span>' : ''; }
  function card(p, s, mini) {
    var off = p.promo && p.promo < p.preco, c = s.cats.find(function (x) { return x.id === p.cat; }), ce = c ? emo(c.n) : ['', ''], from = typeof apFrom === 'function' && apFrom(p);
    var tag = off ? '<em class="lmoff">-' + apPct(p) + '%</em>' : p.dest && !mini ? '<em class="lmdst">DESTAQUE</em>' : '';
    var img = p.img || (p.imgs && p.imgs[0]);
    return '<button class="lmc' + (mini ? ' mini' : '') + '" data-act="prod" data-id="' + p.id + '"><span class="lmci">' + (img ? apImg(img, p.n) : '<span class="lmnoim">' + (ce[0] || '🍽️') + '</span>') + tag + '</span><span class="lmcb">' +
      (!mini && c ? '<small class="lmck">' + (ce[0] ? ce[0] + ' ' : '') + esc(ce[1]).toUpperCase() + '</small>' : '') + '<b>' + esc(p.n) + '</b>' +
      (!mini ? (p.serve ? '<small class="lmcs">Serve ' + p.serve + (p.serve > 1 ? ' pessoas' : ' pessoa') + '</small>' : p.d ? '<small class="lmcs">' + esc(p.d) + '</small>' : '') : '') +
      '<span class="lmcp"><span>' + (from ? '<small>a partir de</small>' : '') + '<b>' + brl(p.promo || p.preco) + '</b>' + (off ? '<s>' + brl(p.preco) + '</s>' : '') + '</span><i class="lmplus" aria-hidden="true">' + ic('plus', 18, 3) + '</i></span></span></button>';
  }
  HERO.limpo = function (s) {
    var im = heroImg(s), aberto = isOpen(s), txt = openTxt(s);
    return '<div class="lmh">' + (im ? '<div class="lmcv"><img src="' + esc(String(im).split('#')[0]) + '" alt=""></div>' : '<div class="lmcv lmcv0">' + bannerHTML(s, 200) + '</div>') +
      '<div class="wrap"><div class="lmhc"><div class="lmlg">' + logoSVG(s, 92) + '</div><div class="lmht"><h1 class="ttl">' + esc(s.nome) + '</h1><span class="lmst ' + (aberto || s.tipo !== 'comida' ? 'on' : 'off') + '"><i></i>' + esc(txt) + '</span></div>' +
      (s.bio ? '<p class="lmbio">' + esc(s.bio) + '</p>' : '') +
      '<div class="lmpills"><button class="lmpill lmbtn" data-act="info">' + ic('info', 15) + ' Informações da loja</button>' + tempo(s) + entrega(s) + (s.cidade ? '<span class="lmpill">' + ic('pin', 15) + ' ' + esc(String(s.cidade).split('/')[0]) + '</span>' : '') + '</div></div></div></div>';
  };
  BODY.limpo = function (s) {
    var cats = s.cats.filter(function (c) { return s.prods.some(function (p) { return p.cat === c.id && p.ativo !== false; }); });
    var d = s.prods.filter(function (p) { return p.dest && p.ativo !== false; }).slice(0, 10);
    var chips = [{ id: 'todos', n: 'Todos' }].concat(d.length ? [{ id: DEST, n: '⭐ Em destaque' }] : []).concat(cats);
    var nav = '<div class="lmnav"><div class="wrap"><label class="lmsrch">' + ic('search', 19) + '<input data-in="q" value="' + esc(UI.q || '') + '" placeholder="O que você está procurando hoje?" aria-label="Buscar no cardápio"></label><div class="lmchips">' + chips.map(function (c) { return '<button class="' + (UI.cat === c.id ? 'on' : '') + '" data-act="apcat" data-id="' + esc(c.id) + '">' + catN(c) + '</button>'; }).join('') + '</div></div></div>';
    var dst = UI.cat === 'todos' && !UI.q && d.length ? '<div class="wrap"><h2 class="lmsec"><span class="lmsi">' + ic('star', 16) + '</span>Destaques</h2><div class="lmcar">' + d.map(function (p) { return card(p, s, true); }).join('') + '</div></div>' : '';
    var list = bySections(s, function (l, s2, t) { return '<h2 class="lmsec">' + catN({ n: t }) + '</h2><div class="lmgrid">' + l.map(function (p) { return card(p, s2); }).join('') + '</div>'; });
    return nav + dst + (UI.cat === 'todos' && !UI.q ? '<div class="wrap"><h2 class="lmh2">Cardápio completo</h2></div>' : '') + '<div id="aplist"></div>' + list;
  };
  if (typeof render === 'function') try { render(); } catch (e) {}
})();
