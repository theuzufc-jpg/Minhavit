/* MINHAVIT · modelos montados por partes: cada modelo tem uma ESTRUTURA diferente, não só outra cor.
   Partes: 9 capas × 6 jeitos de mostrar categorias × 7 tipos de cartão de produto × 8 ordens de seções.
   TPL[k].mx = { h, c, p, o } escolhe as partes. Base: 'mix'. Usa os pedaços de estilos.js (window.ES). */
(function () {
  if (typeof HERO === 'undefined' || !window.ES) return;
  var E = window.ES;
  function food(s) { return s.tipo === 'comida'; }
  function mx(s) { return (TPL[s.template] || {}).mx || { h: 'full', c: 'circ', p: 'v', o: 0 }; }
  function all() { return UI.cat === 'todos' && !UI.q; }
  function cta(s, txt) { return food(s) ? '<button class="esbt" data-act="apcat" data-id="todos">' + (txt || 'Ver o cardápio') + ' ' + ic('arrow', 16) + '</button>' : '<button class="esbt" data-act="lpgo">' + (txt || 'Ver produtos') + ' ' + ic('arrow', 16) + '</button>'; }
  function catAct(s, id) { return (food(s) ? 'data-act="apcat"' : 'data-act="lpcat"') + ' data-id="' + esc(id) + '" data-v="' + esc(id) + '"'; }
  function pim(p) { var im = pImgs(p)[0] || p.img; return im ? galImg(im, p.n) : '<span class="mxnoim">' + ic('box', 26) + '</span>'; }
  function comFoto(s) { return E.ativos(s).filter(function (p) { return p.img && String(p.img).indexOf('svg:') !== 0; }); }
  function kick(s) { return '<span class="esk">' + esc(s.segmento || (food(s) ? 'Cardápio' : 'Loja')) + (E.cidade(s) ? ' · ' + esc(E.cidade(s)) : '') + '</span>'; }
  function txt(s) { var b = E.h2(s); return '<h1 class="ttl">' + esc(E.h1(s)) + '</h1>' + (b ? '<p>' + esc(b) + '</p>' : ''); }
  function info(s) { return food(s) ? E.infoF(s) + '<span class="apopen ' + (isOpen(s) ? 'on' : 'off') + '">' + esc(openTxt(s)) + '</span>' : ''; }
  function wave() { return '<svg class="mxwave" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30V12c50 14 100 14 150 4s100-18 150-8 70 10 100 6v16z"/></svg>'; }

  /* ---------- 9 capas ---------- */
  var H = {
    full: function (s) { return '<section class="mxh mxh-full"><div class="mxhi">' + E.heroTag(s, s.nome) + '</div><div class="mxht wrap">' + kick(s) + txt(s) + cta(s) + info(s) + '</div></section>'; },
    split: function (s) { return '<section class="mxh mxh-split"><div class="wrap"><div class="mxht">' + kick(s) + txt(s) + cta(s) + info(s) + '</div><div class="mxhi">' + E.heroTag(s, s.nome) + '</div></div></section>'; },
    big: function (s) { var nm = String(s.nome).toUpperCase(); return '<section class="mxh mxh-big"><b class="mxbig ttl" style="--n:' + Math.max(4, nm.length) + '">' + esc(nm) + '</b><div class="mxhi">' + E.heroTag(s, s.nome) + '</div><div class="wrap mxht">' + txt(s).replace('<h1', '<h2').replace('</h1>', '</h2>') + cta(s) + info(s) + '</div></section>'; },
    card: function (s) { return '<section class="mxh mxh-card"><div class="wrap"><div class="mxcc"><div class="mxhi">' + E.heroTag(s, s.nome) + '</div><div class="mxht">' + kick(s) + txt(s) + cta(s, food(s) ? 'Pedir agora' : 'Comprar agora') + '</div></div>' + info(s) + '</div></section>'; },
    circle: function (s) { return '<section class="mxh mxh-circle"><div class="wrap"><div class="mxht">' + txt(s) + cta(s, food(s) ? 'Pedir agora' : 'Ver tudo') + info(s) + '</div><div class="mxhi">' + E.heroTag(s, s.nome) + '</div></div>' + wave() + '</section>'; },
    center: function (s) { return '<section class="mxh mxh-center"><div class="wrap mxht"><span class="mxlg">' + logoSVG(s, 84) + '</span><h1 class="ttl">' + esc(s.nome) + '</h1>' + (E.h2(s) ? '<p>' + esc(E.h2(s)) + '</p>' : '') + info(s) + cta(s) + '</div></section>'; },
    collage: function (s) { var ps = comFoto(s).slice(0, 3); return '<section class="mxh mxh-collage"><div class="wrap"><div class="mxcol n' + Math.max(1, ps.length) + '">' + (ps.length ? ps.map(function (p) { return '<span>' + pim(p) + '</span>'; }).join('') : '<span>' + E.heroTag(s, s.nome) + '</span>') + '</div><div class="mxht">' + kick(s) + txt(s) + cta(s) + info(s) + '</div></div></section>'; },
    frame: function (s) { return '<section class="mxh mxh-frame"><div class="wrap"><div class="mxfr"><div class="mxhi">' + E.heroTag(s, s.nome) + '</div></div><div class="mxht">' + kick(s) + txt(s) + cta(s) + info(s) + '</div></div></section>'; },
    strip: function (s) { var ps = comFoto(s).slice(0, 8); return '<section class="mxh mxh-strip"><div class="wrap mxht">' + kick(s) + txt(s) + cta(s) + info(s) + '</div>' + (ps.length > 1 ? '<div class="mxst"><div>' + ps.concat(ps).map(function (p) { return '<span>' + pim(p) + '</span>'; }).join('') + '</div></div>' : '') + '</section>'; }
  };

  /* ---------- 6 jeitos de mostrar categorias ---------- */
  function cats(s) { return lpCats(s); }
  function catImg(s, c) { var im = E.imgCat(s, c); return im ? galImg(im, c.n) : '<i>' + esc(E.semEmoji(c.n).charAt(0)) + '</i>'; }
  var C = {
    circ: function (s) { var cs = cats(s); return cs.length < 2 ? '' : '<div class="wrap"><h2 class="sec mxcap">Categorias</h2><div class="escir">' + cs.map(function (c) { return '<button class="' + (UI.cat === c.id ? 'on' : '') + '" ' + catAct(s, c.id) + '><span>' + catImg(s, c) + '</span><b>' + esc(E.semEmoji(c.n)) + '</b></button>'; }).join('') + '</div></div>'; },
    tile: function (s) { var cs = cats(s); return cs.length < 2 ? '' : '<div class="wrap"><h2 class="sec mxcap">Navegue por categoria</h2><div class="estil">' + cs.slice(0, 8).map(function (c) { return '<button ' + catAct(s, c.id) + '><span>' + catImg(s, c) + '</span><b>' + esc(E.semEmoji(c.n)) + '<small>Ver ' + ic('arrow', 12) + '</small></b></button>'; }).join('') + '</div></div>'; },
    chips: function (s) { var cs = cats(s); return cs.length < 2 ? '' : '<nav class="mxchips">' + [{ id: 'todos', n: 'Tudo' }].concat(cs).map(function (c) { return '<button class="' + (UI.cat === c.id ? 'on' : '') + '" ' + catAct(s, c.id) + '>' + esc(c.n) + '</button>'; }).join('') + '</nav>'; },
    hcard: function (s) { var cs = cats(s); return cs.length < 2 ? '' : '<div class="wrap"><div class="mxhc">' + cs.map(function (c) { var n = E.ativos(s).filter(function (p) { return p.cat === c.id; }).length; return '<button ' + catAct(s, c.id) + '><span>' + catImg(s, c) + '</span><b>' + esc(E.semEmoji(c.n)) + '<small>' + n + (n === 1 ? ' item' : ' itens') + '</small></b></button>'; }).join('') + '</div></div>'; },
    sq: function (s) { var cs = cats(s); return cs.length < 2 ? '' : '<div class="wrap"><div class="mxsq">' + [{ id: 'todos', n: 'Tudo' }].concat(cs).map(function (c) { return '<button class="' + (UI.cat === c.id ? 'on' : '') + '" ' + catAct(s, c.id) + '><span>' + (c.id === 'todos' ? ic('grid', 22) : catImg(s, c)) + '</span><b>' + esc(E.semEmoji(c.n)) + '</b></button>'; }).join('') + '</div></div>'; },
    num: function (s) { var cs = cats(s); return cs.length < 2 ? '' : '<div class="wrap"><h2 class="sec mxcap">Coleções</h2><div class="mxnum">' + cs.map(function (c, i) { return '<button ' + catAct(s, c.id) + '><i>' + String(i + 1).padStart(2, '0') + '</i><b>' + esc(E.semEmoji(c.n)) + '</b><span>' + catImg(s, c) + '</span>' + ic('arrow', 18) + '</button>'; }).join('') + '</div></div>'; }
  };

  /* ---------- 7 cartões de produto ---------- */
  function tag(p, s) { var st = typeof lpStock === 'function' ? lpStock(p) : null; return st === 0 ? '<em class="mxtag out">Esgotado</em>' : p.promo && p.promo < p.preco ? '<em class="mxtag off">-' + apPct(p) + '%</em>' : p.dest ? '<em class="mxtag">' + (food(s) ? 'Mais pedido' : 'Mais vendido') + '</em>' : ''; }
  function pr(p) { return '<span class="mxpr">' + (apFrom(p) ? '<small>a partir de</small> ' : '') + price(p) + '</span>'; }
  function dsc(p) { return p.d ? '<small class="mxd">' + esc(p.d) + '</small>' : ''; }
  var BTN = function (s) { return food(s) ? 'Adicionar' : 'Comprar'; };
  var P = {
    v: function (p, s) { return '<button class="mxc mxc-v" data-act="prod" data-id="' + p.id + '"><span class="mxci">' + pim(p) + tag(p, s) + '</span><span class="mxcb"><b>' + esc(p.n) + '</b>' + pr(p) + '</span><span class="mxbtn">' + BTN(s) + '</span></button>'; },
    row: function (p, s) { return '<button class="mxc mxc-row" data-act="prod" data-id="' + p.id + '"><span class="mxcb"><b>' + esc(p.n) + '</b>' + dsc(p) + pr(p) + '</span><span class="mxci">' + pim(p) + tag(p, s) + '<i class="mxadd">+</i></span></button>'; },
    ov: function (p, s) { return '<button class="mxc mxc-ov" data-act="prod" data-id="' + p.id + '"><span class="mxci">' + pim(p) + tag(p, s) + '</span><span class="mxcb"><b>' + esc(p.n) + '</b>' + pr(p) + '</span></button>'; },
    plate: function (p, s) { return '<button class="mxc mxc-plate" data-act="prod" data-id="' + p.id + '"><span class="mxci">' + pim(p) + '</span>' + tag(p, s) + '<b>' + esc(p.n) + '</b>' + dsc(p) + pr(p) + '</button>'; },
    min: function (p, s) { return '<button class="mxc mxc-min" data-act="prod" data-id="' + p.id + '"><span class="mxci">' + pim(p) + tag(p, s) + '</span><span class="mxcb"><b>' + esc(p.n) + '</b>' + pr(p) + '</span><i class="mxadd">+</i></button>'; },
    big: function (p, s) { return '<button class="mxc mxc-big" data-act="prod" data-id="' + p.id + '"><span class="mxci">' + pim(p) + tag(p, s) + '</span><span class="mxcb"><span><b>' + esc(p.n) + '</b>' + dsc(p) + '</span>' + pr(p) + '</span></button>'; },
    thumb: function (p, s) { return '<button class="mxc mxc-thumb" data-act="prod" data-id="' + p.id + '"><span class="mxci">' + pim(p) + '</span><b>' + esc(p.n) + (p.d ? '<small class="mxd">' + esc(p.d) + '</small>' : '') + '</b><i class="mxdot"></i>' + pr(p) + '</button>'; }
  };
  var LIST1 = { row: 1, big: 1, thumb: 1 };
  function grid(s, l) { var k = mx(s).p; return '<div class="mxg mxg-' + k + (LIST1[k] ? ' one' : '') + '">' + l.map(function (p) { return P[k](p, s); }).join('') + '</div>'; }
  function lista(s) { return '<div id="lplist"></div><div id="aplist"></div>' + searchBar(s) + bySections(s, function (l, s, t) { return '<h2 class="sec">' + esc(t) + '</h2>' + grid(s, l); }); }

  /* ---------- seções extras ---------- */
  function rowBest(s) { var l = food(s) ? E.maisPedidos(s) : lpBest(s); if (l.length < 2) return ''; var k = mx(s).p, kk = LIST1[k] ? 'min' : k; return '<div class="wrap"><div class="eshd2"><h2 class="sec">' + (food(s) ? 'Mais pedidos' : 'Mais vendidos') + '</h2></div><div class="mxrow">' + l.slice(0, 8).map(function (p) { return P[kk](p, s); }).join('') + '</div></div>'; }
  function feat(s) { var ps = comFoto(s), d = ps.find(function (p) { return p.promo && p.promo < p.preco; }) || ps[0]; if (!d) return ''; return '<div class="wrap"><div class="mxft"><span class="mxfti">' + pim(d) + '</span><div><span class="esk">' + (d.promo ? 'Oferta especial' : 'Em destaque') + '</span><h3 class="ttl">' + esc(d.n) + '</h3>' + (d.d ? '<p>' + esc(d.d) + '</p>' : '') + '<div class="mxftp">' + price(d) + '</div><button class="esbt" data-act="prod" data-id="' + d.id + '">' + (food(s) ? 'Quero este' : 'Ver o produto') + ' ' + ic('arrow', 16) + '</button></div></div></div>'; }
  function promo(s) { return food(s) ? E.promoFaixa(s, '') : (E.cupomPub(s) ? E.promoFaixa(s, '') : ''); }
  function faq(s) {
    var q = food(s) ? [['Como faço o pedido?', 'Escolha os itens, toque na sacola e finalize. O pedido chega direto para a loja.'], ['Quais as formas de pagamento?', 'Pix aqui mesmo, ou dinheiro e cartão na entrega, conforme a loja aceita.'], ['Quanto tempo demora?', 'O tempo aparece no topo da página e muda conforme o seu bairro.']]
      : [['Como compro?', 'Escolha o produto, toque em comprar e finalize no Pix ou cartão.'], ['Posso trocar?', 'Fale com a loja pelo WhatsApp com o número do pedido.'], ['Quando chega?', 'O prazo aparece antes de você finalizar, conforme a forma de entrega.']];
    return '<div class="wrap"><h2 class="sec">Dúvidas frequentes</h2><div class="j2fq mxfq">' + q.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join('') + '</div></div>';
  }
  var SEC = {
    sel: function (s) { return food(s) ? '' : E.selosHTML(s, 'essel'); },
    best: rowBest, dup: function (s) { return E.dupla(s, ''); }, promo: promo, feat: feat,
    rev: function (s) { return E.revs(s, '', food(s) ? 'Quem pediu, aprovou' : 'Quem comprou, amou'); },
    zap: function (s) { return E.zap(s, '', food(s) ? 'Pedido especial ou dúvida?' : 'Ficou com dúvida?', 'Fale com a gente no WhatsApp e responda na hora.'); },
    faq: faq
  };
  /* 8 ordens: [antes da lista], [depois da lista] */
  var ORD = [
    [['sel', 'cat', 'best', 'promo'], ['rev', 'zap']],
    [['cat', 'promo', 'best'], ['faq', 'zap']],
    [['best', 'cat', 'feat'], ['rev', 'faq']],
    [['cat', 'dup', 'best'], ['zap']],
    [['promo', 'cat'], ['feat', 'rev', 'zap']],
    [['cat', 'feat', 'best'], ['faq']],
    [['sel', 'best', 'cat', 'dup'], ['rev']],
    [['cat'], ['best', 'promo', 'faq', 'zap']]
  ];
  window.MX = { H: Object.keys(H), C: Object.keys(C), P: Object.keys(P), O: ORD.length };
  HERO.mix = function (s) { var m = mx(s); return (H[m.h] || H.full)(s); };
  BODY.mix = function (s) {
    var m = mx(s), o = ORD[m.o % ORD.length], a = all(), cat = (C[m.c] || C.circ)(s);
    function run(l) { return l.map(function (k) { return k === 'cat' ? cat : a ? SEC[k](s) : ''; }).join(''); }
    var antes = run(o[0]); if (!a && o[0].indexOf('cat') < 0) antes = cat + antes;
    return antes + lista(s) + run(o[1]) + (a ? (food(s) ? E.rodapeF(s, '') : E.rodape(s, '')) : '');
  };
  if (typeof LPB !== 'undefined' && LPB.indexOf('mix') < 0) LPB.push('mix');
  if (typeof FDB !== 'undefined' && FDB.indexOf('mix') < 0) FDB.push('mix');
  /* classe da estrutura no .sf (para o CSS de cada parte) */
  if (typeof sfCls === 'function') { var _sf = sfCls; sfCls = function (s) { var c = _sf(s), d = TPL[s && s.template]; return d && d.mx ? c + ' mxh_' + d.mx.h + ' mxp_' + d.mx.p : c; }; }
  /* miniatura no seletor: desenho do layout parecido com a capa */
  if (typeof tplCard === 'function') {
    var MV = { full: 'revista', split: 'editorial', big: 'street', card: 'marca', circle: 'colecao', center: 'minimo', collage: 'boutique', frame: 'luxo', strip: 'vitrine' };
    var MF = { full: 'noturno', split: 'bistro', big: 'revista', card: 'noturno', circle: 'stories', center: 'cardapio', collage: 'revista', frame: 'bistro', strip: 'lista' };
    var _tc = tplCard;
    tplCard = function (t, on, act) { var d = TPL[t]; if (!d || d.base !== 'mix') return _tc(t, on, act); d.base = (d.tipo === 'comida' ? MF : MV)[d.mx.h] || 'vitrine'; try { return _tc(t, on, act); } finally { d.base = 'mix'; } };
  }
})();
