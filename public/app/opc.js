/* MINHAVIT · opções do cardápio e dos pedidos:
   esconder esgotados, "Restam X", número do pedido do dia, presente, encomendas com data e avisos no celular */
function opV(s) { return s.vis || {}; }
function opLeft(p) { if (!p.vars || !p.vars.length) return null; return p.vars.reduce(function (a, v) { return a + (+v.est || 0); }, 0); }
function opDay(off) { var d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function opHoras(E) { return String(E.horas || '').split(/[,;\s]+/).map(function (h) { return h.trim(); }).filter(function (h) { return /^\d{1,2}:\d{2}$/.test(h); }); }

(function () {
  /* vitrine: esgotados e "Restam X" */
  var _vp = visProds;
  visProds = function (s) { var l = _vp(s); if (opV(s).hideOut) l = l.filter(function (p) { return opLeft(p) !== 0; }); return l; };
  function left(h, p, s) {
    var n = opLeft(p); if (!opV(s).left || !(n > 0 && n <= 5)) return h;
    return h.replace(/^(<[a-z]+\b[^>]*>)/, '$1<em class="opleft">' + (n === 1 ? 'Última unidade' : 'Restam ' + n) + '</em>');
  }
  if (typeof lpCard === 'function') { var _lc = lpCard; lpCard = function (p, s, i) { return left(_lc(p, s, i), p, s); }; }
  if (typeof cardP === 'function') { var _cp = cardP; cardP = function (p, s) { return left(_cp(p, s), p, s); }; }

  /* checkout: presente e data da encomenda */
  var encCache = {};
  function encLoad(s, data) {
    var k = s.slug + '|' + data; if (encCache[k] || window.MV_MODE !== 'loja') return;
    encCache[k] = { busy: true };
    fetch('/api/app/enc?slug=' + encodeURIComponent(s.slug) + '&data=' + data, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { encCache[k] = j; render(); }).catch(function () { encCache[k] = { n: 0, horas: [] }; });
  }
  function encBox(s, c) {
    var E = s.enc || {}; if (!E.on) return '';
    var min = opDay(+E.antes || 0), max = opDay(Math.max(1, +E.ate || 30)), hs = opHoras(E), info = c.encData ? encCache[s.slug + '|' + c.encData] : null;
    if (c.encData) encLoad(s, c.encData);
    var cheio = info && !info.busy && E.limDia && info.n >= +E.limDia, pegos = info && info.horas || [];
    return '<div class="bx"><h3>' + ic('clock', 20) + ' Para quando é a encomenda?</h3><label class="lbl">Data<input class="inp" type="date" data-in="ck.encData" min="' + min + '" max="' + max + '" value="' + esc(c.encData || '') + '"></label>' +
      (cheio ? '<div class="warnb">Esse dia já está lotado. Escolha outra data.</div>' : '') +
      (hs.length && c.encData && !cheio ? '<div class="lbl">' + (E.turno ? 'Turno' : 'Horário') + '<div class="chips" style="flex-wrap:wrap">' + hs.map(function (h) { var off = E.umPorHora && pegos.indexOf(h) >= 0; return '<button class="chip' + (c.encHora === h ? ' on' : '') + '"' + (off ? ' disabled style="opacity:.4;text-decoration:line-through"' : ' data-act="ench" data-v="' + h + '"') + '>' + h + '</button>'; }).join('') + '</div></div>' : '') +
      (E.aviso ? '<p class="mut" style="margin:0;font-size:13.5px">' + esc(E.aviso) + '</p>' : '') + '</div>';
  }
  var _rc = renderCheckout;
  renderCheckout = function (s) {
    var h = _rc(s); if (UI.ckStep !== 'form') return h;
    var c = UI.ck || {}, add = encBox(s, c);
    if (opV(s).presente) add += '<div class="bx"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px"><span><strong>É para presente?</strong><br><span style="font-size:13.5px;color:var(--mt)">A loja capricha na embalagem.</span></span><button class="sw' + (c.isPres ? ' on' : '') + '" data-act="ckpres" aria-label="É para presente"></button></div>' + (c.isPres ? '<label class="lbl">Nome de quem vai receber<input class="inp" data-in="ck.presente" value="' + esc(c.presente || '') + '" placeholder="Ex.: Maria"></label>' : '') + '</div>';
    if (!add) return h;
    if ((s.enc || {}).on) h = h.replace(/<div class="bx"><h3>Quando\?<\/h3>[\s\S]*?<\/div><\/div>(?=<div class="bx">)/, '');
    var i = h.indexOf('<div class="bx"><h3>Pagamento</h3>'); return i >= 0 ? h.slice(0, i) + add + h.slice(i) : h;
  };
  var _po = placeOrder;
  placeOrder = function () {
    var s = store(), c = UI.ck, E = s.enc || {};
    if (E.on && E.obrig !== false && !c.encData) { c.err = 'Escolha a data da encomenda.'; return; }
    if (E.on && c.encData && opHoras(E).length && !c.encHora) { c.err = 'Escolha o horário da encomenda.'; return; }
    if (!c.isPres) c.presente = '';
    if (c.isPres && !String(c.presente || '').trim()) c.presente = 'Sim';
    _po();
  };
  Object.assign(ACT, {
    ench: function (d) { UI.ck.encHora = d.v; },
    ckpres: function () { UI.ck.isPres = !UI.ck.isPres; }
  });
  if (typeof LIVE !== 'undefined') LIVE['ck.encData'] = 1;
  var _si = setIn;
  setIn = function (k, v, ch) {
    var a = k.split('.'), s;
    if (k === 'ck.encData') { UI.ck.encData = v; UI.ck.encHora = ''; render(); return; }
    if (a[0] === 'op') { s = store(); if (a[1] === 'numIni') s.numIni = Math.max(1, parseInt(v, 10) || 1); else { s.enc = s.enc || {}; s.enc[a[1]] = a[1] === 'horas' || a[1] === 'aviso' ? v : (parseInt(v, 10) || 0); } save(); if (ch) render(); return; }
    return _si(k, v, ch);
  };

  /* painel: cartões em Recursos */
  function sw(on, act, v) { return '<button class="sw' + (on ? ' on' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-label="' + v + '"></button>'; }
  function row(t, d, on, act, v) { return '<div class="oprow"><span><b>' + t + '</b><small>' + d + '</small></span>' + sw(on, act, v) + '</div>'; }
  var _pr = pRecursos;
  pRecursos = function (s) {
    var V = opV(s), prod = s.tipo === 'produtos', E = s.enc || {};
    var card1 = '<section class="card opcard"><h3>' + ic('box', 20) + ' Cardápio e pedidos</h3>' +
      (prod ? row('Esconder produtos esgotados', 'O produto sem estoque some da loja e volta sozinho quando o estoque voltar.', V.hideOut, 'opsw', 'hideOut') + row('Mostrar “Restam X”', 'Quando sobrar 5 ou menos, o cliente vê quantas faltam. Ajuda a decidir.', V.left, 'opsw', 'left') : '') +
      row('Número do pedido do dia', 'Começa do #0001 todo dia. Fica mais fácil chamar no balcão.', !!s.numDia, 'opsw', 'numDia') +
      (s.numDia ? '<label class="lbl oplbl">Todo dia começar no número<input class="inp" data-in="op.numIni" value="' + (s.numIni || 1) + '" inputmode="numeric" style="max-width:120px"></label>' : '') +
      row('Perguntar se é para presente', 'O cliente diz para quem é e aparece no pedido.', V.presente, 'opsw', 'presente') + '</section>';
    var card2 = '<section class="card opcard"><h3>' + ic('clock', 20) + ' Encomendas com data</h3>' + row('Cliente escolhe o dia da encomenda', 'Ótimo para bolos, doces, kits e festas.', !!E.on, 'opsw', 'enc') +
      (E.on ? '<div class="opgrid"><label class="lbl">Antecedência mínima (dias)<input class="inp" data-in="op.antes" value="' + (E.antes || 0) + '" inputmode="numeric"></label><label class="lbl">Aceitar até (dias)<input class="inp" data-in="op.ate" value="' + (E.ate || 30) + '" inputmode="numeric"></label><label class="lbl">Máximo de encomendas por dia<input class="inp" data-in="op.limDia" value="' + (E.limDia || '') + '" inputmode="numeric" placeholder="Sem limite"></label></div>' +
        '<label class="lbl oplbl">Horários ou turnos (separe por vírgula)<input class="inp" data-in="op.horas" value="' + esc(E.horas || '') + '" placeholder="Ex.: 09:00, 11:00, 14:00, 16:00"></label>' +
        row('Um pedido por horário', 'O horário escolhido some para os próximos clientes.', !!E.umPorHora, 'opsw', 'umPorHora') +
        '<label class="lbl oplbl">Aviso para o cliente (opcional)<input class="inp" data-in="op.aviso" value="' + esc(E.aviso || '') + '" placeholder="Ex.: Retirada a partir das 9h"></label>' : '') + '</section>';
    var P = UI.push || {}, ok = typeof Notification !== 'undefined' && Notification.permission === 'granted' && P.on;
    var card3 = '<section class="card opcard"><h3>' + ic('bell', 20) + ' Aviso de pedido no celular</h3><p class="mut">Quando o serviço do celular aceitar a inscrição, um novo pedido aparece mesmo com o painel fechado.</p>' +
      (ok ? '<div class="pill ok" style="align-self:flex-start">' + ic('check', 14, 3) + ' Ligado neste aparelho</div><button class="btn" data-act="pushon" style="align-self:flex-start">Ligar de novo / testar</button>'
        : '<button class="btn p" data-act="pushon" style="align-self:flex-start">' + ic('bell', 18) + ' Ligar avisos neste celular</button>') +
      (P.blocked ? '<div class="pushblk"><b>As notificações estão bloqueadas neste navegador.</b><ol><li>Toque no ícone ao lado do endereço do site (o cadeado ou os controles), lá em cima.</li><li>Toque em <b>Permissões</b> (ou Configurações do site) › <b>Notificações</b> › <b>Permitir</b>.</li><li>Volte aqui e toque em <b>Ligar avisos</b> de novo.</li></ol><small>Se não achar: Chrome › 3 pontinhos › Configurações › Configurações do site › Notificações › minhavit.vercel.app › Permitir.</small></div>' : '') + (P.local ? '<div class="pill warn" style="align-self:flex-start">Avisos com o painel aberto</div>' : '') + (P.err ? '<div class="warnb">' + esc(P.err) + '</div>' : '') + (window.mvInstall ? '<button class="btn" data-act="pwainst" style="align-self:flex-start">' + ic('plus', 16) + ' Instalar o painel como app</button>' : '') + '<p class="mut" style="font-size:12.5px;margin:0">No iPhone: abra o painel no Safari, toque em Compartilhar › “Adicionar à Tela de Início” e ligue por lá.</p></section>';
    return card1 + card2 + card3 + _pr(s);
  };
  IC.bell = IC.bell || 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4';
  IC.box = IC.box || 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10';
  Object.assign(ACT, {
    opsw: function (d) {
      var s = store();
      if (d.v === 'numDia') s.numDia = !s.numDia;
      else if (d.v === 'enc') { s.enc = s.enc || {}; s.enc.on = !s.enc.on; if (s.enc.on && s.enc.ate == null) { s.enc.ate = 30; s.enc.antes = 1; } }
      else if (d.v === 'umPorHora') { s.enc = s.enc || {}; s.enc.umPorHora = !s.enc.umPorHora; }
      else { s.vis = Object.assign({}, s.vis || {}); s.vis[d.v] = !s.vis[d.v]; }
      save();
    },
    pushon: function () {
      UI.push = UI.push || {}; UI.push.err = '';
      var ua = navigator.userAgent || '';
      if (/Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\/|TikTok|musical_ly|; wv\)/i.test(ua)) { UI.push.err = 'Você abriu o painel dentro de outro app (WhatsApp, Instagram…). Lá os avisos não funcionam. Toque nos 3 pontinhos › “Abrir no Chrome” e ligue por lá.'; return; }
      var ios = /iPhone|iPad|iPod/.test(ua), standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone;
      if (ios && !standalone) { UI.push.err = 'No iPhone, os avisos só funcionam com o painel na tela de início: no Safari, toque em Compartilhar › “Adicionar à Tela de Início”, abra por lá e ligue de novo.'; return; }
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') { UI.push.err = 'Este navegador não aceita avisos. Abra o painel no Google Chrome.'; return; }
      if (Notification.permission === 'denied') { UI.push.blocked = true; UI.push.err = ''; return; }
      UI.push.blocked = false;
      Notification.requestPermission().then(function (perm) {
        if (perm !== 'granted') { UI.push.blocked = perm === 'denied'; throw new Error(perm === 'denied' ? '' : 'Você fechou o pedido de permissão. Toque de novo em “Ligar avisos” e escolha “Permitir”.'); }
        return Promise.all([navigator.serviceWorker.register('/sw.js'), fetch('/api/painel/push', { credentials: 'same-origin' }).then(function (r) { return r.json(); })]);
      }).then(function (a) {
        var reg = a[0], key = a[1] && a[1].key; if (!key) throw new Error('Os avisos ainda não estão ativos no servidor.');
        return navigator.serviceWorker.ready.then(function () { return reg.pushManager.getSubscription(); }).then(function (old) {
          var raw = atob(key.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((key.length + 3) % 4)), arr = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
          if (old && old.options && old.options.applicationServerKey) {
            var prev = new Uint8Array(old.options.applicationServerKey);
            if (prev.length !== arr.length || prev.some(function (v, i) { return v !== arr[i]; })) return old.unsubscribe().then(function () { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: arr }); });
          }
          return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: arr });
        });
      }).then(function (sub) {
        return fetch('/api/painel/push', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sub: sub.toJSON() }) }).then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (x) { throw new Error(x.error || 'Não deu para testar este aparelho. Tente de novo.'); }); });
      }).then(function () { UI.push.on = true; UI.push.local = false; toast('Avisos ligados! Mandamos um aviso de teste.'); render(); })
        .catch(function (e) {
          UI.push.on = false;
          var serviceError = /push service error|push service not available|registration failed/i.test(e.message || '');
          UI.push.local = serviceError && Notification.permission === 'granted';
          UI.push.err = UI.push.blocked ? '' : serviceError ? 'A permissão está liberada, mas o serviço de push deste navegador recusou o cadastro. Os pedidos ainda avisam enquanto o painel estiver aberto. Abra minhavit.vercel.app/painel diretamente no app Chrome (fora desta janela) e tente ligar novamente. Se continuar, confira se o Chrome e o Google Play Services estão atualizados.' : (e.message || 'Não deu para ligar os avisos.');
          render();
          if (UI.push.local) navigator.serviceWorker.ready.then(function (reg) { return reg.showNotification('Aviso com painel aberto', { body: 'O painel vai avisar novos pedidos enquanto estiver aberto.', icon: '/icon-192.png', tag: 'mv-teste-local' }); }).catch(function () {});
        });
    }
  });
})();

