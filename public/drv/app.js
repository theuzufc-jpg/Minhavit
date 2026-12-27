/* MINHAVIT · app do entregador da loja:
   a loja passa as entregas (ou o entregador pega as prontas), ir à loja, pegar, ir ao cliente,
   código de entrega, cobrança e troco, cliente ausente com foto, rota com várias entregas,
   localização ao vivo para a loja e o cliente, e ganhos do dia e da semana. */
(function () {
  var B = window.DRV, K = 'mvdrv-' + B.slug + '-';
  var st = { tab: 'inicio', som: ls('som') !== '0', data: null, err: '', cur: null, seen: JSON.parse(ls('seen') || '[]'), offer: null, sheet: null, pos: null, gpsErr: '', busy: 0 };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(K + k); localStorage.setItem(K + k, v); } catch (e) { return null; } }
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var brl = function (c) { return ((c || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var IC = {
    pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', nav: 'M3 11l18-8-8 18-2-8z', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
    wa: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2z', moto: 'M5 17a2 2 0 1 0 0 .1M19 17a2 2 0 1 0 0 .1M7 17h8l3-6h-4l-2-4H9M14 11l-2 6', check: 'M5 12l5 5L20 7',
    bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2', store: 'M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6', home: 'M3 11l9-8 9 8M5 10v10h14V10', cash: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', cam: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', route: 'M6 19a2 2 0 1 0 0-.1M18 7a2 2 0 1 0 0-.1M6 17V9a4 4 0 0 1 4-4h2M18 9v6a4 4 0 0 1-4 4h-2',
    ref: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7', x: 'M18 6L6 18M6 6l12 12', alert: 'M12 3l10 18H2zM12 10v4M12 17v.5', clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'
  };
  var ic = function (n, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + IC[n] + '"/></svg>'; };
  var FORMA = { dinheiro: 'Dinheiro', cartaoentrega: 'Cartão (maquininha)', pixmanual: 'Pix', pixzap: 'Pix', pix: 'Pix', cartao: 'Cartão' };
  function toast(t) { var e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
  function api(m, body) {
    var u = '/api/entregador/' + encodeURIComponent(B.slug) + (m === 'GET' ? '?k=' + encodeURIComponent(B.k) : '');
    return fetch(u, { method: m, cache: 'no-store', headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(Object.assign({ k: B.k }, body)) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'Sem conexão'); return j; }); });
  }
  function km(a, b) { if (!a || !b || a.lat == null || b.lat == null) return null; var R = 6371, r = function (x) { return x * Math.PI / 180; }, dA = r(b.lat - a.lat), dO = r(b.lng - a.lng), h = Math.pow(Math.sin(dA / 2), 2) + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.pow(Math.sin(dO / 2), 2); return 2 * R * Math.asin(Math.sqrt(h)) * 1.3; }
  function kmT(k) { return k == null ? '' : (k < 1 ? Math.round(k * 1000) + ' m' : k.toFixed(1).replace('.', ',') + ' km'); }
  function kmOf(o) { return o.km != null ? o.km : km(st.data && st.data.loja.geo, o); }
  function ago(t) { var m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 1 ? 'agora' : m < 60 ? 'há ' + m + ' min' : 'há ' + Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : ''); }
  function hora(t) { return new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function fone(f) { f = String(f || '').replace(/\D/g, ''); if (f.length > 11 && f.indexOf('55') === 0) f = f.slice(2); return f ? '55' + f : ''; }
  function validPoint(o) { return [o.lat,o.lng].every(function(v){return v!=null&&String(v).trim()!==''&&Number.isFinite(Number(v))}) && Math.abs(+o.lat)<=90 && Math.abs(+o.lng)<=180 && (+o.lat!==0||+o.lng!==0); }
  function address(o) { return [o.end,o.bairro,B.cidade].filter(Boolean).join(', '); }
  function dest(o) { return validPoint(o) ? Number(o.lat)+','+Number(o.lng) : encodeURIComponent(address(o)); }
  function gmaps(o) { return 'https://www.google.com/maps/dir/?api=1&destination=' + dest(o) + '&travelmode=driving'; }
  function waze(o) { return validPoint(o) ? 'https://waze.com/ul?navigate=yes&ll=' + dest(o) : 'https://waze.com/ul?navigate=yes&q=' + dest(o); }
  function lojaNav() { var g = st.data && st.data.loja.geo; return g ? 'https://www.google.com/maps/dir/?api=1&destination=' + g.lat + ',' + g.lng : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((st.data && st.data.loja.end) || B.nome); }
  function osm(p, lbl, o) {
    if (B.mbx && window.MVMap && p && p.lat != null) {
      var L = st.data && st.data.loja.geo, pts = lbl === 'Loja' ? [{ k: 'loja', lat: p.lat, lng: p.lng }] : [L ? { k: 'loja', lat: L.lat, lng: L.lng } : null, { k: 'cli', lat: p.lat, lng: p.lng }];
      if (st.pos) pts.push({ k: 'moto', lat: st.pos.lat, lng: st.pos.lng });
      return '<button class="smap" data-a="mapa" data-id="' + (o ? o.id : '') + '"><img loading="lazy" alt="Mapa" src="' + esc(MVMap.estatica(B.mbx, pts, 600, 260)) + '"><span>' + ic('nav', 16) + ' Abrir mapa com a rota</span></button>';
    }
    if (!p || p.lat == null) return ''; if (!p || p.lat == null) return ''; var d = .006; return '<div class="map"><iframe loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=' + (p.lng - d) + ',' + (p.lat - d * .7) + ',' + (p.lng + d) + ',' + (p.lat + d * .7) + '&layer=mapnik&marker=' + p.lat + ',' + p.lng + '" title="Mapa"></iframe><span>' + esc(lbl) + '</span></div>'; }

  /* ordem da rota: o mais perto primeiro, a partir de onde estou */
  function rota(list) {
    var a = list.filter(function (o) { return o.et !== 'aceito' && o.et !== 'loja'; }), b = list.filter(function (o) { return o.et === 'aceito' || o.et === 'loja'; });
    var from = st.pos || (st.data && st.data.loja.geo), out = [], rest = a.slice();
    while (rest.length) { var bi = 0, bd = 1e9; rest.forEach(function (o, i) { var d = km(from, o); if (d != null && d < bd) { bd = d; bi = i; } }); var n = rest.splice(bi, 1)[0]; out.push(n); if (n.lat != null) from = n; }
    return b.concat(out);
  }
  function current() { var m = rota(st.data.meus); return m.find(function (o) { return o.id === st.cur; }) || m[0]; }
  function fullRoute(list) {
    var l = rota(list).filter(function (o) { return o.et !== 'aceito' && o.et !== 'loja'; }); if (!l.length) return '';
    var last = l[l.length - 1], wp = l.slice(0, -1).map(dest).join('|');
    return 'https://www.google.com/maps/dir/?api=1&destination=' + dest(last) + (wp ? '&waypoints=' + wp : '') + '&travelmode=driving';
  }

  var STEP = { aceito: 0, loja: 1, rota: 2, cliente: 3, ausente: 3, fim: 4 }, STL = ['Aceito', 'Na loja', 'A caminho', 'No cliente', 'Entregue'];
  function activeCard(o) {
    var s = STEP[o.et] != null ? STEP[o.et] : 0, f = fone(o.fone), toLoja = s < 2;
    var steps = '<div class="steps">' + STL.map(function (x, i) { return '<span class="' + (i < s ? 'd' : i === s ? 'c' : '') + '"></span>'; }).join('') + '</div><div class="stl">' + STL.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>';
    var head = '<div class="h"><h2>' + (toLoja ? 'Retire na loja' : o.et === 'ausente' ? 'Entrega não concluída' : 'Leve até o cliente') + '</h2><span class="tag">#' + esc(o.num) + '</span></div>';
    var place = toLoja
      ? '<div class="addr">' + ic('store') + '<span><b>' + esc(st.data.loja.nome) + '</b><small>' + esc(st.data.loja.end || 'Endereço da loja') + '</small></span></div>' + osm(st.data.loja.geo, 'Loja', o)
      : '<div class="who"><span class="av">' + esc(String(o.nome || '?').charAt(0).toUpperCase()) + '</span><div><b>' + esc(o.nome || 'Cliente') + '</b><small>' + (kmOf(o) != null ? kmT(kmOf(o)) + ' da loja · ' : '') + 'pedido ' + ago(o.criado) + '</small></div></div>' +
        '<div class="addr">' + ic('pin') + '<span><b>' + esc(o.end || 'Endereço no mapa') + '</b>' + (o.bairro ? '<small>' + esc(o.bairro) + '</small>' : '') + (o.ref ? '<small>Ref.: ' + esc(o.ref) + '</small>' : '') + (validPoint(o) ? '<small class="gps">Ponto exato marcado pelo cliente</small>' : '') + '<button type="button" style="color:inherit;text-decoration:underline;padding:8px 0" data-a="copyaddr" data-address="' + esc(o.end ? address(o) : validPoint(o) ? dest(o) : address(o)) + '">Copiar destino</button></span></div>' + osm(validPoint(o) ? o : null, 'Cliente', o);
    var acts = '<div class="acts">' + (toLoja ? '<a href="' + lojaNav() + '" target="_blank" rel="noopener">' + ic('nav') + 'Ir à loja</a>' + (st.data.loja.wa ? '<a href="https://wa.me/' + fone(st.data.loja.wa) + '" target="_blank" rel="noopener">' + ic('wa') + 'Loja</a>' : '<span></span>') + '<span></span><span></span>'
      : '<a href="' + gmaps(o) + '" target="_blank" rel="noopener">' + ic('nav') + 'Maps</a><a href="' + waze(o) + '" target="_blank" rel="noopener">' + ic('route') + 'Waze</a>' + (f ? '<a href="tel:+' + f + '">' + ic('phone') + 'Ligar</a><a href="https://wa.me/' + f + '?text=' + encodeURIComponent('Olá, ' + String(o.nome || '').split(' ')[0] + '! Sou ' + B.me + ', entregador da ' + B.nome + '. ' + (s >= 3 ? 'Cheguei com o seu pedido #' + o.num + '.' : 'Estou a caminho com o seu pedido #' + o.num + '.')) + '" target="_blank" rel="noopener">' + ic('wa') + 'Mensagem</a>' : '<span></span><span></span>')) + '</div>';
    var pay = o.pago ? '<div class="pay pg">' + ic('check') + '<span>Já está pago</span><big>' + brl(o.total) + '</big></div>'
      : '<div class="pay co">' + ic('cash') + '<span>Cobrar · ' + esc(FORMA[o.forma] || 'na entrega') + (o.troco ? '<small>Cliente paga com ' + brl(o.troco) + ' · troco de ' + brl(o.troco - o.total) + '</small>' : '') + '</span><big>' + brl(o.total) + '</big></div>';
    var its = '<div class="its">' + o.itens.map(function (i) { return '<b>' + i.q + '×</b> ' + esc(i.n); }).join(' · ') + '</div>' + (o.obs ? '<div class="obs">' + esc(o.obs) + '</div>' : '');
    var btn = { aceito: ['loja', 'store', 'Cheguei na loja', ''], loja: ['peguei', 'bag', 'Peguei o pedido', ''], rota: ['cliente', 'pin', 'Cheguei no cliente', ''], cliente: ['fim', 'check', 'Finalizar entrega', 'ok'], ausente: ['denovo', 'ref', 'Tentar entregar de novo', ''] }[o.et] || ['loja', 'store', 'Cheguei na loja', ''];
    var aus = o.et === 'ausente' ? '<div class="pay co">' + ic('alert') + '<span>' + esc((o.ausente && o.ausente.motivo) || 'Cliente ausente') + '<small>A loja foi avisada. Combine com ela se volta ou tenta de novo.</small></span></div>' : '';
    var extra = s < 2 ? '<button class="lnk" data-a="soltar" data-id="' + o.id + '">Não vou conseguir levar</button>' : (o.et === 'rota' || o.et === 'cliente') ? '<button class="lnk bad" data-a="ausenteq" data-id="' + o.id + '">Não consegui entregar</button>' : '';
    var mbtn = B.mbx ? '<button class="mbig" data-a="mapa" data-id="' + o.id + '">' + ic('nav', 20) + (toLoja ? 'Ver rota até a loja' : 'Ver rota até o cliente') + '</button>' : '';
    return '<section class="card">' + head + steps + aus + place + mbtn + acts + (toLoja ? '' : pay) + its + (toLoja ? pay : '') + '<button class="big ' + btn[3] + '" data-a="' + btn[0] + '" data-id="' + o.id + '">' + ic(btn[1], 22) + btn[2] + '</button>' + extra + '</section>';
  }
  function routeCard(list) {
    if (list.length < 2) return '';
    var r = rota(list), cur = current(), fr = fullRoute(list);
    return '<section class="card rota"><div class="h"><h3>Sua rota · ' + r.length + ' entregas</h3>' + (fr ? '<a class="tag" href="' + fr + '" target="_blank" rel="noopener">Abrir rota</a>' : '') + '</div>' + r.map(function (o, i) { return '<button class="ri' + (cur && cur.id === o.id ? ' cur' : '') + '" data-a="sel" data-id="' + o.id + '"><span class="n">' + (i + 1) + '</span><div><b>' + esc(o.bairro || o.end || o.nome) + '</b><small>#' + esc(o.num) + ' · ' + STL[STEP[o.et] || 0] + (o.pago ? '' : ' · cobrar ' + brl(o.total)) + '</small></div></button>'; }).join('') + '</section>';
  }
  function livreRow(o) {
    var k = kmOf(o), n = o.itens.reduce(function (a, i) { return a + i.q; }, 0), L = st.data && st.data.loja.geo;
    var img = B.mbx && window.MVMap && o.lat != null ? '<img class="lvmap" loading="lazy" alt="" src="' + esc(MVMap.estatica(B.mbx, [L ? { k: 'loja', lat: L.lat, lng: L.lng } : null, { k: 'cli', lat: o.lat, lng: o.lng }], 600, 220)) + '">' : '';
    return '<div class="lv2 card">' + img + '<div class="lvt"><div><b>' + esc(o.bairro || 'Entrega') + '</b><small>' + esc(String(o.end || '').split(' · ')[0] || 'Endereço no pedido') + '</small></div><span class="g">' + brl(o.ganho) + '<small>você ganha</small></span></div>' +
      '<div class="lvc"><span>' + ic('route', 15) + (k != null ? kmT(k) + ' da loja' : 'distância no mapa') + '</span><span>' + ic('bag', 15) + n + ' ite' + (n === 1 ? 'm' : 'ns') + '</span><span>' + ic('clock', 15) + (o.etapa >= 3 ? 'pronto' : 'em preparo') + '</span></div>' +
      '<div class="lvp ' + (o.pago ? 'pg' : 'co') + '">' + (o.pago ? ic('check', 16) + 'Já pago' : ic('cash', 16) + 'Cobrar ' + brl(o.total) + ' · ' + esc(FORMA[o.forma] || 'na entrega')) + '<small>#' + esc(o.num) + ' · ' + ago(o.criado) + '</small></div>' +
      '<button class="ac2" data-a="aceitar" data-id="' + o.id + '">' + ic('moto', 20) + 'Levar esta entrega</button></div>';
  }
  function livreRowOld(o) { var k = kmOf(o); return '<div class="lv card"><span class="g">' + brl(o.ganho) + '</span><div><b>' + esc(o.bairro || 'Entrega') + (k != null ? ' · ' + kmT(k) : '') + '</b><small>#' + esc(o.num) + ' · ' + o.itens.reduce(function (a, i) { return a + i.q; }, 0) + ' itens · ' + (o.etapa >= 3 ? 'pronto' : 'em preparo') + ' · ' + ago(o.criado) + (o.pago ? '' : ' · cobrar ' + brl(o.total)) + '</small></div><button class="ac" data-a="aceitar" data-id="' + o.id + '">Levar</button></div>'; }
  function viewInicio() {
    var D = st.data; if (!D) return '<div class="empty">' + (st.err ? esc(st.err) : 'Carregando…') + '</div>';
    var h = '';
    if (D.meus.length) { var c = current(); h += activeCard(c) + routeCard(D.meus); }
    else h += '<section class="card off"><span class="ic">' + ic('moto', 40) + '</span><h2>Nenhuma entrega com você</h2><p>Quando a loja passar uma entrega para você, ela aparece aqui com som. Deixe o app aberto.</p></section>';
    var L = D.livres;
    if (L.length) h += '<div class="sec">Pedidos da loja sem entregador · ' + L.length + '</div>' + L.map(livreRow).join('');
    if (D.meus.length) h += '<div class="gpsb"><i class="' + (st.pos ? '' : 'no') + '"></i>' + (st.pos ? 'GPS ativo · a loja e o cliente veem você no mapa' : (st.gpsErr || 'Ligando o GPS…')) + '</div>';
    return h;
  }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function viewGanhos() {
    var D = st.data; if (!D) return '';
    var F = D.feitos, hoje = dayKey(Date.now()), d0 = new Date(); d0.setHours(0, 0, 0, 0); var semana = d0.getTime() - ((d0.getDay() + 6) % 7) * 864e5;
    var H = F.filter(function (o) { return dayKey(o.entregueEm || o.criado) === hoje; }), W = F.filter(function (o) { return (o.entregueEm || o.criado) >= semana; });
    var sum = function (l) { return l.reduce(function (a, o) { return a + (o.ganho || 0); }, 0); };
    var grp = {}; F.forEach(function (o) { var k = new Date(o.entregueEm || o.criado).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }); (grp[k] = grp[k] || []).push(o); });
    return '<div class="sum"><div class="hi"><span>Hoje</span><b>' + brl(sum(H)) + '</b><span>' + H.length + ' entrega' + (H.length === 1 ? '' : 's') + '</span></div><div><span>Esta semana</span><b>' + brl(sum(W)) + '</b><span>' + W.length + ' entrega' + (W.length === 1 ? '' : 's') + '</span></div></div>' +
      '<p style="margin:0;color:var(--mt);font-size:13px">O valor é o que a loja combinou com você por entrega. O pagamento é feito pela loja.</p>' +
      (F.length ? Object.keys(grp).map(function (k) { var l = grp[k]; return '<div class="day"><span style="text-transform:capitalize">' + esc(k) + '</span><span>' + brl(sum(l)) + '</span></div><section class="card" style="gap:0;padding:6px 16px">' + l.map(function (o) { return '<div class="ln"><span><b>#' + esc(o.num) + ' · ' + esc(o.bairro || o.nome) + '</b><small>' + hora(o.entregueEm || o.criado) + (o.pago ? '' : ' · não recebido') + '</small></span><b>' + brl(o.ganho) + '</b></div>'; }).join('') + '</section>'; }).join('') : '<div class="card empty">Suas entregas feitas aparecem aqui.</div>');
  }
  function viewConta() {
    var D = st.data || { loja: {} };
    return '<section class="card"><div class="who"><span class="av">' + esc(String(B.me || '?').charAt(0).toUpperCase()) + '</span><div><b>' + esc(B.me) + '</b><small>Entregador da ' + esc(B.nome) + '</small></div></div></section>' +
      '<section class="card"><div class="row"><span><b>Som de entrega nova</b><br><small style="color:var(--mt)">Toca e vibra quando chega uma entrega.</small></span><button class="sw' + (st.som ? ' on' : '') + '" data-a="som"></button></div><div class="row"><span><b>Testar som</b></span><button class="ghost" style="width:auto;padding:0 18px" data-a="testsom">Tocar</button></div></section>' +
      (D.loja.wa ? '<a class="ghost" href="https://wa.me/' + fone(D.loja.wa) + '" target="_blank" rel="noopener">' + ic('wa') + ' Falar com a loja</a>' : '') +
      '<section class="card"><b>Use como aplicativo</b><p style="margin:0;color:var(--mt);line-height:1.5;font-size:14px">No Chrome, toque nos 3 pontinhos › “Adicionar à tela inicial”. No iPhone, toque em Compartilhar › “Adicionar à Tela de Início”. Deixe o app aberto e a tela ligada durante as entregas para o GPS funcionar.</p></section>';
  }
  function sheetHTML() {
    var S = st.sheet, o = st.data && st.data.meus.find(function (x) { return x.id === S.id; }); if (!o) return '';
    if (S.k === 'cobrar') return '<div class="sh" data-a="x"><div class="shb" data-stop="1"><h3>Receba do cliente</h3><div class="troco"><div><span>Total do pedido</span><b>' + brl(o.total) + '</b></div><div><span>Forma</span><b>' + esc(FORMA[o.forma] || 'Na entrega') + '</b></div>' + (o.troco ? '<div><span>Cliente paga com</span><b>' + brl(o.troco) + '</b></div><div><span>Devolva de troco</span><span class="t">' + brl(o.troco - o.total) + '</span></div>' : '') + '</div><button class="big ok" data-a="recebi" data-id="' + o.id + '">' + ic('check', 22) + 'Recebi ' + brl(o.total) + '</button><button class="ghost" data-a="naorecebi" data-id="' + o.id + '">Entreguei, mas não recebi</button><button class="lnk" data-a="x">Voltar</button></div></div>';
    if (S.k === 'codigo') { var c = S.code || ''; return '<div class="sh" data-a="x"><div class="shb" data-stop="1"><h3>Código de entrega</h3><p>Peça ao cliente os 4 números que aparecem no pedido dele.</p><div class="code">' + [0, 1, 2, 3].map(function (i) { return '<span class="' + (c.length === i ? 'f' : '') + '">' + (c[i] || '') + '</span>'; }).join('') + '</div>' + (S.err ? '<div class="err">' + esc(S.err) + '</div>' : '') + '<div class="kp">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(function (k) { return k ? '<button data-a="key" data-v="' + k + '">' + k + '</button>' : '<span></span>'; }).join('') + '</div><button class="big ok" data-a="confirmar" data-id="' + o.id + '"' + (c.length === 4 && !st.busy ? '' : ' disabled') + '>' + ic('check', 22) + 'Confirmar entrega</button><button class="lnk" data-a="x">Voltar</button></div></div>'; }
    if (S.k === 'ausente') { var M = ['Cliente não atende', 'Endereço não encontrado', 'Ninguém em casa', 'Cliente recusou o pedido', 'Outro motivo']; return '<div class="sh" data-a="x"><div class="shb" data-stop="1"><h3>Não consegui entregar</h3><p>A loja recebe o aviso na hora.</p>' + M.map(function (m) { return '<button class="opt' + (S.m === m ? ' on' : '') + '" data-a="mot" data-v="' + esc(m) + '">' + esc(m) + '</button>'; }).join('') + '<label class="ph">' + (S.foto ? '<img src="' + S.foto + '" alt="">Trocar foto' : ic('cam', 22) + ' Tirar foto do local (opcional)') + '<input type="file" accept="image/*" capture="environment" data-f="foto" hidden></label><button class="big dk" data-a="ausente" data-id="' + o.id + '"' + (S.m && !st.busy ? '' : ' disabled') + '>Avisar a loja</button><button class="lnk" data-a="x">Voltar</button></div></div>'; }
    return '';
  }
  function draw() {
    var D = st.data, nM = D ? D.meus.length : 0;
    $('app').innerHTML = '<header class="top"><div class="tr"><div class="lg">' + (B.logo ? '<img src="' + esc(B.logo) + '" alt="">' : esc(B.ini)) + '</div><div class="tt"><b>' + esc(B.nome) + '</b><small>Olá, ' + esc(String(B.me).split(' ')[0]) + '</small></div><a class="onl" href="' + (st.data && st.data.loja.wa ? 'https://wa.me/' + fone(st.data.loja.wa) : '#') + '" target="_blank" rel="noopener">' + ic('wa', 18) + ' Loja</a></div></header>' +
      '<main>' + (st.tab === 'ganhos' ? viewGanhos() : st.tab === 'conta' ? viewConta() : viewInicio()) + '</main>' +
      '<nav class="nav"><div>' + [['inicio', 'moto', 'Entregas', nM], ['ganhos', 'cash', 'Ganhos', 0], ['conta', 'user', 'Conta', 0]].map(function (t) { return '<button class="' + (st.tab === t[0] ? 'on' : '') + '" data-tab="' + t[0] + '">' + ic(t[1], 22) + t[2] + (t[3] ? '<b>' + t[3] + '</b>' : '') + '</button>'; }).join('') + '</div></nav>';
    $('ov').innerHTML = st.sheet ? sheetHTML() : '';
    if (MP.open) mapPainel();
  }

  /* mapa em tela cheia: rota até a loja e depois até o cliente, com a motinha ao vivo */
  var MP = { open: false, id: null, M: null, el: null, last: null, alvo: null, t: 0, info: null };
  function alvoDe(o) { var L = st.data.loja.geo; return STEP[o.et] != null && STEP[o.et] < 2 ? { k: 'loja', p: L, nome: st.data.loja.nome, sub: st.data.loja.end || 'Endereço da loja' } : { k: 'cli', p: o.lat != null ? { lat: o.lat, lng: o.lng } : null, nome: o.nome || 'Cliente', sub: [String(o.end || '').split(' · ')[0], o.bairro].filter(Boolean).join(' · ') }; }
  function abrirMapa(id) {
    var o = st.data && st.data.meus.find(function (x) { return x.id === id; }); if (!o) return;
    gpsOn(); MP.open = true; MP.id = id; MP.last = null; MP.info = null;
    if (!MP.el) { MP.el = document.createElement('div'); MP.el.id = 'mapv'; MP.el.innerHTML = '<div class="mvm" id="mvm"></div><div class="mvtop"><button class="mvx" data-a="mfechar" aria-label="Fechar mapa">' + ic('x', 22) + '</button><div class="mveta" id="mveta">Calculando rota…</div></div><button class="mvfol" id="mvfol" data-a="mseguir" aria-label="Seguir minha posição">' + ic('nav', 20) + '</button><div class="mvp" id="mvp"></div>'; document.body.appendChild(MP.el); }
    MP.el.style.display = 'block'; document.body.classList.add('mvon'); mapPainel();
    var a = alvoDe(o), c = st.pos || a.p || st.data.loja.geo;
    if (MP.M) { MP.M.resize(); atualizarMapa(true); return; }
    MVMap.create($('mvm'), { token: B.mbx, center: c, zoom: 15 }).then(function (M) { MP.M = M; M.onUnfollow = function () { var f = $('mvfol'); if (f) f.classList.remove('on'); }; atualizarMapa(true); })
      .catch(function (e) { $('mveta').textContent = e.message; });
  }
  function fecharMapa() { MP.open = false; if (MP.el) MP.el.style.display = 'none'; document.body.classList.remove('mvon'); }
  function mapSeguir() { if (!MP.M) return; var on = !MP.M.follow; MP.M.seguir(on, st.pos); $('mvfol').classList.toggle('on', on); if (!on) atualizarMapa(true); }
  function mapPainel() {
    var o = st.data && st.data.meus.find(function (x) { return x.id === MP.id; }), box = $('mvp'); if (!box) return;
    if (!o) { fecharMapa(); return; }
    var a = alvoDe(o), f = fone(o.fone), btn = { aceito: ['loja', 'store', 'Cheguei na loja', ''], loja: ['peguei', 'bag', 'Peguei o pedido', ''], rota: ['cliente', 'pin', 'Cheguei no cliente', ''], cliente: ['fim', 'check', 'Finalizar entrega', 'ok'], ausente: ['denovo', 'ref', 'Tentar entregar de novo', ''] }[o.et] || ['loja', 'store', 'Cheguei na loja', ''];
    var ext = a.k === 'loja' ? lojaNav() : gmaps(o);
    box.innerHTML = '<div class="mvph"><span class="mvpi ' + a.k + '">' + ic(a.k === 'loja' ? 'store' : 'home', 20) + '</span><div><small>' + (a.k === 'loja' ? 'Buscar o pedido #' + esc(o.num) + ' na loja' : 'Entregar o pedido #' + esc(o.num)) + '</small><b>' + esc(a.nome) + '</b><span>' + esc(a.sub) + '</span>' + (a.k === 'cli' && o.ref ? '<span>Ref.: ' + esc(o.ref) + '</span>' : '') + '</div></div>' +
      (a.k === 'cli' ? (o.pago ? '<div class="mvpay pg">' + ic('check', 16) + 'Já está pago</div>' : '<div class="mvpay co">' + ic('cash', 16) + 'Cobrar ' + brl(o.total) + ' · ' + esc(FORMA[o.forma] || 'na entrega') + (o.troco ? ' · troco de ' + brl(o.troco - o.total) : '') + '</div>') : '') +
      '<div class="mvpa"><a href="' + ext + '" target="_blank" rel="noopener">' + ic('route', 18) + 'Voz no Maps</a>' + (a.k === 'cli' && f ? '<a href="tel:+' + f + '">' + ic('phone', 18) + 'Ligar</a><a href="https://wa.me/' + f + '" target="_blank" rel="noopener">' + ic('wa', 18) + 'WhatsApp</a>' : st.data.loja.wa ? '<a href="https://wa.me/' + fone(st.data.loja.wa) + '" target="_blank" rel="noopener">' + ic('wa', 18) + 'Loja</a>' : '') + '</div>' +
      '<button class="big ' + btn[3] + '" data-a="' + btn[0] + '" data-id="' + o.id + '">' + ic(btn[1], 22) + btn[2] + '</button>';
    try { MP.el.style.setProperty('--mvph', box.offsetHeight + 'px'); } catch (e) {}
    if (MP.M) atualizarMapa(false);
  }
  function padM() { var h = ($('mvp') && $('mvp').offsetHeight) || 240; return { top: 110, bottom: h + 40, left: 60, right: 60 }; }
  function atualizarMapa(enquadrar) {
    var M = MP.M, o = st.data && st.data.meus.find(function (x) { return x.id === MP.id; }); if (!M || !o) return;
    var a = alvoDe(o), L = st.data.loja.geo, cli = o.lat != null ? { lat: o.lat, lng: o.lng } : null;
    M.set('loja', L, 'Loja'); M.set('cli', cli, String(o.nome || 'Cliente').split(' ')[0]); M.set('moto', st.pos);
    var ori = st.pos || (a.k === 'cli' ? L : null), chave = a.k + o.id;
    var mudou = MP.alvo !== chave, longe = ori && MP.last && MVMap.dist(ori, MP.last) > 120, velho = Date.now() - MP.t > 60000;
    if (a.p && ori && (mudou || longe || velho || !MP.last)) {
      MP.alvo = chave; MP.last = ori; MP.t = Date.now();
      MVMap.rota(B.mbx, [ori, a.p]).then(function (r) { if (!MP.open) return; M.linha(r.geo); MP.info = r; eta(a); if (enquadrar || mudou) M.ver([ori, a.p], padM()); })
        .catch(function () { M.linha({ type: 'LineString', coordinates: [[ori.lng, ori.lat], [a.p.lng, a.p.lat]] }); MP.info = { km: MVMap.dist(ori, a.p) / 1000 * 1.3, min: null }; eta(a); if (enquadrar || mudou) M.ver([ori, a.p], padM()); });
    } else if (enquadrar) { M.ver([ori, a.p, L, cli], padM()); eta(a); }
    if (!a.p) $('mveta').textContent = a.k === 'cli' ? 'Cliente sem ponto no mapa · use o endereço' : 'Loja sem ponto no mapa';
    else if (!ori) $('mveta').textContent = 'Ligue o GPS para ver a rota';
  }
  function eta(a) { var r = MP.info, e = $('mveta'); if (!e || !r) return; e.innerHTML = '<b>' + (r.min != null ? Math.max(1, Math.round(r.min)) + ' min' : '—') + '</b><span>' + kmT(r.km) + ' até ' + (a.k === 'loja' ? 'a loja' : 'o cliente') + '</span>'; }
  window.mvMapPos = function (p) { if (MP.open && MP.M) { MP.M.set('moto', p); atualizarMapa(false); } };

  /* som */
  var actx = null;
  function beep(n) {
    if (!st.som) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var t = actx.currentTime; [0, .22, .44].slice(0, n || 3).forEach(function (d, i) { var o = actx.createOscillator(), g = actx.createGain(); o.type = 'square'; o.frequency.value = i % 2 ? 1175 : 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.18, t + d); g.gain.exponentialRampToValueAtTime(.001, t + d + .2); o.start(t + d); o.stop(t + d + .2); }); } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([300, 120, 300, 120, 300]); } catch (e) {}
  }
  var known = null;
  function notify(j) {
    var ids = j.meus.map(function (o) { return 'm' + o.id; }).concat(j.livres.map(function (o) { return 'l' + o.id; }));
    if (known) { var nm = j.meus.filter(function (o) { return known.indexOf('m' + o.id) < 0; }), nl = j.livres.filter(function (o) { return known.indexOf('l' + o.id) < 0 && known.indexOf('m' + o.id) < 0; });
      if (nm.length) { beep(); toast('Nova entrega para você: #' + nm[0].num); } else if (nl.length) { beep(2); toast('Pedido novo na loja: #' + nl[0].num); } }
    known = ids;
    if (j.meus.length) { gpsOn(); wakeOn(); } else gpsOff();
  }
  /* dados */
  var busyL = 0;
  function load() {
    if (busyL) return; busyL = 1;
    api('GET').then(function (j) { st.data = j; st.err = ''; notify(j); if (!st.sheet) draw(); })
      .catch(function (e) { st.err = e.message; if (!st.data) draw(); }).then(function () { busyL = 0; });
  }
  function act(id, a, extra) {
    st.busy = 1;
    return api('PATCH', Object.assign({ id: id, act: a }, extra || {})).then(function (j) { st.busy = 0; return j; }).catch(function (e) { st.busy = 0; throw e; });
  }

  /* GPS e tela ligada */
  var watch = null, lastSent = 0, wake = null;
  function gpsOn() {
    if (!navigator.geolocation) { st.gpsErr = 'Este celular não informa a localização.'; return; }
    if (watch != null) return;
    watch = navigator.geolocation.watchPosition(function (p) {
      st.pos = { lat: p.coords.latitude, lng: p.coords.longitude, h: p.coords.heading != null && !isNaN(p.coords.heading) && p.coords.speed > 1 ? p.coords.heading : null }; st.gpsErr = ''; if (window.mvMapPos) window.mvMapPos(st.pos);
      if (st.data && st.data.meus.some(function (o) { return o.et !== 'fim'; }) && Date.now() - lastSent > 5000) { lastSent = Date.now(); api('POST', { lat: st.pos.lat, lng: st.pos.lng, h: st.pos.h }).catch(function () {}); }
    }, function () { st.gpsErr = 'Libere a localização para a loja e o cliente verem você no mapa.'; draw(); }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 });
  }
  function gpsOff() { if (watch != null) { navigator.geolocation.clearWatch(watch); watch = null; } }
  function wakeOn() { try { if ('wakeLock' in navigator && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () {}); } catch (e) {} }

  /* foto do local (reduzida) */
  document.addEventListener('change', function (ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f || ev.target.dataset.f !== 'foto') return;
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () { var m = 640, r = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); st.sheet.foto = c.toDataURL('image/jpeg', .6); URL.revokeObjectURL(url); draw(); };
    img.src = url;
  });

  document.addEventListener('click', function (ev) {
    var tb = ev.target.closest('[data-tab]'); if (tb) { st.tab = tb.dataset.tab; draw(); window.scrollTo(0, 0); return; }
    var t = ev.target.closest('[data-a]'); if (!t) return;
    if (t.dataset.a === 'x' && ev.target.closest('[data-stop]') && t.classList.contains('sh')) return;
    var a = t.dataset.a, id = +t.dataset.id;
    if(a==='copyaddr'){
      var addressText=t.dataset.address;
      if(!addressText)return toast('Endereço indisponível');
      function manualCopy(){window.prompt('Copie o destino',addressText)}
      if(!navigator.clipboard)return manualCopy();
      navigator.clipboard.writeText(addressText).then(function(){toast('Destino copiado')}).catch(manualCopy);return;
    }
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {}
    if (a === 'som') { st.som = !st.som; ls('som', st.som ? '1' : '0'); draw(); return; }
    if (a === 'testsom') { var s0 = st.som; st.som = true; beep(); st.som = s0; return; }
    if (a === 'sel') { st.cur = id; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (a === 'x') { st.sheet = null; draw(); return; }
    if (a === 'mapa') { abrirMapa(id || (current() && current().id)); return; }
    if (a === 'mfechar') { fecharMapa(); return; }
    if (a === 'mseguir') { mapSeguir(); return; }
    if (a === 'aceitar') { t.disabled = true; act(id, 'aceitar').then(function () { st.cur = id; st.tab = 'inicio'; known = null; toast('Entrega é sua! Vá até a loja.'); load(); window.scrollTo(0, 0); }).catch(function (e) { toast(e.message); load(); }); return; }
    if (a === 'soltar') { if (!confirm('Devolver esta entrega para a loja?')) return; act(id, 'soltar').then(function () { toast('Entrega liberada'); load(); }).catch(function (e) { toast(e.message); }); return; }
    if (a === 'loja' || a === 'peguei' || a === 'cliente' || a === 'denovo') {
      t.disabled = true; act(id, a).then(function (j) { var m = st.data.meus.find(function (x) { return x.id === id; }); if (m && j.o) Object.assign(m, j.o); draw(); toast({ loja: 'Avise a loja que chegou', peguei: 'Boa entrega! O cliente foi avisado.', cliente: 'Chame o cliente', denovo: 'Tente de novo' }[a]); load(); }).catch(function (e) { toast(e.message); t.disabled = false; }); return;
    }
    if (a === 'fim') { var o = st.data.meus.find(function (x) { return x.id === id; }); if (o && !o.pago) st.sheet = { k: 'cobrar', id: id }; else if (st.data.codigo) st.sheet = { k: 'codigo', id: id, code: '' }; else { finish(id, true); return; } draw(); return; }
    if (a === 'recebi' || a === 'naorecebi') { var rec = a === 'recebi'; if (st.data.codigo) { st.sheet = { k: 'codigo', id: id, code: '', rec: rec }; draw(); } else { st.sheet = null; finish(id, rec); } return; }
    if (a === 'key') { var S = st.sheet; S.err = ''; if (t.dataset.v === '⌫') S.code = (S.code || '').slice(0, -1); else if ((S.code || '').length < 4) S.code = (S.code || '') + t.dataset.v; draw(); return; }
    if (a === 'confirmar') { var S2 = st.sheet; finish(id, S2.rec !== false, S2.code); return; }
    if (a === 'ausenteq') { st.sheet = { k: 'ausente', id: id }; draw(); return; }
    if (a === 'mot') { st.sheet.m = t.dataset.v; draw(); return; }
    if (a === 'ausente') { var S3 = st.sheet; act(id, 'ausente', { motivo: S3.m, foto: S3.foto || null }).then(function () { st.sheet = null; toast('A loja foi avisada'); load(); }).catch(function (e) { toast(e.message); }); draw(); return; }
  });
  function finish(id, rec, code) {
    act(id, 'entregar', { recebido: rec !== false, codigo: code || '' }).then(function () { st.sheet = null; beep(1); toast('Entrega concluída!'); st.cur = null; load(); })
      .catch(function (e) { if (st.sheet && st.sheet.k === 'codigo') { st.sheet.err = e.message; st.sheet.code = ''; draw(); } else toast(e.message); });
  }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { load(); if (st.data && st.data.meus.length) wakeOn(); } });
  draw(); load();
  setInterval(function () { if (!document.hidden) load(); }, 8000);
  setInterval(function () { if (!st.sheet) draw(); }, 60000);
})();
