/* MINHAVIT · várias lojas na mesma conta + boas-vindas da loja nova (começa vazia) */
(function () {
  if (window.MV_MODE !== 'painel') return;
  var R = window.MV_REAL || {}, L = R.lojas || [];
  function trocar(id) {
    toast('Abrindo a loja…');
    fetch('/api/app/loja-atual', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id }) })
      .then(function (r) { if (!r.ok) throw new Error(); location.href = '/painel'; }).catch(function () { toast('Não deu para trocar de loja.'); });
  }
  function sheet() {
    var s = store();
    return '<div class="scrim" data-act="lojasx"><div class="msgsh lojsh" data-stop="1" role="dialog" aria-label="Minhas lojas"><button class="x" data-act="lojasx" aria-label="Fechar">×</button><h3>Minhas lojas</h3>' +
      L.map(function (x) { var on = s && x.slug === s.slug; return '<button class="lojit' + (on ? ' on' : '') + '" data-act="lojago" data-v="' + x.id + '"><span class="lojav">' + esc(String(x.nome).charAt(0).toUpperCase()) + '</span><span><b>' + esc(x.nome) + '</b><small>/loja/' + esc(x.slug) + ' · ' + (x.plano === 'gratis' ? 'Grátis' : 'Essencial') + '</small></span>' + (on ? ic('check', 18, 3) : '') + '</button>'; }).join('') +
      '<button class="btn p" data-act="lojanova" style="width:100%;justify-content:center;min-height:50px">+ Criar outra loja</button><small class="mut" style="text-align:center">Cada loja tem o seu link, produtos, pedidos e plano.</small></div></div>';
  }
  function bemvindo() {
    var s = store(), c = s.tipo === 'comida';
    return '<div class="scrim" data-act="bvx"><div class="msgsh lojsh" data-stop="1" role="dialog" aria-label="Loja criada"><span class="bvok">' + ic('check', 34, 3) + '</span><h3 style="text-align:center;padding:0">Sua loja está no ar!</h3><p class="mut" style="text-align:center;margin:0">Ela começa vazia. Agora coloque o seu primeiro ' + (c ? 'item do cardápio' : 'produto') + ' com foto e preço.</p>' +
      '<button class="btn p" data-act="bvprod" style="width:100%;justify-content:center;min-height:52px;font-size:16px">' + ic('plus', 18) + ' Adicionar ' + (c ? 'primeiro item' : 'primeiro produto') + '</button><button class="btn" data-act="bvx" style="width:100%;justify-content:center">Ver o painel primeiro</button></div></div>';
  }
  try { if (sessionStorage.getItem('mv-bemvindo')) { sessionStorage.removeItem('mv-bemvindo'); if (store() && !store().prods.length) UI.bemvindo = true; } } catch (e) {}
  var _vp = VIEWS.painel;
  VIEWS.painel = function () {
    var h = _vp(), s = store(); if (!s) return h;
    var bar = '<button class="lojbar" data-act="lojas"><span class="lojav">' + esc(String(s.nome || '?').charAt(0).toUpperCase()) + '</span><span><small>' + (L.length > 1 ? L.length + ' lojas' : 'Sua loja') + '</small><b>' + esc(s.nome) + '</b></span><em>' + (L.length > 1 ? 'Trocar' : '+ Nova loja') + '</em></button>';
    h = h.replace(/<label class="lbl" style="max-width:320px" data-mob="1">[\s\S]*?<\/select><\/label>/, bar);
    if (UI.lojasOpen) h += sheet();
    else if (UI.bemvindo && !s.prods.length) h += bemvindo();
    return h;
  };
  Object.assign(ACT, {
    lojas: function () { if (L.length > 1) UI.lojasOpen = true; else ACT.lojanova(); },
    lojasx: function () { UI.lojasOpen = false; },
    lojago: function (d) { var s = store(); if (s && L.find(function (x) { return String(x.id) === String(d.v) && x.slug === s.slug; })) { UI.lojasOpen = false; return; } trocar(d.v); return 'nav'; },
    lojanova: function () { if (!confirm('Criar outra loja nesta conta? Ela começa vazia e tem o seu próprio plano.')) return; UI.lojasOpen = false; UI.wiz = null; UI.novaLoja = true; location.hash = 'cadastro'; },
    bvx: function () { UI.bemvindo = false; },
    bvprod: function () { UI.bemvindo = false; UI.tab = 'catalogo'; ACT.newprod({}); }
  });
  IC.plus = IC.plus || 'M12 5v14M5 12h14';
  /* cadastro de uma loja nova: botão de voltar ao painel */
  var _vc = VIEWS.cadastro;
  VIEWS.cadastro = function () { var h = _vc(); return UI.novaLoja && store() ? '<button class="lojback" data-act="lojvolta">← Voltar ao painel</button>' + h : h; };
  ACT.lojvolta = function () { UI.novaLoja = false; UI.wiz = null; location.hash = 'painel'; };
})();
