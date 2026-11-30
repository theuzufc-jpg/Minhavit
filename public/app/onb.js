/* MINHAVIT · cadastro com uma pergunta por tela, link conferido na hora e loja começando vazia */
(function () {
  var _old = renderCadastro;
  wizSteps = function (w) {
    var st = ['seg', 'nome', 'wa', 'cidade', 'entrega'];
    if (w.ent.local) st.push('local'); if (w.ent.brasil) st.push('brasil');
    st.push('horario', 'fechar', 'pag', 'visual', 'fim'); return st;
  };
  function waOk(v) { var d = String(v || '').replace(/\D/g, ''); return d.length >= 10 && d.length <= 13; }
  function fmtTel(v) { var d = String(v || '').replace(/\D/g, '').slice(0, 11); if (d.length <= 2) return d; if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2); if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6); return '(' + d.slice(0, 2) + ') ' + d.slice(2, 3) + ' ' + d.slice(3, 7) + '-' + d.slice(7); }
  var chkT = null;
  function checkSlug(w) {
    var want = slugify(w.slug || w.nome || '');
    if (!want) { w.slugSt = null; return; }
    if (w.slugFor === want) return;
    w.slugFor = want; w.slugSt = { busy: true };
    clearTimeout(chkT);
    chkT = setTimeout(function () {
      if (window.MV_MODE !== 'painel') { w.slugSt = { ok: true, msg: 'Link disponível!' }; paint(); return; }
      fetch('/api/app/slug?s=' + encodeURIComponent(want), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { if (w.slugFor !== want) return; w.slugSt = { ok: !!j.ok, msg: j.msg }; paint(); }).catch(function () { w.slugSt = null; paint(); });
    }, 450);
  }
  function paint() { var el = document.getElementById('obslug'); if (!el) return; var w = UI.wiz, S = w.slugSt; el.className = 'obst' + (S && !S.busy ? (S.ok ? ' ok' : ' no') : ''); el.textContent = !S ? '' : S.busy ? 'Conferindo…' : S.msg; var b = document.querySelector('.obnext'); if (b) { var can = canGo(w, 'nome'); b.disabled = !can; b.style.opacity = can ? '' : '.45'; } }
  function canGo(w, k) {
    if (k === 'seg') return !!w.seg;
    if (k === 'nome') return !!String(w.nome || '').trim() && !(w.slugSt && !w.slugSt.busy && !w.slugSt.ok);
    if (k === 'wa') return waOk(w.wa);
    if (k === 'cidade') return !!w.cidade;
    if (k === 'entrega') return !!(w.ent.local || w.ent.brasil || w.ent.retirada);
    if (k === 'brasil') return !!w.me;
    if (k === 'horario') return !!w.hor;
    if (k === 'pag') return Object.keys(w.pag).some(function (x) { return w.pag[x]; });
    return true;
  }
  var HEAD = {
    seg: ['O que sua loja vende?', 'Escolha o mais parecido. A gente já monta o modelo e as cores certas.'],
    nome: ['Qual o nome da sua loja?', 'É o nome que o cliente vê. Dá para mudar depois.'],
    wa: ['Qual o WhatsApp da loja?', 'É para onde vão os pedidos e onde o cliente fala com você.'],
    cidade: ['Em qual cidade fica a loja?', 'Usamos para a entrega e para o cliente te achar.'],
    fechar: ['Como o cliente fecha o pedido?', 'Em todas as opções o pedido também fica salvo no seu painel.']
  };
  renderCadastro = function () {
    var w = UI.wiz || (UI.wiz = { i: 0, nome: '', wa: '', cidade: '', cq: '', sq: '', seg: '', ent: {}, taxa: 'bairro', gratis: '', me: '', hor: '', agenda: true, pag: { mp: false, pixManual: true }, tpl: '', pal: 0, exemplo: false, tall: false, fechar: 'whats', slug: '' });
    if (w.exemplo == null || w._ob == null) { w.exemplo = false; w._ob = 1; if (w.pag && w.pag.mp && !w._pagSet) { w.pag = { pixManual: true }; } if (!w.fechar) w.fechar = 'whats'; }
    var st = wizSteps(w); if (w.i >= st.length) w.i = st.length - 1; var k = st[w.i];
    var html = _old(), a = html.indexOf('<div style="display:flex;flex-direction:column;gap:12px;margin-top:24px">'), z = html.indexOf('<div class="row" style="position:fixed;left:0;right:0;bottom:0');
    var oldBody = a >= 0 && z > a ? html.slice(a + '<div style="display:flex;flex-direction:column;gap:12px;margin-top:24px">'.length, html.lastIndexOf('</div>', z)) : '';
    var body = oldBody, H = HEAD[k];
    if (k === 'seg') body = oldBody.replace(/<h1>[\s\S]*?<\/h1><p class="mut">[\s\S]*?<\/p>/, '');
    if (k === 'nome') {
      if (!w.slugEdit) w.slug = slugify(w.nome || '');
      checkSlug(w);
      var S = w.slugSt;
      body = '<label class="lbl obl">Nome da loja<input class="inp obi" data-in="wiz.nome" value="' + esc(w.nome) + '" placeholder="Ex.: Açaí da Praça" autocomplete="off"></label>' +
        '<label class="lbl obl">Link da loja<div class="oblink"><span>' + esc(location.host || 'minhavit.vercel.app') + '/loja/</span><input class="inp" data-in="wiz.slug" value="' + esc(w.slug || '') + '" placeholder="sua-loja" autocomplete="off" autocapitalize="none"></div></label>' +
        '<div id="obslug" class="obst' + (S && !S.busy ? (S.ok ? ' ok' : ' no') : '') + '">' + (!S ? '' : S.busy ? 'Conferindo…' : esc(S.msg)) + '</div>';
    }
    if (k === 'wa') body = '<label class="lbl obl">WhatsApp da loja<div class="obtel"><span>🇧🇷 +55</span><input class="inp obi" data-in="wiz.wa" value="' + esc(fmtTel(w.wa)) + '" placeholder="(75) 9 9999-0000" inputmode="tel" autocomplete="tel"></div></label>' + (w.wa && !waOk(w.wa) ? '<div class="obst no">Confira o número com DDD.</div>' : '');
    if (k === 'cidade') body = '<div class="lbl obl">' + (w.cidade && !w.cq ? '<div class="cpicked">' + ic('pin', 20) + '<b>' + esc(w.cidade) + '</b><button class="btn sm" data-act="wcityedit">Trocar</button></div>' : '<div class="cpick"><span class="cpi">' + ic('search', 18) + '</span><input class="inp" data-in="wiz.cq" value="' + esc(w.cq) + '" placeholder="Digite e escolha: Feira de Santana, Cipó…" autocomplete="off" aria-label="Buscar cidade">' + cityList(w.cq) + '</div>') + '</div>';
    if (k === 'fechar') {
      var o = function (v, icn, t, d) { var on = w.fechar === v; return '<button class="opt' + (on ? ' on' : '') + '" data-act="wfechar" data-v="' + v + '"><span class="ic">' + icn + '</span><span style="flex:1">' + t + '<small>' + d + '</small></span>' + (on ? '<span style="color:#1D3FE0">' + ic('check', 22, 3) + '</span>' : '') + '</button>'; };
      body = o('whats', waIcon(24), 'Pedido no WhatsApp', 'No fim, o seu WhatsApp abre com o pedido pronto: itens, endereço, mapa, troco e sua chave Pix.') + o('app', ic('pix', 22), 'Pagamento no app', 'O cliente paga no Pix dentro da loja e manda o comprovante.') + o('ambos', ic('check', 22), 'O cliente escolhe', 'As duas opções aparecem na hora de pagar.');
    }
    var head = H ? '<h1 class="obh">' + H[0] + '</h1><p class="mut obp">' + H[1] + '</p>' : '';
    if (!H) body = body.replace(/<h1>/, '<h1 class="obh">');
    var can = canGo(w, k);
    var out = html.slice(0, a >= 0 ? a : 0) + '<div class="obbody">' + head + body + '</div>' + html.slice(z);
    out = out.replace(/<button class="btn p" data-act="(wnext|wcreate)"[^>]*>/, '<button class="btn p obnext" data-act="$1"' + (can ? '' : ' disabled style="opacity:.45"') + '>');
    return out.replace('<div class="wiz">', '<div class="wiz ob">');
  };
  VIEWS.cadastro = function () { return renderCadastro(); };
  var _si = setIn;
  setIn = function (k, v, ch) {
    if (k === 'wiz.slug') { var w = UI.wiz; w.slugEdit = true; w.slug = slugify(v); checkSlug(w); paint(); return; }
    if (k === 'wiz.nome') { UI.wiz.nome = v; if (!UI.wiz.slugEdit) { UI.wiz.slug = slugify(v); var el = document.querySelector('[data-in="wiz.slug"]'); if (el) el.value = UI.wiz.slug; } checkSlug(UI.wiz); paint(); return; }
    if (k === 'wiz.wa') { UI.wiz.wa = String(v).replace(/\D/g, '').slice(0, 11); var b = document.querySelector('.obnext'); if (b) { var c = waOk(UI.wiz.wa); b.disabled = !c; b.style.opacity = c ? '' : '.45'; } return; }
    return _si(k, v, ch);
  };
  Object.assign(ACT, {
    wfechar: function (d) { var w = UI.wiz; w.fechar = d.v; if (d.v === 'whats') w.pag = Object.assign({}, w.pag, { pixManual: true, mp: false }); },
    wpagset: function () { UI.wiz._pagSet = 1; }
  });
  var _wp = ACT.wpag; if (_wp) ACT.wpag = function (d) { UI.wiz._pagSet = 1; return _wp(d); };
  /* a loja criada leva o link escolhido, o jeito de fechar o pedido e começa vazia */
  var _ps = previewStore;
  previewStore = function (w) {
    var o = _ps(w);
    if (w.slug) o.slug = w.slug;
    if (w.fechar) o.fechar = w.fechar;
    if (w.wa) o.whatsapp = String(w.wa).replace(/\D/g, '');
    return o;
  };
  /* sem categoria: cria uma na hora de cadastrar o primeiro produto */
  var _np = ACT.newprod;
  ACT.newprod = function (d) { var s = store(); if (!s.cats || !s.cats.length) { s.cats = [{ id: 'c' + uid(), n: s.tipo === 'comida' ? 'Cardápio' : 'Produtos' }]; } return _np(d); };
})();
