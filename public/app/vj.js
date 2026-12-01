/* MINHAVIT · modelo Joalheria (estilo das grandes joalherias online): capa com promoção e contador regressivo,
   selos de desconto e envio rápido, parcelas sem juros e preço no Pix */
(function () {
  var J = function (nome, p, bg, tx, img, desc) { return { nome: nome, base: 'joalheria', cat: 'acess', tipo: 'produtos', desc: desc, fh: 'pf', fb: 'man', r: 'p', cs: '', pal: { n: nome, p: p, a: '#C9A45C', bg: bg, tx: tx }, img: img, icn: 'diamante' }; };
  var NEW = {
    'joal-marinho': J('Joalheria Marinho', '#0F2A4A', '#FFFFFF', '#141414', 'img/lu-solitario.jpg', 'Joalheria online: capa com promoção e contador, selos -% e envio rápido, parcelas sem juros e preço no Pix.'),
    'joal-ouro': J('Joalheria Ouro', '#7A5A22', '#FFFDF8', '#1E1A14', 'img/lu-alianca.jpg', 'Joalheria em dourado: contador da promoção, selos, parcelas e preço no Pix com desconto.'),
    'joal-noite': J('Joalheria Noite', '#111111', '#FFFFFF', '#111111', 'img/lu-argola.jpg', 'Joalheria preto e branco, minimalista: capa escura com contador, selos e preço no Pix.'),
    'joal-rose': J('Joalheria Rosé', '#9E4A63', '#FFFAFA', '#2A1A1F', 'img/lu-argola.jpg', 'Joalheria em rosé para semijoias e prata: contador, selos, parcelas e Pix.')
  };
  var out = {}, done = false;
  Object.keys(TPL).forEach(function (k) { if (!done && TPL[k].cat === 'acess') { done = true; Object.keys(NEW).forEach(function (n) { out[n] = NEW[n]; }); } out[k] = TPL[k]; });
  Object.keys(NEW).forEach(function (n) { if (!out[n]) out[n] = NEW[n]; });
  TPL = out;
  if (typeof LPB !== 'undefined' && LPB.indexOf('joalheria') < 0) LPB.push('joalheria');
  if (typeof tplCard === 'function') { var _tc = tplCard; tplCard = function (t, on, act) { var d = TPL[t]; if (!d || d.base !== 'joalheria') return _tc(t, on, act); d.base = 'luxo'; var h = _tc(t, on, act); d.base = 'joalheria'; return h; }; }

  function pixOff(s) { var o = +(s.lp && s.lp.pixOff) || 0, R = s.receb || {}; var tem = (R.modo === 'chave' && R.chave && String(R.chave.v || '').trim()) || (s.pag && s.pag.mp) || s.fechar === 'whats' || s.fechar === 'ambos'; return tem ? o : 0; }
  window.vjPixOff = pixOff;
  function promo(s) { var P = s.lp && s.lp.promo; return P && P.on && P.fim && new Date(P.fim).getTime() > Date.now() ? P : null; }
  function cd(P) { var ms = Math.max(0, new Date(P.fim).getTime() - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, sec = Math.floor(ms / 1e3) % 60, z = function (n) { return String(n).padStart(2, '0'); };
    return '<div class="vjcd" data-fim="' + esc(P.fim) + '"><span><b>' + z(d) + '</b>dias</span><i>:</i><span><b>' + z(h) + '</b>horas</span><i>:</i><span><b>' + z(m) + '</b>min</span><i>:</i><span><b>' + z(sec) + '</b>seg</span></div>'; }
  function card(p, s) {
    var off = p.promo && p.promo < p.preco, v = p.promo || p.preco, n = s.lp && +s.lp.parc, mp = s.pag && s.pag.mp, po = pixOff(s), im = pImgs(p);
    var badges = (off ? '<em class="vjoff">-' + apPct(p) + '%</em>' : '') + (p.rapido || (s.lp && s.lp.rapido) ? '<em class="vjfast">envio rápido</em>' : p.dest ? '<em class="vjfast">mais desejado</em>' : '');
    var esg = typeof lpStock === 'function' && lpStock(p) === 0;
    return '<button class="vjc" data-act="prod" data-id="' + p.id + '"><span class="vjci">' + galImg(im[0], p.n) + (im[1] ? '<span class="vjci2">' + galImg(im[1], '') + '</span>' : '') + '<span class="vjb">' + badges + '</span>' + (esg ? '<span class="vjesg">Esgotado</span>' : '') + '</span>' +
      '<span class="vjn">' + esc(p.n) + '</span><span class="vjp"><b>' + brl(v) + '</b>' + (off ? '<s>' + brl(p.preco) + '</s>' : '') + '</span>' +
      (n > 1 && mp ? '<span class="vjparc"><b>' + n + 'x de ' + brl(Math.ceil(v / n)) + '</b> sem juros</span>' : '') +
      (po ? '<span class="vjpix"><b>' + brl(Math.round(v * (100 - po) / 100)) + '</b> no Pix (' + po + '% OFF)</span>' : '') + '</button>';
  }
  function sec(t, sub, l, s, car) { return '<section class="vjs wrap"><h2>' + esc(t) + '</h2>' + (sub ? '<p class="vjsub">' + esc(sub) + '</p>' : '') + '<div class="' + (car ? 'vjcar' : 'vjgrid') + '">' + l.map(function (p) { return card(p, s); }).join('') + '</div></section>'; }
  HERO.joalheria = function (s) {
    var im = heroImg(s), P = promo(s);
    return '<div class="vjh">' + (im ? '<img src="' + esc(String(im).split('#')[0]) + '" alt="">' : bannerHTML(s, 460)) + '<div class="vjht"><div class="wrap">' +
      (P ? '<small>' + esc(P.t1 || 'OFERTAS POR TEMPO LIMITADO') + '</small><h1 class="ttl">' + esc(P.t2 || 'PROMOÇÃO') + '</h1><p class="vjtl">TERMINA EM:</p>' + cd(P)
        : '<small>' + esc(s.segmento || 'Nova coleção') + '</small><h1 class="ttl">' + esc(s.nome) + '</h1>' + (s.bio ? '<p>' + esc(s.bio) + '</p>' : '')) +
      '<button class="vjcta" data-act="lpgo">' + (P ? 'Ver ofertas' : 'Ver coleção') + '</button></div></div></div>';
  };
  BODY.joalheria = function (s) {
    var ps = visProds(s), filt = UI.cat !== 'todos' || UI.q;
    if (filt) return searchBar(s) + '<div id="lplist"></div>' + (ps.length ? sec(UI.q ? 'Resultados' : ((s.cats.find(function (c) { return c.id === UI.cat; }) || {}).n || 'Produtos'), '', ps, s) : '<div class="wrap" style="padding:40px 16px;text-align:center;color:var(--mt)">Nada encontrado.</div>');
    var offs = ps.filter(function (p) { return p.promo && p.promo < p.preco; }), best = offs.length >= 2 ? offs : ps.filter(function (p) { return p.dest; }).concat(ps.filter(function (p) { return !p.dest; })).slice(0, 8);
    var P = promo(s), cats = (typeof lpCats === 'function' ? lpCats(s) : s.cats).slice(0, 6);
    var catsH = cats.length > 1 ? '<section class="vjs wrap"><h2>Compre por categoria</h2><div class="vjcats">' + cats.map(function (c) { var p = s.prods.find(function (x) { return x.cat === c.id && x.ativo !== false; }); return '<button data-act="lpcat" data-id="' + esc(c.id) + '"><span>' + (p ? galImg(pImgs(p)[0], c.n) : '') + '</span><b>' + esc(c.n) + '</b></button>'; }).join('') + '</div></section>' : '';
    var banner = (function () { var p = ps.find(function (x) { return x.img && String(x.img).indexOf('svg:') !== 0; }); var c = cats[0]; return p && c ? '<section class="wrap"><button class="vjban" data-act="lpcat" data-id="' + esc(c.id) + '">' + galImg(pImgs(p)[0], '') + '<span><small>' + esc(s.nome) + '</small><b>' + esc(c.n) + '</b><i>CONFIRA</i></span></button></section>' : ''; })();
    var rest = s.cats.map(function (c) { var l = ps.filter(function (p) { return p.cat === c.id; }); return l.length ? sec(c.n, '', l, s) : ''; }).join('');
    return '<div id="lplist"></div>' + sec(P ? 'Melhores da promoção' : 'Mais desejados', 'A escolha certa para você.', best, s, true) + catsH + banner + rest;
  };
  /* ficha do produto: parcelas e preço no Pix */
  var _sh = sheetHTML;
  sheetHTML = function () {
    var h = _sh(), sh = UI.sheet; if (!sh || sh.kind) return h; var s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }); if (!p || s.tipo !== 'produtos') return h;
    var po = pixOff(s); if (!po) return h;
    var v = p.promo || p.preco;
    return h.replace(/(<\/h2>)/, '$1<div class="vjspix">💠 <b>' + brl(Math.round(v * (100 - po) / 100)) + '</b> no Pix · ' + po + '% de desconto</div>');
  };
  /* relógio do contador */
  setInterval(function () { document.querySelectorAll('.vjcd[data-fim]').forEach(function (el) { var P = { fim: el.getAttribute('data-fim') }; var t = document.createElement('div'); t.innerHTML = cd(P); el.innerHTML = t.firstChild.innerHTML; }); }, 1000);

  /* configuração (Recursos): desconto no Pix e promoção com contador */
  if (window.MV_MODE === 'painel' || window.MV_DEMO) {
    var _pr = pRecursos;
    pRecursos = function (s) {
      var h = _pr(s), L = s.lp || {}, P = L.promo || {};
      var c = '<div class="card vjcfg"><h3>💠 Desconto no Pix</h3><p class="mut">Quem paga no Pix ganha desconto. Aparece nos produtos e o valor já sai com desconto no pedido.</p><div class="xseg">' + [0, 5, 10, 15].map(function (n) { return '<button class="' + ((+L.pixOff || 0) === n ? 'on' : '') + '" data-act="vjpix" data-v="' + n + '">' + (n ? n + '%' : 'Sem desconto') + '</button>'; }).join('') + '</div>' +
        (s.tipo === 'produtos' ? '<h3 style="margin-top:16px">⏱️ Promoção com contador</h3><p class="mut">Aparece na capa dos modelos Joalheria, com o relógio regressivo. Some sozinha quando acaba.</p><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>Mostrar promoção</b><button class="sw' + (P.on ? ' on' : '') + '" data-act="vjpromo" aria-label="Promoção com contador"></button></div>' +
          (P.on ? '<label class="lbl">Frase de cima<input class="inp" data-in="vj.t1" value="' + esc(P.t1 || '') + '" placeholder="JOIAS ATÉ 20% OFF" maxlength="40"></label><label class="lbl">Título grande<input class="inp" data-in="vj.t2" value="' + esc(P.t2 || '') + '" placeholder="BLACK FRIDAY" maxlength="30"></label><label class="lbl">Termina em<input class="inp" type="datetime-local" data-in="vj.fim" value="' + esc(P.fim || '') + '"></label>' : '') +
          '<div class="row" style="justify-content:space-between;flex-wrap:nowrap;margin-top:12px"><span><b>Selo “envio rápido” nos produtos</b><br><span class="mut" style="font-size:13.5px">Use se você despacha em até 2 dias.</span></span><button class="sw' + (L.rapido ? ' on' : '') + '" data-act="vjrapido" aria-label="Envio rápido"></button></div>' : '') + '</div>';
      var i = h.indexOf('</div></div>', h.indexOf('Recursos da loja')); return i > 0 ? h.slice(0, i + 12) + c + h.slice(i + 12) : c + h;
    };
    Object.assign(ACT, {
      vjpix: function (d) { var s = store(); s.lp = s.lp || {}; s.lp.pixOff = +d.v; save(); },
      vjpromo: function () { var s = store(); s.lp = s.lp || {}; var P = s.lp.promo = s.lp.promo || {}; P.on = !P.on; if (P.on && !P.fim) { var t = new Date(Date.now() + 3 * 864e5); t.setMinutes(t.getMinutes() - t.getTimezoneOffset()); P.fim = t.toISOString().slice(0, 16); } save(); },
      vjrapido: function () { var s = store(); s.lp = s.lp || {}; s.lp.rapido = !s.lp.rapido; save(); }
    });
    var _si = setIn;
    setIn = function (k, v, ch) { var m = /^vj\.(t1|t2|fim)$/.exec(k); if (m) { var s = store(); s.lp = s.lp || {}; s.lp.promo = s.lp.promo || {}; s.lp.promo[m[1]] = String(v).slice(0, 40); save(); return; } return _si(k, v, ch); };
  }
  if (typeof render === 'function') try { render(); } catch (e) {}
})();