/* acompanhamento do cliente: entregador e mapa de verdade */
(function () {
  var _rp = renderPedido;
  renderPedido = function () {
    var h = _rp(), o = ST.orders.find(function (x) { return x.id === UI.orderId; });
    if (o && o.dbId && /class="map/.test(h)) { var tmp = document.createElement('div'); tmp.innerHTML = h; tmp.querySelectorAll('.map').forEach(function (m) { m.remove(); }); h = tmp.innerHTML; } // pedido de verdade: sem mapa simulado
    if (!o || !o.drv || o.cancelado || o.etapa >= 4 || !o.entrega || o.entrega.tipo !== 'local') return h;
    var ET = { aceito: 'está indo buscar o seu pedido', loja: 'está pegando o seu pedido na loja', rota: 'está a caminho com o seu pedido', cliente: 'chegou! Vá até a porta', ausente: 'não conseguiu entregar. A loja vai falar com você' };
    var nm = String(o.drv.nome || 'O entregador').split(' ')[0], P = o.drvPos, map = '';
    var vivo = window.MV_MBX && window.MVMap && (o.entrega.lat != null || (P && Date.now() - P.t < 10 * 60000));
    if (vivo) map = '<div class="trkmap2"><div id="trkslot"></div><div class="trketa" id="trketa">' + (P && Date.now() - P.t < 10 * 60000 ? ic('moto', 15) + ' ' + esc(nm) + ' · ao vivo' : 'Esperando o GPS do entregador…') + '</div></div>';
    else if (P && Date.now() - P.t < 10 * 60000) { var d = .007; map = '<div class="trkmap"><iframe loading="lazy" title="Entregador no mapa" src="https://www.openstreetmap.org/export/embed.html?bbox=' + (P.lng - d) + ',' + (P.lat - d * .7) + ',' + (P.lng + d) + ',' + (P.lat + d * .7) + '&layer=mapnik&marker=' + P.lat + ',' + P.lng + '"></iframe><span>' + ic('moto', 14) + ' ' + esc(nm) + ' · atualizado ' + ago(P.t) + '</span></div>'; }
    var box = '<div class="bx trk"><div class="trkh"><span class="trka">' + ic('moto', 22) + '</span><div><b>' + esc(nm) + ' ' + esc(ET[o.drvEt] || 'vai fazer a sua entrega') + '</b>' + (o.etapa === 3 && o.codigo ? '<small>Código de entrega: <b>' + esc(o.codigo) + '</b> · fale só ao receber</small>' : '') + '</div></div>' + map + '</div>';
    var i = h.indexOf('<div class="bx">'); return i >= 0 ? h.slice(0, i) + box + h.slice(i) : h + box;
  };
  VIEWS.pedido = function () { return renderPedido(); };
  /* mapa ao vivo: fica vivo entre as atualizações (não recarrega a cada 5 s) */
  var T = { node: null, M: null, last: null, t: 0, chave: '', busy: 0 };
  var _r = render;
  render = function () {
    _r.apply(this, arguments);
    var slot = document.getElementById('trkslot'); if (!slot) return;
    var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (!o) return;
    if (!T.node) { T.node = document.createElement('div'); T.node.className = 'trkgl'; }
    if (T.node.parentNode !== slot) { slot.appendChild(T.node); if (T.M) T.M.resize(); }
    var s = store(o.storeId), L = s.geo && s.geo.lat != null ? s.geo : null, E = o.entrega || {}, cli = E.lat != null ? { lat: E.lat, lng: E.lng } : null;
    var P = o.drvPos && Date.now() - o.drvPos.t < 10 * 60000 ? o.drvPos : null;
    function upd() {
      var M = T.M; M.set('loja', L, 'Loja'); M.set('cli', cli, 'Você'); M.set('moto', P);
      var antes = o.drvEt === 'aceito' || o.drvEt === 'loja', pts = antes ? [P || L, L, cli] : [P || L, cli];
      pts = pts.filter(function (p, i, a) { return p && p.lat != null && (i === 0 || a[i - 1] !== p); });
      var chave = (o.drvEt || '') + o.id, longe = P && T.last && MVMap.dist(P, T.last) > 120;
      if (pts.length >= 2 && !T.busy && (chave !== T.chave || longe || Date.now() - T.t > 60000)) {
        var nova = chave !== T.chave; T.chave = chave; T.last = P; T.t = Date.now(); T.busy = 1;
        MVMap.rota(window.MV_MBX, pts).then(function (r) { T.busy = 0; M.linha(r.geo); var e = document.getElementById('trketa'); if (e) e.innerHTML = ic('moto', 15) + ' <b>' + (antes ? 'Chega em ~' : 'Chegando em ~') + Math.max(1, Math.round(r.min + (antes ? 5 : 0))) + ' min</b> · ' + (r.km < 1 ? Math.round(r.km * 1000) + ' m' : r.km.toFixed(1).replace('.', ',') + ' km') + (P ? ' · ao vivo' : ''); if (nova) M.ver(pts.concat([cli]), { top: 40, bottom: 40, left: 40, right: 40 }); })
          .catch(function () { T.busy = 0; if (nova) M.ver(pts, { top: 40, bottom: 40, left: 40, right: 40 }); });
      } else if (!T.ver) { T.ver = 1; M.ver([P, L, cli], { top: 40, bottom: 40, left: 40, right: 40 }); }
    }
    if (T.M) { upd(); return; }
    if (T.loading) return; T.loading = 1;
    MVMap.create(T.node, { token: window.MV_MBX, center: P || cli || L, zoom: 14, coop: true }).then(function (M) { T.M = M; upd(); }).catch(function () { T.loading = 0; });
  };
})();

/* painel instalável (Chrome mostra "Instalar app") */
(function () {
  if (window.MV_MODE !== 'painel') return;
  try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {}
  try {
    if (Notification.permission === 'granted' && 'serviceWorker' in navigator) navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      return fetch('/api/painel/push?endpoint=' + encodeURIComponent(sub.endpoint), { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && d.registered) { UI.push = UI.push || {}; UI.push.on = true; if (UI.tab === 'recursos') render(); }
      });
    }).catch(function () {});
  } catch (e) {}
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.mvInstall = e; try { render(); } catch (x) {} });
  window.addEventListener('appinstalled', function () { window.mvInstall = null; toast('Painel instalado! Abra pelo ícone MINHAVIT.'); try { render(); } catch (x) {} });
  ACT.pwainst = function () { var p = window.mvInstall; if (!p) return; p.prompt(); p.userChoice.then(function () { window.mvInstall = null; render(); }); };
  try { if (typeof Notification !== 'undefined' && Notification.permission === 'denied') { UI.push = UI.push || {}; UI.push.blocked = true; } } catch (e) {}
})();
