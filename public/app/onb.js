/* MINHAVIT · cadastro com uma pergunta por tela, link conferido na hora e loja começando vazia */
(function () {
  var _old = renderCadastro;
  wizSteps = function (w) {
    var st = ['seg', 'dono', 'nome', 'wa', 'cidade', 'entrega'];
    if (w.ent.local) st.push('local');
    st.push('horario', 'fechar', 'pag', 'logo', 'visual', 'fim'); return st;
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
    if (k === 'dono') return String(w.dono || '').trim().length >= 2;
    if (k === 'horario') return isFood(w) ? !!(w.hA && w.hF && w.hD && w.hD.length) : !!w.hor;
    if (k === 'pag') return Object.keys(w.pag).some(function (x) { return w.pag[x]; });
    return true;
  }
  var HEAD = {
    seg: ['Que tipo de comida você vende?', 'Escolha o mais parecido. Deixamos categorias e opções do cardápio prontas para você ajustar.'],
    nome: ['Qual o nome da sua loja?', 'É o nome que o cliente vê. Dá para mudar depois.'],
    wa: ['Qual o WhatsApp da loja?', 'É para onde vão os pedidos e onde o cliente fala com você.'],
    cidade: ['Em qual cidade fica a loja?', 'Usamos para a entrega e para o cliente te achar.'],
    fechar: ['Como o cliente fecha o pedido?', 'Em todas as opções o pedido também fica salvo no seu painel.'],
    dono: ['Qual é o seu nome?', 'Para a gente te chamar pelo nome. O cliente não vê.'],
    logo: ['Sua loja já tem logo?', 'Envie a foto da logo. Se não tiver, a gente cria uma bonita com o nome da loja.']
  };
  /* horários de acordo com o nicho */
  function segW(w) { return SEGS.find(function (x) { return x.id === w.seg; }) || null; }
  function isFood(w) { var g = segW(w); return !!(g && g.tipo === 'comida'); }
  var HG = {
    noite: { ids: ['hamburguer', 'pizza', 'lanches', 'japones', 'churrasco', 'massas'], t: 'Que horas sua cozinha funciona?', p: [['Noite', '18:00', '23:30'], ['Fim de tarde e noite', '17:00', '23:00'], ['Até a madrugada', '19:00', '02:00'], ['Almoço e jantar', '11:00', '23:00']], d: [2, 3, 4, 5, 6, 0] },
    adega: { ids: ['adega'], t: 'Que horas a adega fica aberta?', p: [['Tarde e noite', '16:00', '00:00'], ['Até a madrugada', '18:00', '03:00'], ['Dia todo', '10:00', '23:00']], d: [0, 1, 2, 3, 4, 5, 6] },
    almoco: { ids: ['marmitas', 'fit'], t: 'Que horas você serve as refeições?', p: [['Almoço', '10:30', '14:30'], ['Almoço e janta', '10:30', '20:30'], ['Dia todo', '08:00', '20:00']], d: [1, 2, 3, 4, 5, 6] },
    manha: { ids: ['padaria', 'cafeteria'], t: 'Que horas você abre?', p: [['Manhã', '06:00', '12:00'], ['Dia todo', '06:00', '20:00'], ['Tarde e noite', '14:00', '21:00']], d: [0, 1, 2, 3, 4, 5, 6] },
    tarde: { ids: ['acai'], t: 'Que horas a loja fica aberta?', p: [['Tarde e noite', '14:00', '22:00'], ['Dia todo', '10:00', '22:00'], ['Noite', '17:00', '23:30']], d: [0, 1, 2, 3, 4, 5, 6] },
    enc: { ids: ['bolos', 'docinhos', 'salgados'], t: 'Em que horário você atende as encomendas?', p: [['Horário comercial', '08:00', '18:00'], ['Manhã e tarde', '08:00', '20:00'], ['Dia todo', '07:00', '22:00']], d: [1, 2, 3, 4, 5, 6], enc: 1 },
    feira: { ids: ['hortifruti'], t: 'Que horas o mercadinho abre?', p: [['Comercial', '07:00', '19:00'], ['Dia todo', '06:00', '21:00'], ['Manhã', '06:00', '13:00']], d: [1, 2, 3, 4, 5, 6] }
  };
  function hgOf(w) { var id = w.seg; for (var k in HG) if (HG[k].ids.indexOf(id) >= 0) return HG[k]; return { t: 'Quando sua cozinha funciona?', p: [['Almoço', '11:00', '15:00'], ['Jantar', '18:00', '23:00'], ['Dia todo', '10:00', '22:00'], ['Noite', '19:00', '23:59']], d: [0, 1, 2, 3, 4, 5, 6] }; }
  var DN = [[1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb'], [0, 'Dom']];
  function horBody(w) {
    var g = hgOf(w); if (!w.hD) { w.hD = g.d.slice(); } if (!w.hA || !w.hF) { w.hA = g.p[0][1]; w.hF = g.p[0][2]; w.hor = 'custom'; }
    var tm = function (a, b) { return a + ' às ' + b; };
    var pre = '<div class="hpre">' + g.p.map(function (x, i) { var on = w.hA === x[1] && w.hF === x[2]; return '<button class="' + (on ? 'on' : '') + '" data-act="whpre" data-v="' + i + '"><b>' + x[0] + '</b><small>' + tm(x[1], x[2]) + '</small></button>'; }).join('') + '</div>';
    var dias = '<div class="hdias" role="group" aria-label="Dias que abre">' + DN.map(function (d) { var on = w.hD.indexOf(d[0]) >= 0; return '<button class="' + (on ? 'on' : '') + '" data-act="whdia" data-v="' + d[0] + '" aria-pressed="' + on + '">' + d[1] + '</button>'; }).join('') + '</div><div class="hdq"><button data-act="whdq" data-v="todos">Todos os dias</button><button data-act="whdq" data-v="segsab">Seg a sáb</button><button data-act="whdq" data-v="terdom">Ter a dom</button></div>';
    var hrs = '<div class="hhrs"><label>Abre<input type="time" class="inp" data-in="wiz.hA" value="' + esc(w.hA || '') + '"></label><span>até</span><label>Fecha<input type="time" class="inp" data-in="wiz.hF" value="' + esc(w.hF || '') + '"></label></div>' + (w.hA && w.hF && w.hF < w.hA ? '<div class="obst ok">Passa da meia-noite: fecha ' + esc(w.hF) + ' do dia seguinte.</div>' : '');
    return '<h3 class="hq">Escolha um horário pronto</h3>' + pre + '<h3 class="hq">Ou ajuste do seu jeito</h3>' + hrs + '<h3 class="hq">Dias que abre</h3>' + dias +
      '<div class="row" style="justify-content:space-between;padding:12px 2px 4px;flex-wrap:nowrap;gap:12px"><span><strong>' + (g.enc ? 'Aceitar encomendas para outro dia' : 'Aceitar pedidos agendados') + '</strong><br><span class="mut" style="font-size:14px">' + (g.enc ? 'O cliente escolhe o dia e a hora de buscar ou receber.' : 'Com a loja fechada, o cliente pede para um horário.') + '</span></span><button class="sw' + (w.agenda ? ' on' : '') + '" data-act="wagenda" aria-label="Agendamento"></button></div>';
  }
  function logoBody(w) {
    var g = segW(w), tmp = previewStore(Object.assign({}, w, { logoImg: '' }));
    var auto = logoSVG(tmp, 92);
    return '<div class="lgw">' + (w.logoImg ? '<div class="lgpv"><img src="' + esc(w.logoImg) + '" alt="Sua logo"><div><b>Logo enviada</b><small class="mut">Ela aparece no topo da loja e no link.</small><div class="row" style="gap:8px;margin-top:6px"><label class="btn sm" style="cursor:pointer">Trocar foto<input type="file" accept="image/*" data-wlogo="1" style="display:none"></label><button class="btn sm" data-act="wlogox">Tirar</button></div></div></div>'
      : '<label class="lgup">' + ic('plus', 26) + '<b>Enviar foto da logo</b><small>JPG ou PNG, da galeria ou do arquivo</small><input type="file" accept="image/*" data-wlogo="1" style="display:none"></label><div class="lgauto"><div class="lgav">' + auto + '</div><div><b>Não tem logo?</b><small class="mut">Pode seguir. A gente usa esta, com as cores que você escolher no próximo passo' + (g ? '' : '') + '.</small></div></div>') + '</div>';
  }
  function shrinkLogo(f, cb) {
    var r = new FileReader();
    r.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, 512 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); var png = c.toDataURL('image/png'); cb(png.length < 350000 ? png : c.toDataURL('image/jpeg', .88)); }; im.onerror = function () { toast('Não deu para abrir essa imagem'); }; im.src = r.result; };
    r.readAsDataURL(f);
  }
  document.addEventListener('change', function (e) { var t = e.target; if (!t.getAttribute || !t.getAttribute('data-wlogo') || !t.files || !t.files[0] || !UI.wiz) return; var w = UI.wiz; shrinkLogo(t.files[0], function (u) { if (UI.wiz !== w) return; w.logoImg = u; render(); toast('Logo pronta'); }); });
  renderCadastro = function () {
    var w = UI.wiz || (UI.wiz = { i: 0, nome: '', wa: '', cidade: '', cq: '', sq: '', seg: '', ent: {}, taxa: 'bairro', gratis: '', me: '', hor: '', agenda: true, pag: { mp: false, pixManual: true }, tpl: '', pal: 0, exemplo: false, tall: false, fechar: 'whats', slug: '' });
    w.ramo = 'cardapio'; w.ent.brasil = false;
    if (w.exemplo == null || w._ob == null) { w.exemplo = false; w._ob = 1; if (w.pag && w.pag.mp && !w._pagSet) { w.pag = { pixManual: true }; } if (!w.fechar) w.fechar = 'whats'; }
    var st = wizSteps(w); if (w.i >= st.length) w.i = st.length - 1; var k = st[w.i];
    var html = _old(), a = html.indexOf('<div style="display:flex;flex-direction:column;gap:12px;margin-top:24px">'), z = html.indexOf('<div class="row" style="position:fixed;left:0;right:0;bottom:0');
    var oldBody = a >= 0 && z > a ? html.slice(a + '<div style="display:flex;flex-direction:column;gap:12px;margin-top:24px">'.length, html.lastIndexOf('</div>', z)) : '';
    var body = oldBody, H = HEAD[k];
    if (k === 'seg' && typeof nchSegBody === 'function') { body = nchSegBody(w); if (w.ramo === 'cardapio') H = ['Qual é o seu cardápio?', HEAD.seg[1]]; }
    if (k === 'nome') {
      if (!w.slugEdit) w.slug = slugify(w.nome || '');
      checkSlug(w);
      var S = w.slugSt;
      body = '<label class="lbl obl">Nome da loja<input class="inp obi" data-in="wiz.nome" value="' + esc(w.nome) + '" placeholder="Ex.: Açaí da Praça" autocomplete="off"></label>' +
        '<label class="lbl obl">Link da loja<div class="oblink"><span>' + esc(location.host || 'mypeddi.vercel.app') + '/loja/</span><input class="inp" data-in="wiz.slug" value="' + esc(w.slug || '') + '" placeholder="sua-loja" autocomplete="off" autocapitalize="none"></div></label>' +
        '<div id="obslug" class="obst' + (S && !S.busy ? (S.ok ? ' ok' : ' no') : '') + '">' + (!S ? '' : S.busy ? 'Conferindo…' : esc(S.msg)) + '</div>';
    }
    if (k === 'wa') body = '<label class="lbl obl">WhatsApp da loja<div class="obtel"><span>🇧🇷 +55</span><input class="inp obi" data-in="wiz.wa" value="' + esc(fmtTel(w.wa)) + '" placeholder="(75) 9 9999-0000" inputmode="tel" autocomplete="tel"></div></label>' + (w.wa && !waOk(w.wa) ? '<div class="obst no">Confira o número com DDD.</div>' : '');
    if (k === 'cidade') body = '<div class="lbl obl">' + (w.cidade && !w.cq ? '<div class="cpicked">' + ic('pin', 20) + '<b>' + esc(w.cidade) + '</b><button class="btn sm" data-act="wcityedit">Trocar</button></div>' : '<div class="cpick"><span class="cpi">' + ic('search', 18) + '</span><input class="inp" data-in="wiz.cq" value="' + esc(w.cq) + '" placeholder="Digite e escolha: Feira de Santana, Cipó…" autocomplete="off" aria-label="Buscar cidade">' + cityList(w.cq) + '</div>') + '</div>';
    if (k === 'dono') body = '<label class="lbl obl">Seu nome<input class="inp obi" data-in="wiz.dono" value="' + esc(w.dono || '') + '" placeholder="Ex.: Janaina Souza" autocomplete="name" autocapitalize="words"></label>';
    if (k === 'logo') body = logoBody(w);
    if (k === 'visual') { H = ['Escolha o design do cardápio', 'Compare os designs e veja a prévia. As cores, a logo e a capa também podem ser ajustadas depois.']; body = body.replace(/^<h1>[^<]*<\/h1><p class="mut">[^<]*<\/p>/, ''); }
    if (k === 'horario' && isFood(w)) { var hg = hgOf(w); H = [hg.t, 'Os clientes veem se a loja está aberta. Dá para mudar quando quiser.']; body = horBody(w); }
    if (k === 'horario' && !isFood(w)) { H = ['Em quanto tempo você despacha?', 'A loja recebe pedidos 24 horas. Aqui é o prazo para separar e enviar.']; body = body.replace(/<h1>[\s\S]*?<\/h1>/, ''); }
    if (k === 'nome' && w.dono) H = ['Prazer, ' + esc(String(w.dono).trim().split(' ')[0]) + '! Qual o nome da loja?', HEAD.nome[1]];
    if (k === 'fechar') {
      var o = function (v, icn, t, d) { var on = w.fechar === v; return '<button class="opt' + (on ? ' on' : '') + '" data-act="wfechar" data-v="' + v + '"><span class="ic">' + icn + '</span><span style="flex:1">' + t + '<small>' + d + '</small></span>' + (on ? '<span style="color:#1D3FE0">' + ic('check', 22, 3) + '</span>' : '') + '</button>'; };
      body = o('whats', waIcon(24), 'Pedido no WhatsApp', 'No fim, o seu WhatsApp abre com o pedido pronto: itens, endereço, mapa, troco e sua chave Pix.') + o('app', ic('pix', 22), 'Pagamento no app', 'O cliente paga no Pix dentro da loja e manda o comprovante.') + o('ambos', ic('check', 22), 'O cliente escolhe', 'As duas opções aparecem na hora de pagar.');
    }
    var head = H ? '<h1 class="obh">' + H[0] + '</h1><p class="mut obp">' + H[1] + '</p>' : '';
    if (!H) body = body.replace(/<h1>/, '<h1 class="obh">');
    if(k==='fim')body+='<label class="lbl">Código de indicação (opcional)<input class="inp" maxlength="12" data-in="wiz.codigoParceiro" value="'+esc(w.codigoParceiro||'')+'"></label>';
    var can = canGo(w, k);
    var out = html.slice(0, a >= 0 ? a : 0) + '<div class="obbody">' + head + body + '</div>' + html.slice(z);
    out = out.replace(/<button class="btn p" data-act="(wnext|wcreate)"[^>]*>/, '<button class="btn p obnext" data-act="$1"' + (can ? '' : ' disabled style="opacity:.45"') + '>');
    return out.replace('<div class="wiz">', '<div class="wiz ob">')
      .replace('<a class="logo" href="#inicio">', '<a class="logo" data-act="wcancel" href="' + cancelHref() + '">')
      .replace('<a class="btn" href="#inicio">Cancelar</a>', '<button type="button" class="btn" data-act="wcancel">Cancelar</button>');
  };
  VIEWS.cadastro = function () { return renderCadastro(); };
  var _si = setIn;
  setIn = function (k, v, ch) {
    if (k === 'wiz.dono') { UI.wiz.dono = v; var bd = document.querySelector('.obnext'); if (bd) { var cd = canGo(UI.wiz, 'dono'); bd.disabled = !cd; bd.style.opacity = cd ? '' : '.45'; } return; }
    if (k === 'wiz.hA' || k === 'wiz.hF') { UI.wiz[k.slice(4)] = v; render(); return; }
    if (k === 'wiz.slug') { var w = UI.wiz; w.slugEdit = true; w.slug = slugify(v); checkSlug(w); paint(); return; }
    if (k === 'wiz.nome') { UI.wiz.nome = v; if (!UI.wiz.slugEdit) { UI.wiz.slug = slugify(v); var el = document.querySelector('[data-in="wiz.slug"]'); if (el) el.value = UI.wiz.slug; } checkSlug(UI.wiz); paint(); return; }
    if (k === 'wiz.wa') { var dd = String(v).replace(/\D/g, ''); if (dd.length > 11 && dd.indexOf('55') === 0) dd = dd.slice(2); UI.wiz.wa = dd.slice(0, 11); var inp = document.querySelector('[data-in="wiz.wa"]'); if (inp && String(v).replace(/\D/g, '').length > 11) inp.value = fmtTel(UI.wiz.wa); var b = document.querySelector('.obnext'); if (b) { var c = waOk(UI.wiz.wa); b.disabled = !c; b.style.opacity = c ? '' : '.45'; } return; }
    return _si(k, v, ch);
  };
  function cancelHref() {
    if (window.MV_MODE !== 'painel') return '#inicio';
    // The real router sends #inicio back to #cadastro if there is no store yet.
    // Re-enter /painel without the criar flag to return to the appropriate role screen.
    return ST.stores.length ? '#painel' : '/painel';
  }
  Object.assign(ACT, {
    wcancel: function () {
      clearTimeout(chkT);
      UI.wiz = null;
      UI.novaLoja = false;
      var href = cancelHref();
      if (href.charAt(0) === '#') go(href.slice(1));
      else location.replace(href);
      return 'nav';
    },
    wfechar: function (d) { var w = UI.wiz; w.fechar = d.v; if (d.v === 'whats') w.pag = Object.assign({}, w.pag, { pixManual: true, mp: false }); },
    wpagset: function () { UI.wiz._pagSet = 1; },
    whpre: function (d) { var w = UI.wiz, x = hgOf(w).p[+d.v]; if (!x) return; w.hA = x[1]; w.hF = x[2]; w.hor = 'custom'; },
    whdia: function (d) { var w = UI.wiz, n = +d.v; w.hD = w.hD || []; var i = w.hD.indexOf(n); if (i >= 0) w.hD.splice(i, 1); else w.hD.push(n); },
    whdq: function (d) { UI.wiz.hD = { todos: [0, 1, 2, 3, 4, 5, 6], segsab: [1, 2, 3, 4, 5, 6], terdom: [2, 3, 4, 5, 6, 0] }[d.v].slice(); },
    wlogox: function () { UI.wiz.logoImg = ''; }
  });
  var _wp = ACT.wpag; if (_wp) ACT.wpag = function (d) { UI.wiz._pagSet = 1; return _wp(d); };
  /* a loja criada leva o link escolhido, o jeito de fechar o pedido e começa vazia */
  var _ps = previewStore;
  previewStore = function (w) {
    var o = _ps(w);
    if (w.slug) o.slug = w.slug;
    if (w.fechar) o.fechar = w.fechar;
    if (w.wa) o.whatsapp = String(w.wa).replace(/\D/g, '');
    if (w.dono) o.dono = String(w.dono).trim().slice(0, 60);
    if (w.logoImg) o.logo = Object.assign({}, o.logo || {}, { img: w.logoImg });
    if (o.tipo === 'comida' && w.hA && w.hF) { o.horarios = { abre: w.hA, fecha: w.hF, dias: (w.hD && w.hD.length ? w.hD : [0, 1, 2, 3, 4, 5, 6]).slice().sort() }; }
    return o;
  };
  /* sem categoria: cria uma na hora de cadastrar o primeiro produto */
  var _np = ACT.newprod;
  ACT.newprod = function (d) { var s = store(); if (!s.cats || !s.cats.length) { s.cats = [{ id: 'c' + uid(), n: s.tipo === 'comida' ? 'Cardápio' : 'Produtos' }]; } return _np(d); };
})();
/* prévias de celular (cadastro e aparência): só para ver, nada copia nem abre. Funciona de verdade na loja aberta. */
(function () {
  function block(e) { var t = e.target; if (t && t.closest && t.closest('.phone')) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); } }
  document.addEventListener('click', block, true);
  document.addEventListener('submit', block, true);
})();
