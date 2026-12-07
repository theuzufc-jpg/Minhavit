/* MINHAVIT · impressora de verdade
   - Bluetooth direto (Chrome no Android ou computador): manda a comanda em ESC/POS para a térmica
   - Janela de impressão do aparelho (qualquer impressora instalada, inclusive apps como RawBT), em 58 ou 80 mm */
(function () {
  if (window.MV_MODE !== 'painel') return;
  var BT = { dev: null, ch: null, busy: false };
  var SVCS = ['000018f0-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455', '0000ff00-0000-1000-8000-00805f9b34fb', '0000ffe0-0000-1000-8000-00805f9b34fb', '0000fee7-0000-1000-8000-00805f9b34fb', '0000ae30-0000-1000-8000-00805f9b34fb'];
  function C(s) { var R = recOf(s); R.comanda = R.comanda || {}; var c = R.comanda; if (!c.papel) c.papel = /80/.test(c.imp || '') ? 80 : 58; if (!c.modo) c.modo = temBT || /Bluetooth/.test(c.imp || '') ? 'bt' : 'sistema'; if (!c.copias) c.copias = 1; return c; }
  var temBT = !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
  function ligado() { return !!(BT.ch && BT.dev && BT.dev.gatt && BT.dev.gatt.connected); }

  /* ---------- conexão Bluetooth ---------- */
  function acharCanal(server) {
    return server.getPrimaryServices().then(function (svs) {
      var i = 0;
      function prox() {
        if (i >= svs.length) throw new Error('Essa impressora não aceitou a conexão. Confira se ela é térmica Bluetooth (BLE).');
        return svs[i++].getCharacteristics().then(function (chs) {
          var c = chs.find(function (x) { return x.properties.writeWithoutResponse || x.properties.write; });
          return c || prox();
        }).catch(function (e) { if (/não aceitou/.test(e.message)) throw e; return prox(); });
      }
      return prox();
    });
  }
  function conectar(dev) {
    BT.dev = dev;
    dev.addEventListener && dev.addEventListener('gattserverdisconnected', function () { BT.ch = null; try { render(); } catch (e) {} });
    return dev.gatt.connect().then(acharCanal).then(function (ch) { BT.ch = ch; var c = C(store()); c.btNome = dev.name || 'Impressora'; c.con = true; save(); render(); return ch; });
  }
  function escolher() {
    if (!temBT) { toast('Este navegador não conecta Bluetooth. Use o Chrome no Android ou no computador, ou imprima pela janela do aparelho.'); return Promise.reject(new Error('sem bt')); }
    return navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: SVCS }).then(conectar);
  }
  function religar() {
    if (ligado()) return Promise.resolve(BT.ch);
    if (BT.dev) return conectar(BT.dev);
    if (navigator.bluetooth && navigator.bluetooth.getDevices) {
      return navigator.bluetooth.getDevices().then(function (l) { var n = C(store()).btNome, d = l.find(function (x) { return x.name === n; }) || l[0]; if (!d) throw new Error('reconectar'); return conectar(d); });
    }
    return Promise.reject(new Error('reconectar'));
  }

  /* ---------- texto da comanda (ESC/POS) ---------- */
  function saA(t) { return String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7E\n]/g, ''); }
  function money(c) { return 'R$ ' + (c / 100).toFixed(2).replace('.', ','); }
  function linhas(o, s, W, raw) {
    var sa = raw ? function (t) { return String(t == null ? '' : t); } : saA, e = o.entrega || {}, d = new Date(o.criado), out = [];
    function lr(a, b) { a = sa(a); b = sa(b); var sp = W - a.length - b.length; if (sp < 1) { out.push(['', a]); out.push(['', ' '.repeat(Math.max(0, W - b.length)) + b]); return; } out.push(['', a + ' '.repeat(sp) + b]); }
    function wrap(t, pre) { t = sa(t); pre = pre || ''; var w = W - pre.length; while (t.length > w) { var k = t.lastIndexOf(' ', w); if (k < 8) k = w; out.push(['', pre + t.slice(0, k)]); t = t.slice(k).trim(); } if (t) out.push(['', pre + t]); }
    var dash = '-'.repeat(W);
    out.push(['C B', sa(s.nome).toUpperCase()]);
    if (s.whatsapp) out.push(['C', sa(s.whatsapp)]);
    out.push(['', dash]);
    out.push(['C 2', e.mesa ? 'MESA ' + e.mesa : e.tipo === 'local' ? 'ENTREGA' : e.tipo === 'brasil' ? 'ENVIO' : 'RETIRADA']);
    if (e.nomeUnidade) wrap('Retirar em: ' + e.nomeUnidade);
    out.push(['C B', 'PEDIDO #' + o.num]);
    out.push(['C', d.toLocaleDateString('pt-BR') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')]);
    if (o.agendado) out.push(['C B', 'AGENDADO: ' + sa(o.agendado)]);
    out.push(['', dash]);
    (o.itens || []).forEach(function (i) {
      out.push(['B', '']); lr(i.qtd + 'x ' + i.n, money((i.preco + (i.extra || 0)) * i.qtd)); out[out.length - 1][0] = 'B';
      (i.ops || []).forEach(function (x) { wrap(x, '  + '); });
      if (i.obs) wrap('OBS: ' + i.obs, '  ');
    });
    out = out.filter(function (x) { return !(x[0] === 'B' && x[1] === ''); });
    out.push(['', dash]);
    lr('Subtotal', money(o.subtotal || 0));
    if (o.frete) lr('Entrega', money(o.frete));
    if (o.desconto) lr('Cupom ' + (o.cupom || ''), '-' + money(o.desconto));
    lr('TOTAL', money(o.total || 0)); out[out.length - 1][0] = 'B';
    lr(pagNome(o.pag.metodo), o.pag.status === 'pago' ? 'PAGO' : 'COBRAR');
    if (o.pag.troco) lr('Troco para', money(o.pag.troco));
    out.push(['', dash]);
    wrap((o.cliente && o.cliente.n) + ' - ' + (o.cliente && o.cliente.tel));
    if (e.tipo === 'local') { wrap(e.end + (e.bairro ? ' - ' + e.bairro : '')); if (e.ref) wrap('Ref.: ' + e.ref); }
    if (e.enderecoUnidade) wrap('Local: ' + e.enderecoUnidade);
    if (o.observacao) wrap('OBS. PEDIDO: ' + o.observacao);
    if (e.tipo !== 'brasil' && o.codigo) out.push(['', 'Codigo de entrega: ' + o.codigo]);
    out.push(['', dash]);
    out.push(['C', location.host + '/loja/' + sa(s.slug)]);
    return out;
  }
  function escpos(o, s) {
    var c = C(s), W = c.papel === 80 ? 48 : 32, b = [0x1b, 0x40, 0x1b, 0x74, 0x00];
    function str(t) { for (var i = 0; i < t.length; i++) b.push(t.charCodeAt(i) & 0x7f); }
    linhas(o, s, W).forEach(function (l) {
      var f = l[0];
      b.push(0x1b, 0x61, /C/.test(f) ? 1 : 0); b.push(0x1b, 0x45, /B|2/.test(f) ? 1 : 0); b.push(0x1d, 0x21, /2/.test(f) ? 0x11 : 0x00);
      str(l[1]); b.push(0x0a);
    });
    b.push(0x1b, 0x45, 0, 0x1d, 0x21, 0, 0x1b, 0x61, 0, 0x0a, 0x0a, 0x0a, 0x1d, 0x56, 0x42, 0x00);
    return new Uint8Array(b);
  }
  function enviar(bytes) {
    var ch = BT.ch, i = 0, N = 180, sem = ch.properties.writeWithoutResponse;
    function prox() {
      if (i >= bytes.length) return Promise.resolve();
      var part = bytes.slice(i, i + N); i += N;
      var p = sem && ch.writeValueWithoutResponse ? ch.writeValueWithoutResponse(part) : ch.writeValueWithResponse ? ch.writeValueWithResponse(part) : ch.writeValue(part);
      return p.then(function () { return new Promise(function (r) { setTimeout(r, sem ? 25 : 0); }); }).then(prox);
    }
    return prox();
  }

  /* ---------- janela de impressão do aparelho ---------- */
  function janela(o, s, vias) {
    var c = C(s), W = c.papel === 80 ? 48 : 32, mm = c.papel === 80 ? 80 : 58;
    var txt = linhas(o, s, W, true).map(function (l) { var cls = (/C/.test(l[0]) ? 'c ' : '') + (/B/.test(l[0]) ? 'b ' : '') + (/2/.test(l[0]) ? 'g' : ''); return '<div class="' + cls + '">' + esc(l[1]) + '</div>'; }).join('');
    var all = ''; for (var v = 0; v < vias; v++) all += '<section>' + txt + '</section>';
    var w = window.open('', '_blank', 'width=420,height=700'); if (!w) { toast('Permita abrir janelas para imprimir'); return false; }
    w.document.write('<html><head><title>Comanda #' + o.num + '</title><style>@page{size:' + mm + 'mm auto;margin:2mm}body{margin:0;font:' + (c.papel === 80 ? 12 : 11) + 'px/1.35 "Courier New",monospace;color:#000;width:' + (mm - 4) + 'mm}div{white-space:pre-wrap;word-break:break-word}.c{text-align:center}.b{font-weight:700}.g{font-size:1.7em;font-weight:900}section{page-break-after:always}section:last-child{page-break-after:auto}</style></head><body>' + all + '<script>setTimeout(function(){print();setTimeout(function(){close()},800)},250)<\/script></body></html>');
    w.document.close(); return true;
  }

  /* ---------- imprimir ---------- */
  function imprimir(o, auto) {
    var s = store(o.storeId), c = C(s), vias = Math.max(1, +c.copias || 1);
    if (c.modo === 'bt' && temBT) {
      if (BT.busy) { toast('Imprimindo, espere um pouco'); return; }
      BT.busy = true;
      return religar().then(function () { var b = escpos(o, s), p = Promise.resolve(); for (var v = 0; v < vias; v++) p = p.then(function () { return enviar(b); }); return p; })
        .then(function () { BT.busy = false; o.impresso = Date.now(); toast('🖨️ Comanda #' + o.num + ' impressa' + (vias > 1 ? ' (' + vias + ' vias)' : '')); })
        .catch(function (e) { BT.busy = false; if (e && e.message === 'reconectar') { UI.impPend = o.id; toast('Toque em “Reconectar impressora” para imprimir o #' + o.num); render(); } else toast((e && e.message) || 'Não deu para imprimir'); });
    }
    if (auto) { UI.impPend = o.id; render(); return; } /* janela precisa de um toque do lojista */
    if (janela(o, s, vias)) o.impresso = Date.now();
  }
  window.mvImprimir = imprimir;

  ACT.comprint = function (d) { if (typeof essOn === 'function' && !essOn(store())) { UI.comanda = null; UI.essLock = 'comanda'; return; } var o = ST.orders.find(function (x) { return x.id === (d.id || UI.comanda); }); UI.comanda = null; if (o) imprimir(o); };
  ACT.impcon = function () { escolher().then(function () { toast('Impressora conectada: ' + (BT.dev.name || 'Bluetooth')); }).catch(function (e) { if (e && e.name === 'NotFoundError') return; if (e && e.message !== 'sem bt') toast(e.message || 'Não deu para conectar'); }); };
  ACT.impre = function () { var id = UI.impPend; (BT.dev ? conectar(BT.dev) : escolher()).then(function () { UI.impPend = null; var o = id && ST.orders.find(function (x) { return x.id === id; }); if (o) imprimir(o); else render(); }).catch(function (e) { if (e && e.name !== 'NotFoundError') toast((e && e.message) || 'Não deu para conectar'); }); };
  ACT.impdes = function () { try { BT.dev && BT.dev.gatt && BT.dev.gatt.disconnect(); } catch (e) {} BT.dev = null; BT.ch = null; var c = C(store()); c.btNome = ''; c.con = false; save(); };
  ACT.impmodo = function (d) { var c = C(store()); c.modo = d.v; save(); };
  ACT.imppapel = function (d) { var c = C(store()); c.papel = +d.v; save(); };
  ACT.impteste = function () {
    var s = store(), o = { id: 'teste', num: 'TESTE', criado: Date.now(), entrega: { tipo: 'retirada' }, itens: [{ qtd: 1, n: 'Teste de impressão', preco: 100, ops: ['Acentuação: pão, açaí, coração'], obs: '' }], subtotal: 100, total: 100, pag: { metodo: 'pix', status: 'pago' }, cliente: { n: 'Cliente teste', tel: s.whatsapp || '' }, codigo: '1234', storeId: s.id };
    imprimir(o);
  };
  ACT.impfeito = function () { UI.impPend = null; };
  ACT.impagora = function () { var o = ST.orders.find(function (x) { return x.id === UI.impPend; }); UI.impPend = null; if (o) imprimir(o); };

  /* imprime sozinho ao aceitar */
  advance = (function (_a) { return function (o) { var b = o.etapa, s = store(o.storeId), R = recOf(s); var _ac = R.comanda.auto; R.comanda.auto = false; try { _a(o); } finally { R.comanda.auto = _ac; } if (b === 1 && o.etapa === 2 && R.comanda.on && R.comanda.auto && !o.impresso && (typeof essOn !== 'function' || essOn(s))) imprimir(o, true); }; })(advance);

  /* configuração em Recursos › Comanda impressa */
  function corpo(s) {
    var c = C(s), last = ordersOf(s.id)[0];
    var modo = '<div><b style="font-size:14.5px">Como imprime</b><div class="xseg" style="margin-top:8px"><button class="' + (c.modo === 'bt' ? 'on' : '') + '" data-act="impmodo" data-v="bt">Bluetooth direto</button><button class="' + (c.modo !== 'bt' ? 'on' : '') + '" data-act="impmodo" data-v="sistema">Janela de impressão</button></div></div>';
    var con = c.modo === 'bt' ? (!temBT ? '<div class="rcwarn">Este navegador não conecta impressora Bluetooth. Abra o painel no <b>Chrome do Android</b> (ou do computador). No iPhone, use “Janela de impressão”.</div>'
      : ligado() ? '<div class="impok">' + ic('check', 16, 3) + '<span><b>' + esc(BT.dev.name || c.btNome || 'Impressora') + '</b> conectada</span><button class="lnk" data-act="impdes">Desconectar</button></div>'
        : (c.btNome ? '<div class="impcon2"><span>Última impressora: <b>' + esc(c.btNome) + '</b>. Ligue a impressora e toque em reconectar.</span><button class="btn p" data-act="impre">Reconectar impressora</button></div>' : '<button class="btn p" data-act="impcon" style="align-self:flex-start">' + ic('print', 17) + ' Conectar impressora Bluetooth</button><small class="mut">Ligue a impressora térmica, toque no botão e escolha ela na lista. Funciona com as impressoras BLE de 58 e 80 mm mais vendidas.</small>'))
      : '<small class="mut">Abre a janela de impressão do aparelho com a comanda no tamanho do papel. Serve para impressora USB, Wi-Fi ou apps de impressora térmica (ex.: RawBT no Android).</small>';
    return modo + con +
      '<div class="cpg"><label class="lbl">Papel<div class="xseg sm"><button class="' + (c.papel !== 80 ? 'on' : '') + '" data-act="imppapel" data-v="58">58 mm</button><button class="' + (c.papel === 80 ? 'on' : '') + '" data-act="imppapel" data-v="80">80 mm</button></div></label><label class="lbl">Vias<select class="inp" data-in="imp.copias">' + [1, 2, 3].map(function (n) { return '<option' + (+c.copias === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span><strong>Imprimir sozinho ao aceitar o pedido</strong><br><span class="mut" style="font-size:14px">' + (c.modo === 'bt' ? 'Aceitou, saiu a comanda. Deixe o painel aberto com a impressora ligada.' : 'Ao aceitar, aparece o botão para imprimir na hora.') + '</span></span><button class="sw' + (c.auto ? ' on' : '') + '" data-act="impauto" aria-label="Imprimir sozinho"></button></div>' +
      '<div class="row"><button class="btn" data-act="impteste">' + ic('print', 17) + ' Imprimir teste</button>' + (last ? '<button class="btn" data-act="comanda" data-id="' + last.id + '">Ver último pedido</button>' : '') + '</div>';
  }
  var _pr = pRecursos;
  pRecursos = function (s) {
    var h = _pr(s); C(s);
    return h.replace(/(Comanda impressa<\/h3>[\s\S]*?<div class="ebody">)[\s\S]*?(<\/div><\/section>)/, function (m, a, b) { return a + corpo(s) + b; }).replace('Impressora térmica Bluetooth, USB ou Wi-Fi.', 'Impressora térmica Bluetooth, USB ou Wi-Fi, de verdade.');
  };
  var _si = setIn;
  setIn = function (k, v, ch) { if (k === 'imp.copias') { C(store()).copias = +v; save(); return; } return _si(k, v, ch); };

  /* comanda na tela: mostra a impressora real */
  var _ch = comandaHTML;
  comandaHTML = function () { var h = _ch(), s = store(), c = C(s); return h.replace(/<span class="mut" style="font-size:13px">[\s\S]*?<\/span><div class="row"><button class="btn" data-act="comclose">/, '<span class="mut" style="font-size:13px">' + ic('print', 16) + ' ' + (c.modo === 'bt' ? (ligado() ? esc(BT.dev.name || 'Impressora') + ' · conectada' : 'Bluetooth · toque em Imprimir para conectar') : 'Janela de impressão · ' + c.papel + ' mm') + '</span><div class="row"><button class="btn" data-act="comclose">'); };

  /* aviso para imprimir o pedido aceito (quando precisa de um toque) */
  var _rp = renderPainel;
  renderPainel = function () {
    var h = _rp(), o = UI.impPend && ST.orders.find(function (x) { return x.id === UI.impPend; }); if (!o) return h;
    var bt = C(store()).modo === 'bt' && temBT && !ligado();
    return h + '<div class="impbar" role="status"><span>' + ic('print', 18) + ' Comanda do pedido <b>#' + esc(String(o.num)) + '</b></span><button class="btn sm p" data-act="' + (bt ? 'impre' : 'impagora') + '">' + (bt ? 'Reconectar e imprimir' : 'Imprimir') + '</button><button class="x2" data-act="impfeito" aria-label="Fechar">×</button></div>';
  };
})();
