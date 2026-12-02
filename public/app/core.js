/* MINHAVIT — núcleo: estado, utilidades, logos, status */
var KEY = 'minhavit-demo-v4';
var ST = (function () { try { var r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch (e) {} return MV_SEED(); })();
var UI = { storeId: 'vo', tab: 'inicio', cat: 'todos', q: '', cart: [], sheet: null, ckStep: null, ck: {}, demoOpen: false, orderId: null, wiz: null, edit: null, drawer: null, fresh: {}, drv: null };
try { var u0 = JSON.parse(sessionStorage.getItem(KEY + '-ui') || 'null'); if (u0) { UI.storeId = u0.storeId || UI.storeId; UI.tab = u0.tab || UI.tab; UI.orderId = u0.orderId || null; } } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); sessionStorage.setItem(KEY + '-ui', JSON.stringify({ storeId: UI.storeId, tab: UI.tab, orderId: UI.orderId })); } catch (e) {} }
function resetDemo() { ST = MV_SEED(); UI.cart = []; UI.orderId = null; save(); toast('Demonstração reiniciada'); go('inicio'); }

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function brl(c) { return 'R$ ' + (c / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function cents(v) { var n = parseFloat(String(v).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : Math.round(n * 100); }
function money(c) { return (c / 100).toFixed(2).replace('.', ','); }
function uid() { return Math.random().toString(36).slice(2, 9); }
function store(id) { return ST.stores.find(function (s) { return s.id === (id || UI.storeId); }) || ST.stores[0]; }
function ordersOf(id) { return ST.orders.filter(function (o) { return o.storeId === id; }).sort(function (a, b) { return b.criado - a.criado; }); }
function ago(t) { var m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'agora'; if (m < 60) return 'há ' + m + ' min'; var h = Math.round(m / 60); if (h < 24) return 'há ' + h + ' h'; return 'há ' + Math.round(h / 24) + ' d'; }
function hhmm(t) { var d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
var tt;
function toast(m) { var el = document.createElement('div'); el.className = 'toast'; el.textContent = m; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600); }

/* contraste do texto sobre a cor */
function lum(hex) { var h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255; var f = function (c) { return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }
function onc(hex) { try { return lum(hex) > .42 ? '#14110C' : '#FFFFFF'; } catch (e) { return '#fff'; } }
function vars(s) { var p = s.pal; return '--p:' + p.p + ';--a:' + p.a + ';--bg:' + p.bg + ';--tx:' + p.tx + ';--on:' + onc(p.p) + ';--aon:' + onc(p.a); }

/* horário */
function toMin(h) { var a = h.split(':'); return +a[0] * 60 + +a[1]; }
function isOpen(s) { if (s.pausada) return false; var d = new Date(), H = s.horarios, m = d.getHours() * 60 + d.getMinutes(), a = toMin(H.abre), f = toMin(H.fecha), dy = d.getDay(); if (f < a) return (H.dias.indexOf(dy) >= 0 && m >= a) || (H.dias.indexOf((dy + 6) % 7) >= 0 && m <= f); if (H.dias.indexOf(dy) < 0) return false; return m >= a && m <= f; }
function openTxt(s) {
  if (s.tipo !== 'comida' && !s.pausada) return 'Aberta 24 h · pedidos online';
  if (isOpen(s)) return 'Aberto agora · até ' + s.horarios.fecha;
  if (s.pausada) return 'Pausada pelo lojista';
  var d = new Date(), m = d.getHours() * 60 + d.getMinutes();
  if (s.horarios.dias.indexOf(d.getDay()) >= 0 && m < toMin(s.horarios.abre)) return 'Fechado · abre hoje às ' + s.horarios.abre;
  return 'Fechado · abre ' + (s.horarios.dias.indexOf((d.getDay() + 1) % 7) >= 0 ? 'amanhã' : 'em breve') + ' às ' + s.horarios.abre;
}

/* ícones */
var IC = {
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', box: 'M20 7L12 3 4 7v10l8 4 8-4zM4 7l8 4 8-4M12 11v10',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', brush: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5zM7.5 11h.01M10 7h.01M15 7.5h.01',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', chat: 'M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  back: 'M15 5l-7 7 7 7', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01', star: 'M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.1L12 17l-5.5 3 1-6.1L3 9.5l6.3-.9z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', moto: 'M5.5 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.5 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.5 17h7l-3-7H9M15 6h3l3 8', store: 'M3 9l1.5-5h15L21 9M3 9h18v11H3zM9 20v-6h6v6',
  check: 'M5 12l5 5L20 7', plus: 'M12 5v14M5 12h14', edit: 'M4 20h4L20 8l-4-4L4 16z', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', copy: 'M8 8h12v12H8zM16 8V4H4v12h4', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20', card: 'M3 6h18v13H3zM3 10h18M7 15h3', pix: 'M12 3l9 9-9 9-9-9zM8 12l4-4 4 4-4 4z', cash: 'M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', menu: 'M4 7h16M4 12h16M4 17h10'
};
function ic(n, sz, sw) { return '<svg width="' + (sz || 20) + '" height="' + (sz || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[n] + '"/></svg>'; }
function mvLogo(sz, col) { return '<svg width="' + (sz || 30) + '" height="' + Math.round((sz || 30) * .76) + '" viewBox="0 0 100 76" aria-hidden="true"><path fill="' + (col || '#1D3FE0') + '" d="M8 0H22L50 28L78 0H92Q100 0 100 8V68Q100 76 92 76H64V52Q64 47 59 47H41Q36 47 36 52V76H8Q0 76 0 68V8Q0 0 8 0Z"/></svg>'; }

/* desenhos das lojas: ícones de marca, logos e banners */
var ART = {
  panela: '<path d="M14 40h72v8a24 24 0 0 1-24 24H38a24 24 0 0 1-24-24z" /><path d="M6 40h88" stroke-width="5"/><path d="M38 30c0-6 6-6 6-12M50 30c0-6 6-6 6-12M62 30c0-6 6-6 6-12" fill="none" stroke-width="4"/>',
  chama: '<path d="M50 8c6 16 26 24 26 44a26 26 0 0 1-52 0c0-10 6-17 11-21 0 8 4 12 8 12-2-14 2-25 7-35z"/>',
  pizza: '<path d="M50 10L86 78H14z"/><circle cx="44" cy="52" r="5" fill="#fff"/><circle cx="58" cy="62" r="5" fill="#fff"/><circle cx="52" cy="38" r="4" fill="#fff"/>',
  onda: '<path d="M8 58c12-14 24-14 36 0s24 14 36 0 12-4 12-4v18H8z"/><path d="M8 40c12-14 24-14 36 0s24 14 36 0" fill="none" stroke-width="6"/>',
  diamante: '<path d="M22 30l12-14h32l12 14-28 40z"/><path d="M22 30h56M40 16l10 54 10-54" fill="none" stroke-width="3" stroke="#0000"/>',
  sacola: '<path d="M20 34h60l-5 44H25z"/><path d="M38 34v-8a12 12 0 0 1 24 0v8" fill="none" stroke-width="6"/>'
};
function initials(n) { return n.split(/\s+/).filter(function (w) { return w.length > 2 || /^[A-Z]/.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
function logoSVG(s, sz) {
  sz = sz || 64; var p = s.pal, L = s.logo || {}, icn = ART[L.icone] || ART.sacola;
  if (L.img) return '<img src="' + esc(L.img) + '" alt="Logo ' + esc(s.nome) + '" style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.15);background:#fff">';
  var inner;
  if (L.estilo === 'selo') inner = '<circle cx="50" cy="50" r="48" fill="' + p.p + '"/><circle cx="50" cy="50" r="40" fill="none" stroke="' + p.a + '" stroke-width="3"/><g transform="translate(25 18) scale(.5)" fill="' + p.a + '" stroke="' + p.a + '">' + icn + '</g><text x="50" y="76" text-anchor="middle" font-family="Fraunces,serif" font-size="13" font-weight="600" fill="' + p.a + '">' + esc(s.nome.split(' ').slice(-1)[0]) + '</text>';
  else if (L.estilo === 'chama') inner = '<rect width="100" height="100" rx="26" fill="#1A1210"/><g transform="translate(20 10) scale(.6)" fill="' + p.p + '">' + icn + '</g><text x="50" y="88" text-anchor="middle" font-family="Archivo,sans-serif" font-size="15" font-weight="900" fill="' + p.a + '">' + esc(initials(s.nome)) + '</text>';
  else if (L.estilo === 'brasao') inner = '<path d="M50 4l40 12v30c0 26-18 42-40 50C28 88 10 72 10 46V16z" fill="' + p.p + '"/><g transform="translate(27 18) scale(.46)" fill="#fff">' + icn + '</g><text x="50" y="80" text-anchor="middle" font-family="Fraunces,serif" font-style="italic" font-size="14" fill="#fff">' + esc(initials(s.nome)) + '</text>';
  else if (L.estilo === 'script') inner = '<circle cx="50" cy="50" r="48" fill="' + p.p + '"/><text x="50" y="66" text-anchor="middle" font-family="Fraunces,serif" font-style="italic" font-size="46" fill="' + onc(p.p) + '">' + esc(s.nome[0]) + '</text><g transform="translate(30 70) scale(.4)" fill="' + p.a + '">' + ART.onda + '</g>';
  else if (L.estilo === 'monograma') inner = '<rect x="2" y="2" width="96" height="96" fill="' + p.bg + '" stroke="' + p.p + '" stroke-width="3"/><rect x="10" y="10" width="80" height="80" fill="none" stroke="' + p.p + '" stroke-width="1"/><text x="50" y="62" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="34" letter-spacing="3" fill="' + p.p + '">' + esc(initials(s.nome)) + '</text>';
  else inner = '<rect width="100" height="100" rx="24" fill="' + p.p + '"/><text x="50" y="64" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="36" fill="' + onc(p.p) + '">' + esc(initials(s.nome)) + '</text>';
  return '<svg class="lg" width="' + sz + '" height="' + sz + '" viewBox="0 0 100 100" role="img" aria-label="Logo ' + esc(s.nome) + '" style="flex:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.15))">' + inner + '</svg>';
}
function bannerHTML(s, h) {
  var b = s.banner || { tipo: 'padrao' }, p = s.pal;
  if (b.img && b.tipo !== 'padrao' && b.tipo !== 'mosaico') return '<img src="' + esc(b.img) + '" alt="" style="width:100%;height:' + (h || 190) + 'px;object-fit:cover">';
  var icn = ART[(s.logo && s.logo.icone) || 'sacola'], cells = '';
  for (var i = 0; i < 18; i++) { var x = (i % 6) * 70 + (Math.floor(i / 6) % 2) * 35, y = Math.floor(i / 6) * 62; cells += '<g transform="translate(' + x + ' ' + y + ') rotate(' + ((i * 37) % 40 - 20) + ' 20 20) scale(.36)" fill="none" stroke="' + onc(p.p) + '" stroke-opacity=".28" stroke-width="5">' + icn + '</g>'; }
  return '<svg viewBox="0 0 420 190" preserveAspectRatio="xMidYMid slice" style="width:100%;height:' + (h || 190) + 'px;display:block;background:' + p.p + '" aria-hidden="true">' + cells + '<text x="210" y="112" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="44" fill="' + onc(p.p) + '" stroke="' + p.p + '" stroke-width="10" paint-order="stroke">' + esc(s.nome.toUpperCase()) + '</text></svg>';
}
function prodImg(src, alt, cls) {
  if (src && src.indexOf('svg:') === 0) {
    var a = src.split(':'), k = a[1], c = a[2] || '#C62828', body;
    if (k === 'lata') body = '<rect x="36" y="18" width="28" height="64" rx="6" fill="' + c + '"/><rect x="38" y="14" width="24" height="6" rx="2" fill="#bbb"/><path d="M36 44h28" stroke="#fff" stroke-width="5"/>';
    else if (k === 'garrafa') body = '<path d="M44 12h12v12c8 4 10 10 10 18v42H34V42c0-8 2-14 10-18z" fill="' + c + '" opacity=".92"/><rect x="44" y="8" width="12" height="7" rx="2" fill="#333"/><rect x="34" y="50" width="32" height="14" fill="#fff" opacity=".85"/>';
    else body = '<path d="M30 22h40l-6 62H36z" fill="' + c + '"/><path d="M30 22h40" stroke="#fff" stroke-width="4"/><path d="M58 22l8-14" stroke="#555" stroke-width="3"/>';
    return '<svg viewBox="0 0 100 100" role="img" aria-label="' + esc(alt) + '" style="width:100%;height:100%;background:color-mix(in srgb,' + c + ' 12%,#fff)">' + body + '</svg>';
  }
  return '<img src="' + esc(src || '') + '" alt="' + esc(alt || '') + '" loading="lazy"' + (cls ? ' class="' + cls + '"' : '') + '>';
}

/* etapas do pedido */
function etapas(o, s) {
  var c = s.tipo === 'comida', t = o.entrega.tipo;
  var pay = o.pag && o.pag.status === 'pago' ? 'Pagamento confirmado' : o.pag && o.pag.metodo === 'pixzap' ? 'Pix pendente' : 'Pagamento na entrega';
  return ['Pedido recebido', pay, c ? 'Em preparo' : 'Separando', t === 'retirada' ? 'Pronto para retirar' : t === 'local' ? 'Saiu para entrega' : 'Enviado', t === 'retirada' ? 'Retirado' : 'Entregue'];
}
function colNames(s) { return s.tipo === 'comida' ? ['Aguardando pagamento', 'Novos', 'Em preparo', 'Saiu / pronto', 'Concluídos'] : ['Aguardando pagamento', 'Para separar', 'Separando', 'Enviado / pronto', 'Entregues']; }
function nextLabel(o, s) {
  var t = o.entrega.tipo;
  return [o.pag.metodo === 'pixmanual' ? 'Confirmar Pix recebido' : 'Aguardando o Mercado Pago', s.tipo === 'comida' ? 'Aceitar e preparar' : 'Começar a separar', t === 'retirada' ? 'Avisar: pronto p/ retirar' : t === 'local' ? 'Saiu para entrega' : 'Gerar etiqueta e enviar', t === 'retirada' ? 'Marcar como retirado' : t === 'local' ? 'Confirmar entrega' : 'Simular: transportadora entregou', ''][o.etapa];
}
function advance(o) {
  var s = store(o.storeId); if (o.etapa >= 4 || o.cancelado) return;
  if (o.etapa === 0) o.pag.status = 'pago';
  if (o.etapa === 2 && o.entrega.tipo === 'brasil' && !o.entrega.rastreio) o.entrega.rastreio = (o.entrega.transp === 'Jadlog' ? 'JD' : o.entrega.transp === 'Loggi' ? 'LG' : 'OY') + Math.floor(1e8 + Math.random() * 9e8) + 'BR';
  o.etapa++; o.hist.push({ t: Date.now(), s: etapas(o, s)[o.etapa] }); save();
}
function newOrderFrom(s, cart, ck) {
  var subtotal = cart.reduce(function (a, i) { return a + (i.preco + i.extra) * i.qtd; }, 0);
  var o = { id: 'o' + uid(), num: ++ST.seq, storeId: s.id, cliente: { n: ck.nome || 'Cliente', tel: ck.tel || '' }, itens: cart.map(function (i) { return { pid: i.pid, n: i.n, img: i.img, qtd: i.qtd, preco: i.preco, ops: i.ops, extra: i.extra, obs: i.obs }; }),
    subtotal: subtotal, frete: ck.frete || 0, total: subtotal + (ck.frete || 0), entrega: ck.entrega, pag: { metodo: ck.pag, status: ck.pag === 'dinheiro' || ck.pag === 'cartaoentrega' ? 'na entrega' : 'aguardando', troco: ck.troco ? cents(ck.troco) : 0 },
    etapa: ck.pag === 'dinheiro' || ck.pag === 'cartaoentrega' ? 1 : 0, codigo: String(1000 + Math.floor(Math.random() * 9000)), criado: Date.now(), agendado: ck.agendar || '', hist: [] };
  o.hist.push({ t: o.criado, s: 'Pedido recebido' }); if (o.etapa === 1) o.hist.push({ t: o.criado, s: 'Pagamento na entrega' });
  ST.orders.push(o); UI.fresh[o.id] = 1; save(); return o;
}
function pagNome(m) { return { pix: 'Pix (Mercado Pago)', cartao: 'Cartão (Mercado Pago)', pixmanual: 'Pix direto da loja', dinheiro: 'Dinheiro na entrega', cartaoentrega: 'Cartão na entrega' }[m] || m; }
function entNome(e) { return e.tipo === 'local' ? 'Entrega local · ' + (e.bairro || '') : e.tipo === 'brasil' ? (e.transp || 'Transportadora') + ' · ' + (e.cidade || e.cep || '') : 'Retirada na loja'; }
/* telefone BR: só números, sem o 55 do país (DDD + número) */
function telBR(t) { var n = String(t || '').replace(/\D/g, ''); if (n.length > 11 && n.indexOf('55') === 0) n = n.slice(2); if (n.length > 11 && n.charAt(0) === '0') n = n.replace(/^0+/, ''); if (n.length === 10 && /[6-9]/.test(n.charAt(2))) n = n.slice(0, 2) + '9' + n.slice(2); /* celular antigo sem o 9 */ return n; }
/* número válido? celular com DDD (11 dígitos, começa com 9 depois do DDD) ou fixo (10 dígitos) */
function telOk(t) { var n = telBR(t); if (!/^[1-9][1-9]/.test(n)) return false; if (n.length === 11) return n.charAt(2) === '9'; return n.length === 10 && /[2-5]/.test(n.charAt(2)); }
function waNum(t) { var n = telBR(t); return n ? '55' + n : ''; }
