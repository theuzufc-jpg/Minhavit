/* MINHAVIT · entrega e fechamento do pedido:
   - endereço com "Usar minha localização", CEP automático e campos que o lojista escolhe
   - taxa por bairro, fixa ou por distância (GPS da loja até o GPS do cliente)
   - link do mapa no pedido e troco
   - pedido enviado pelo WhatsApp da loja (só WhatsApp, só no app, ou o cliente escolhe) */

var XCAMPOS = [['cep', 'CEP'], ['rua', 'Rua'], ['num', 'Número'], ['bairro', 'Bairro'], ['comp', 'Complemento'], ['ref', 'Ponto de referência']];
var XDEF = { cep: 'off', rua: 'req', num: 'req', bairro: 'req', comp: 'on', ref: 'on' };
function xL(s) { return (s.entrega && s.entrega.local) || {}; }
function xModo(s) { return xL(s).taxaModo || 'bairro'; }
function xCampo(s, k) { var C = xL(s).campos || {}; return C[k] || XDEF[k]; }
function xGpsOn(s) { return xL(s).gps !== false; }
function xFechar(s) { return s.fechar || 'app'; }
function xKm(a, b) { var R = 6371, r = function (x) { return x * Math.PI / 180; }, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng), h = Math.pow(Math.sin(dLa / 2), 2) + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.pow(Math.sin(dLo / 2), 2); return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.3 * 10) / 10; }
function xKmTxt(k) { return String(k.toFixed(1)).replace('.', ',') + ' km'; }
/* taxa igual à do servidor (lib/app/pricing.ts) */
function xTaxa(s, c) {
  var L = xL(s), m = xModo(s);
  if (m === 'fixa') return { taxa: +(L.fixa != null ? L.fixa : ((L.bairros || [])[0] || {}).taxa || 0) || 0, ok: true };
  if (m === 'distancia') {
    var D = L.dist || {}, g = s.geo;
    if (!g || typeof g.lat !== 'number') return { taxa: 0, ok: false, msg: 'A loja ainda não marcou o endereço dela.' };
    if (c.lat == null) return { taxa: 0, ok: false, msg: 'Toque em “Usar minha localização” para calcular a taxa.' };
    var km = c.kmRua > 0 ? c.kmRua : xKm(g, { lat: +c.lat, lng: +c.lng });
    if (D.raio && km > +D.raio) return { taxa: 0, ok: false, km: km, msg: 'Você está a ' + xKmTxt(km) + '. A loja entrega até ' + D.raio + ' km.' };
    return { taxa: Math.round((+D.base || 0) + Math.max(0, km - (+D.ate || 0)) * (+D.km || 0)), ok: true, km: km };
  }
  var b = (L.bairros || [])[c.bairro];
  return b ? { taxa: b.taxa || 0, ok: true } : { taxa: 0, ok: false };
}
/* junta os campos no texto do endereço que vai para a loja */
function xEnd(c) {
  var p = [], r = String(c.rua || '').trim(), n = String(c.num || '').trim();
  if (r) p.push(r + (n ? ', ' + n : ''));
  else if (n) p.push('Nº ' + n);
  if (String(c.comp || '').trim()) p.push(String(c.comp).trim());
  if (String(c.cep || '').replace(/\D/g, '').length === 8) p.push('CEP ' + String(c.cep).replace(/\D/g, '').replace(/(\d{5})(\d{3})/, '$1-$2'));
  return p.join(' · ');
}
function xFalta(s, c) {
  var f = [];
  XCAMPOS.forEach(function (x) {
    if (xCampo(s, x[0]) !== 'req') return;
    if (x[0] === 'bairro') { if (xModo(s) === 'bairro' ? (c.bairro === '' || c.bairro == null) : !String(c.bairroTxt || '').trim()) f.push('Bairro'); return; }
    if (!String(c[x[0]] || '').trim()) f.push(x[1]);
  });
  if (!String(c.rua || '').trim() && xCampo(s, 'rua') !== 'req' && !String(c.num || '').trim() && c.lat == null) f.push('Endereço');
  return f;
}
function xNorm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
function xMatchBairro(s, nome) {
  var n = xNorm(nome); if (!n) return -1;
  var l = xL(s).bairros || [];
  for (var i = 0; i < l.length; i++) { var b = xNorm(l[i].n); if (b === n || b.indexOf(n) === 0 || n.indexOf(b) === 0) return i; }
  return -1;
}

/* ---------- formulário de endereço no checkout ---------- */
function xEntHTML(s, c) {
  var L = xL(s), m = xModo(s), T = xTaxa(s, c), lbl = function (k, t) { var v = xCampo(s, k); return v === 'off' ? '' : '<span>' + t + (v === 'on' ? ' <span class="xop">(opcional)</span>' : '') + '</span>'; };
  var inp = function (k, ph, mode) { var t = lbl(k, (XCAMPOS.find(function (x) { return x[0] === k; }) || [0, k])[1]); return t ? '<label class="lbl">' + t + '<input class="inp" data-in="ck.' + k + '" value="' + esc(c[k] || '') + '" placeholder="' + ph + '"' + (mode ? ' inputmode="' + mode + '"' : '') + '></label>' : ''; };
  var gps = xGpsOn(s) ? '<button class="xgps' + (c.lat != null ? ' on' : '') + '" data-act="gps">' + ic('pin', 20) + '<span><b>' + (c.lat != null ? 'Localização marcada' : 'Usar minha localização atual') + '</b><small>' + (c.lat != null ? 'O entregador recebe o ponto exato no mapa' + (c.acc ? ' · precisão de ' + Math.round(c.acc) + ' m' : '') : (c.gpsBusy ? 'Buscando sua localização…' : 'Mais rápido e o entregador acha fácil')) + '</small></span>' + (c.lat != null ? ic('check', 20, 3) : '') + '</button>' + (c.gpsErr ? '<div class="xerr">' + esc(c.gpsErr) + '</div>' : '') : '';
  var bairro = '';
  if (xCampo(s, 'bairro') !== 'off' || m === 'bairro') {
    bairro = m === 'bairro'
      ? '<label class="lbl">Bairro<select class="inp" data-in="ck.bairro"><option value="">Escolha o bairro</option>' + (L.bairros || []).map(function (b, i) { return '<option value="' + i + '"' + (String(c.bairro) === String(i) ? ' selected' : '') + '>' + esc(b.n) + ' · ' + (b.taxa ? brl(b.taxa) : 'grátis') + (b.tempo ? ' · ' + esc(b.tempo) : '') + '</option>'; }).join('') + '</select></label>'
      : inp('bairro', 'Seu bairro').replace('data-in="ck.bairro"', 'data-in="ck.bairroTxt"').replace('value="' + esc(c.bairro || '') + '"', 'value="' + esc(c.bairroTxt || '') + '"');
  }
  var rua = xCampo(s, 'rua') !== 'off' || xCampo(s, 'num') !== 'off' ? '<div class="xrow">' + inp('rua', 'Ex.: Rua das Flores') + inp('num', 'Nº', 'numeric') + '</div>' : '';
  var taxa = m === 'distancia' ? '<div class="xtx' + (T.ok ? '' : ' w') + '">' + ic('moto', 18) + '<span>' + (T.ok ? 'Você está a ' + xKmTxt(T.km) + (c.kmRua > 0 ? ' pela rua' : '') + ' · taxa ' + (T.taxa ? brl(T.taxa) : 'grátis') : esc(T.msg || '')) + '</span></div>' : m === 'fixa' ? '<div class="xtx">' + ic('moto', 18) + '<span>Taxa de entrega: ' + (T.taxa ? brl(T.taxa) : 'grátis') + '</span></div>' : '';
  var falta = xFalta(s, c);
  return '<div class="xent">' + gps + inp('cep', '00000-000', 'numeric') + rua + bairro + inp('comp', 'Apto, bloco, casa 2…') + inp('ref', 'Ex.: casa de muro azul') + taxa + (falta.length && (c.rua || c.num || c.lat != null || c.cep) ? '<div class="xfalta">Falta: ' + falta.join(', ') + '</div>' : '') + '</div>';
}

(function () {
  /* checkout */
  var _rc = renderCheckout;
  renderCheckout = function (s) {
    var c = UI.ck || {}, f = xFechar(s), want = c.pag;
    var h = _rc(s);
    if (['pix', 'cartao', 'pixchave', 'pixexp', 'pixok'].indexOf(UI.ckStep) >= 0 || UI.ckStep !== 'form') return h;
    if (c.modo === 'local') {
      c.end = xEnd(c);
      var a = h.indexOf('<label class="lbl">Bairro<select class="inp" data-in="ck.bairro">'), z = h.indexOf('Usar minha localização</button>', a);
      if (a >= 0 && z > a) h = h.slice(0, a) + xEntHTML(s, c) + h.slice(z + 'Usar minha localização</button>'.length);
      return h; // delivery orders remain in the checkout and don't send an unpaid order to WhatsApp
    }
    if (f === 'whats' && ['pix', 'cartao', 'pixmanual'].indexOf(want) >= 0) want = c.pag = 'pixzap';
    var R = s.receb || {}, chave = R.chave && String(R.chave.v || '').trim();
    if ((f === 'whats' || f === 'ambos') && chave) {
      if (want === 'pixzap') { c.pag = 'pixzap'; h = h.replace(/(<button class="opt) on(" data-act="pag")/g, '$1$2'); }
      if (f === 'whats') h = h.replace(/<button class="opt[^"]*" data-act="pag" data-v="(pix|cartao|pixmanual)"[\s\S]*?<\/button>/g, '');
      var zb = '<button class="opt' + (c.pag === 'pixzap' ? ' on' : '') + '" data-act="pag" data-v="pixzap"><span class="ic">' + ic('pix', 22) + '</span><span style="flex:1">Pix' + (f === 'ambos' ? ' pelo WhatsApp' : '') + '<small>A chave Pix vai junto na mensagem do pedido</small></span></button>';
      h = h.replace('<div class="bx"><h3>Pagamento</h3>', '<div class="bx"><h3>Pagamento</h3>' + zb);
    }
    if (f === 'whats' || c.pag === 'pixzap') {
      h = h.replace(/<button class="go" data-act="place"([^>]*)>Fazer pedido · /, '<button class="go gowa" data-act="place"$1>' + waIcon(28) + '<span>Enviar no WhatsApp · ').replace(/(<button class="go gowa"[\s\S]*?)<\/button>/, '$1</span></button>');
      h = h.replace('</button><p style="text-align:center;font-size:12px;color:var(--mt);margin:0">', '</button><p style="text-align:center;font-size:12.5px;color:var(--mt);margin:0">O WhatsApp da loja abre com o pedido pronto. É só tocar em enviar. ');
    }
    return h;
  };
  var _ckT = ckTotals;
  ckTotals = function (s) {
    var c = UI.ck || {};
    if (c.modo !== 'local' || xModo(s) === 'bairro') return _ckT(s);
    var b0 = c.bairro; c.bairro = undefined; var T = _ckT(s); c.bairro = b0;
    var x = xTaxa(s, c), fr = x.ok ? x.taxa : 0, gr = xL(s).gratisAcima;
    if (gr && T.sub >= gr) fr = 0;
    if (T.cp && T.cp.tipo === 'frete') fr = 0;
    T.tot = T.tot - T.fr + fr; T.fr = fr; return T;
  };
  var _po = placeOrder;
  placeOrder = function () {
    var s = store(), c = UI.ck;
    if (c.modo === 'local') {
      c.end = xEnd(c);
      var f = xFalta(s, c); if (f.length) { c.err = 'Falta preencher: ' + f.join(', ') + '.'; return; }
      if (!c.end) c.end = c.lat != null ? 'Localização marcada no mapa' : '';
      if (xModo(s) !== 'bairro') {
        var x = xTaxa(s, c); if (!x.ok) { c.err = x.msg || 'Não deu para calcular a taxa de entrega.'; return; }
        var L = xL(s), keep = L.bairros; L.bairros = [{ n: c.bairroTxt || '', taxa: x.taxa, tempo: L.tempo || '' }]; var b0 = c.bairro; c.bairro = 0;
        try { _po(); } finally { L.bairros = keep; c.bairro = b0; }
        return;
      }
    }
    _po();
  };
  /* digitação do endereço */
  var _si = setIn;
  setIn = function (k, v, ch) {
    var a = k.split('.');
    if (a[0] === 'ck' && ['cep', 'rua', 'num', 'comp', 'bairroTxt', 'ref'].indexOf(a[1]) >= 0) {
      UI.ck[a[1]] = v; UI.ck.end = xEnd(UI.ck);
      if (a[1] === 'cep' && String(v).replace(/\D/g, '').length === 8 && UI.ck.cepOk !== String(v).replace(/\D/g, '')) xViaCep(String(v).replace(/\D/g, ''));
      if (ch) render(); return;
    }
    if (a[0] === 'xe') return xSet(a, v, ch);
    return _si(k, v, ch);
  };
  ACT.gps = function () {
    var c = UI.ck; if (!navigator.geolocation) { c.gpsErr = 'Seu celular não deixou pegar a localização. Preencha o endereço.'; return; }
    c.gpsBusy = true; c.gpsErr = '';
    navigator.geolocation.getCurrentPosition(function (p) {
      c.gpsBusy = false; c.lat = Math.round(p.coords.latitude * 1e6) / 1e6; c.lng = Math.round(p.coords.longitude * 1e6) / 1e6; c.acc = p.coords.accuracy; c.kmRua = null; render();
      xReverse(c.lat, c.lng); xRota(c);
    }, function () { c.gpsBusy = false; c.gpsErr = 'Não conseguimos sua localização. Libere a localização no navegador ou preencha o endereço.'; render(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  };
  function xRota(c) {
    var s = store(); if (xModo(s) !== 'distancia' || !s.slug || window.MV_MODE !== 'loja') return;
    fetch('/api/app/rota?slug=' + encodeURIComponent(s.slug) + '&lat=' + c.lat + '&lng=' + c.lng, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.km > 0) { c.kmRua = j.km; render(); } }).catch(function () {});
  }
  function xReverse(lat, lng) {
    fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=pt-BR&lat=' + lat + '&lon=' + lng).then(function (r) { return r.json(); }).then(function (j) {
      var A = j && j.address || {}, c = UI.ck, s = store();
      if (!c.rua && A.road) c.rua = A.road;
      if (!c.num && A.house_number) c.num = A.house_number;
      if (!c.cep && A.postcode) c.cep = A.postcode;
      var bn = A.suburb || A.neighbourhood || A.quarter || A.city_district || '';
      if (bn) { if (xModo(s) === 'bairro') { var i = xMatchBairro(s, bn); if (i >= 0 && (c.bairro === '' || c.bairro == null)) c.bairro = i; } else if (!c.bairroTxt) c.bairroTxt = bn; }
      c.end = xEnd(c); render();
    }).catch(function () {});
  }
  function xViaCep(cep) {
    fetch('https://viacep.com.br/ws/' + cep + '/json/').then(function (r) { return r.json(); }).then(function (j) {
      if (!j || j.erro) return; var c = UI.ck, s = store(); c.cepOk = cep;
      if (j.logradouro && !c.rua) c.rua = j.logradouro;
      if (j.bairro) { if (xModo(s) === 'bairro') { var i = xMatchBairro(s, j.bairro); if (i >= 0) c.bairro = i; } else if (!c.bairroTxt) c.bairroTxt = j.bairro; }
      c.end = xEnd(c); render();
    }).catch(function () {});
  }
  ['ck.cep', 'ck.rua', 'ck.num', 'ck.comp', 'ck.bairroTxt'].forEach(function (k) { if (typeof LIVE !== 'undefined') LIVE[k] = 1; });
})();

/* ---------- mensagem do pedido para o WhatsApp da loja ---------- */
function xZapMsg(s, o) {
  var e = o.entrega || {}, P = o.pag || {}, R = s.receb || {}, L = [], SEP = '━━━━━━━━━━━━━━';
  function tf(t) { var d = String(t || '').replace(/\D/g, ''); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); return d.length === 11 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7) : d.length === 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6) : String(t || ''); }
  var tipo = e.mesa ? '🍽️ Mesa ' + e.mesa : e.tipo === 'local' ? '🛵 Entrega' : e.tipo === 'brasil' ? '📦 Envio pelos Correios' : '🏪 Retirada na loja';
  L.push('🧾 *NOVO PEDIDO #' + o.num + '*');
  L.push(s.nome + ' · ' + tipo);
  L.push(SEP);
  L.push('👤 *Cliente*');
  L.push(o.cliente.n);
  if (o.cliente.tel) L.push('📱 ' + tf(o.cliente.tel));
  if (e.tipo === 'local' && !e.mesa) {
    L.push(''); L.push('📍 *Endereço de entrega*');
    var end = String(e.end || '').split(' · ').filter(Boolean);
    var linha1 = end[0] || '', resto = end.slice(1).filter(function (x) { return !/^CEP /.test(x) && x !== e.bairro; }), cep = end.filter(function (x) { return /^CEP /.test(x); })[0];
    if (linha1) L.push(linha1);
    if (resto.length) L.push(resto.join(' · '));
    if (e.bairro || cep) L.push([e.bairro, cep].filter(Boolean).join(' · '));
    if (e.ref) L.push('🔎 Referência: ' + e.ref);
    if (e.mapa) L.push('🗺️ Ver no mapa: ' + e.mapa);
  } else if (e.tipo === 'brasil') {
    L.push(''); L.push('📦 *Enviar para*'); L.push(e.end || ''); if (e.cep) L.push('CEP ' + e.cep); if (e.transp) L.push('Frete: ' + e.transp);
  }
  if (o.agendado) { L.push(''); L.push('⏰ *Agendado para:* ' + o.agendado); }
  if (o.enc) { L.push(''); L.push('📅 *Encomenda para:* ' + o.enc.data.split('-').reverse().join('/') + (o.enc.hora ? ' às ' + o.enc.hora : '')); }
  L.push(SEP);
  L.push('🛒 *Itens*');
  (o.itens || []).forEach(function (i) {
    L.push('');
    L.push('*' + i.qtd + 'x ' + i.n + '*  —  ' + brl((i.preco + (i.extra || 0)) * i.qtd));
    (i.ops || []).forEach(function (x) { L.push('   ➕ ' + x); });
    if (i.obs) L.push('   📝 ' + i.obs);
  });
  L.push(SEP);
  L.push('Subtotal: ' + brl(o.subtotal || 0));
  if (e.tipo !== 'retirada' && !e.mesa) L.push('Entrega: ' + (o.frete ? brl(o.frete) : 'grátis'));
  if (o.desconto) L.push('Desconto' + (o.cupom ? ' (' + o.cupom + ')' : '') + ': -' + brl(o.desconto));
  L.push('💰 *TOTAL: ' + brl(o.total) + '*');
  L.push('');
  var forma = { pixzap: 'Pix pendente', pixmanual: 'Pix aguardando confirmação', dinheiro: 'Dinheiro na entrega', cartaoentrega: 'Cartão na entrega', pix: 'Pix', cartao: 'Cartão' }[P.metodo] || P.metodo;
  if ((P.metodo === 'pix' || P.metodo === 'cartao' || P.metodo === 'pixmanual' || P.metodo === 'pixzap') && P.status === 'pago') forma += ' (confirmado)';
  L.push('💳 *Pagamento:* ' + forma);
  if (P.troco) L.push('💵 Troco para ' + brl(P.troco) + ' (devolver ' + brl(Math.max(0, P.troco - o.total)) + ')');
  if (P.metodo === 'pixzap' && R.chave && R.chave.v) {
    var cv = R.chave.tipo === 'Celular' ? String(R.chave.v).replace(/\D/g, '') : R.chave.v;
    L.push('🔑 Chave Pix (' + (R.chave.tipo || 'chave') + '): ' + cv);
    if (R.chave.nome) L.push('Nome: ' + R.chave.nome);
    L.push('_Depois de pagar, envie o comprovante aqui._');
  }
  if (o.token) { L.push(SEP); L.push('📲 Acompanhe o pedido:'); L.push(location.origin + '/pedido/' + o.token); }
  return L.join('\n');
}
function xZapUrl(s, o) { var n = waNum(s.whatsapp); if (!n || !telOk(s.whatsapp)) return ''; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(xZapMsg(s, o)); }
/* A conversa continua acessível caso o cliente feche o aviso ou o navegador não abra o WhatsApp. */
var _zapPedido = renderPedido;
renderPedido = function () {
  var h = _zapPedido(), o = ST.orders.find(function (x) { return x.id === UI.orderId; });
  if (!o || !o.zap || !o.token || o.cancelado || o.entrega?.tipo === 'local') return h;
  var u = xZapUrl(store(o.storeId), o);
  if (!u) return h;
  var link = '<a class="btn" href="' + esc(u) + '" target="_blank" rel="noopener" style="background:#25D366;border-color:#25D366;color:#08361C;font-weight:800">' + waIcon(19) + ' Abrir WhatsApp com o pedido pronto</a><small style="color:var(--mt);text-align:center">Confira a conversa e toque em enviar no WhatsApp.</small>';
  return h.replace('<a class="btn" href="#" data-act="wa"', link + '<a class="btn" href="#" data-act="wa"');
};
(function () {
  var _r = render;
  render = function () {
    _r.apply(this, arguments);
    try {
      if (window.MV_MODE !== 'loja') return;
      var o = UI.orderId && ST.orders.find(function (x) { return x.id === UI.orderId; });
      var old = document.getElementById('xzap'), k = o && o.token ? 'mv-zap-' + o.token : '';
      var quer = !!(o && o.zap && o.token && o.entrega?.tipo !== 'local' && !localStorage.getItem(k));
      if (old && (!quer || old.getAttribute('data-k') !== k)) { old.remove(); old = null; }
      if (!quer || old) return; /* já está na tela: não redesenha (não pisca) */
      var s = store(o.storeId), u = xZapUrl(s, o);
      if (!u) { if (!document.getElementById('xzap')) { var e = document.createElement('div'); e.id = 'xzap'; e.className = 'xzap'; e.setAttribute('data-k', k); e.innerHTML = '<div class="xzapb" role="dialog"><h2>Pedido salvo</h2><p>A loja recebeu o pedido <b>#' + esc(String(o.num)) + '</b> no painel. O WhatsApp da loja está cadastrado errado, então não deu para abrir a conversa.</p><button class="xzx" data-zapk="' + esc(k) + '">Entendi</button></div>'; document.body.appendChild(e); e.addEventListener('click', function (ev) { if (!ev.target.closest('[data-zapk]')) return; try { localStorage.setItem(k, '1'); } catch (x) {} e.remove(); }); } return; }
      var d = document.createElement('div'); d.setAttribute('data-k', k); d.id = 'xzap'; d.className = 'xzap';
      d.innerHTML = '<div class="xzapb" role="dialog" aria-label="Enviar pedido no WhatsApp"><span class="xzi">' + waIcon(34) + '</span><h2>Falta 1 passo</h2><p>Envie o pedido <b>#' + esc(String(o.num)) + '</b> para a ' + esc(s.nome) + ' no WhatsApp. A mensagem já vai pronta.</p><a class="xzgo" href="' + esc(u) + '" target="_blank" rel="noopener" data-zapk="' + esc(k) + '">' + waIcon(28) + '<span>Enviar no WhatsApp</span></a><button class="xzx" data-zapk="' + esc(k) + '">Já enviei</button></div>';
      document.body.appendChild(d);
      d.addEventListener('click', function (ev) { var t = ev.target.closest('[data-zapk]'); if (!t) return; try { localStorage.setItem(t.getAttribute('data-zapk'), '1'); } catch (e) {} setTimeout(function () { d.remove(); }, t.tagName === 'A' ? 600 : 0); });
    } catch (e) {}
  };
})();
if (typeof pagNome === 'function') { var _pn = pagNome; pagNome = function (m) { return m === 'pixzap' ? 'Pix pelo WhatsApp' : _pn(m); }; }

/* ---------- painel: mapa no pedido ---------- */
(function () {
  var _dh = drawerHTML;
  drawerHTML = function () {
    var h = _dh(), o = ST.orders.find(function (x) { return x.id === UI.drawer; }); if (!o || !h) return h;
    var e = o.entrega || {}, extra = '';
    if (e.mapa) extra += '<a class="btn sm" href="' + esc(e.mapa) + '" target="_blank" rel="noopener" style="margin-top:8px">' + ic('pin', 16) + ' Abrir localização no mapa</a>';
    if (e.km != null) extra += '<span class="pill blue" style="margin:8px 0 0 6px">' + xKmTxt(e.km) + '</span>';
    if (o.enc) extra += '<div class="pill warn" style="margin-top:8px">Encomenda para ' + esc(o.enc.data.split('-').reverse().join('/')) + (o.enc.hora ? ' · ' + esc(o.enc.hora) : '') + '</div>';
    if (o.presente) extra += '<div class="pill blue" style="margin-top:8px">Presente para ' + esc(o.presente) + '</div>';
    if (!extra) return h;
    return h.replace('<div class="card" style="margin-top:12px"><strong>Histórico</strong>', '<div class="card" style="margin-top:12px;display:flex;flex-wrap:wrap;align-items:center">' + extra + '</div><div class="card" style="margin-top:12px"><strong>Histórico</strong>');
  };
})();

/* ---------- painel: configurações de entrega e fechamento ---------- */
function xSet(a, v, ch) {
  var s = store(), L = s.entrega.local;
  if (a[1] === 'fixa') L.fixa = cents(v);
  else if (a[1] === 'tempo') L.tempo = v;
  else if (a[1] === 'dist') { L.dist = L.dist || {}; L.dist[a[2]] = a[2] === 'base' || a[2] === 'km' ? cents(v) : (parseFloat(String(v).replace(',', '.')) || 0); }
  save(); if (ch) render();
}
function xCfgHTML(s) {
  var L = xL(s), m = xModo(s), D = L.dist || {}, f = xFechar(s), R = s.receb || {}, chave = R.chave && String(R.chave.v || '').trim();
  var seg = function (cur, act, list) { return '<div class="xseg">' + list.map(function (x) { return '<button class="' + (cur === x[0] ? 'on' : '') + '" data-act="' + act + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
  var opt = function (on, v, icn, t, d) { return '<button class="xopt' + (on ? ' on' : '') + '" data-act="xfechar" data-v="' + v + '"><span class="xoi">' + icn + '</span><span><b>' + t + '</b><small>' + d + '</small></span>' + (on ? ic('check', 20, 3) : '') + '</button>'; };
  var fechar = '<section class="card xcard"><h3>Como o cliente fecha o pedido</h3><p class="mut">Em todas as opções o pedido também fica salvo aqui no painel, no caixa e nos relatórios.</p>' +
    opt(f === 'app', 'app', ic('pix', 22), 'Pagamento no app', 'O cliente paga no Pix ou cartão dentro da loja e manda o comprovante.') +
    opt(f === 'whats', 'whats', waIcon(22), 'Pedido no WhatsApp', 'No fim, o WhatsApp da loja abre com o pedido pronto: itens, endereço, mapa, troco e a sua chave Pix.') +
    opt(f === 'ambos', 'ambos', ic('check', 22), 'O cliente escolhe', 'Aparecem as duas opções na hora de pagar.') +
    ((f !== 'app') && !String(s.whatsapp || '').replace(/\D/g, '') ? '<div class="warnb">Cadastre o WhatsApp da loja em Ajustes para receber os pedidos.</div>' : '') +
    ((f !== 'app') && !chave ? '<div class="warnb">Cadastre sua chave Pix em Ajustes › Receber para ela ir na mensagem.</div>' : '') + '</section>';
  var taxa = '<div class="xblk"><h4>Como cobrar a entrega</h4>' + seg(m, 'xtaxa', [['bairro', 'Por bairro'], ['fixa', 'Taxa fixa'], ['distancia', 'Por distância']]);
  if (m === 'bairro') taxa += '<p class="mut" style="margin:10px 0 0;font-size:13.5px">Cada bairro com o seu valor e tempo, na lista abaixo.</p>';
  if (m === 'fixa') taxa += '<div class="xgrid"><label class="lbl">Valor da entrega<input class="inp" data-in="xe.fixa" value="' + ((L.fixa != null ? L.fixa : ((L.bairros || [])[0] || {}).taxa || 0) / 100).toFixed(2).replace('.', ',') + '" inputmode="decimal"></label><label class="lbl">Tempo médio<input class="inp" data-in="xe.tempo" value="' + esc(L.tempo || '30–50 min') + '"></label></div>';
  if (m === 'distancia') {
    var ex = Math.round((D.base || 0) + Math.max(0, 3 - (D.ate || 0)) * (D.km || 0));
    taxa += '<div class="xloja">' + (s.geo ? ic('check', 18, 3) + '<span><b>Endereço da loja marcado</b><small><a href="https://www.google.com/maps?q=' + s.geo.lat + ',' + s.geo.lng + '" target="_blank" rel="noopener">Ver no mapa</a></small></span><button class="btn sm" data-act="xlojageo">Marcar de novo</button>' : ic('pin', 18) + '<span><b>Marque o endereço da loja</b><small>Faça isso estando na loja. É de onde contamos a distância.</small></span><button class="btn sm p" data-act="xlojageo">Usar minha localização</button>') + '</div>' + (UI.xgeoErr ? '<div class="warnb">' + esc(UI.xgeoErr) + '</div>' : '') +
      '<div class="xgrid"><label class="lbl">Taxa mínima<input class="inp" data-in="xe.dist.base" value="' + ((D.base || 0) / 100).toFixed(2).replace('.', ',') + '" inputmode="decimal"></label><label class="lbl">Já inclui até (km)<input class="inp" data-in="xe.dist.ate" value="' + (D.ate || 0) + '" inputmode="decimal"></label><label class="lbl">Cada km a mais<input class="inp" data-in="xe.dist.km" value="' + ((D.km || 0) / 100).toFixed(2).replace('.', ',') + '" inputmode="decimal"></label><label class="lbl">Entrega até (km)<input class="inp" data-in="xe.dist.raio" value="' + (D.raio || '') + '" inputmode="decimal" placeholder="Sem limite"></label><label class="lbl">Tempo médio<input class="inp" data-in="xe.tempo" value="' + esc(L.tempo || '30–50 min') + '"></label></div>' +
      '<p class="mut" style="margin:8px 0 0;font-size:13.5px">Exemplo: cliente a 3 km paga <b>' + brl(ex) + '</b>. A distância é calculada pelo caminho das ruas, da loja até o cliente. Por isso o cliente precisa tocar em “Usar minha localização”.</p>';
  }
  taxa += '</div>';
  var campos = '<div class="xblk"><h4>Endereço que o cliente preenche</h4><p class="mut" style="margin:0 0 10px;font-size:13.5px">Escolha o que aparece no pedido e o que é obrigatório.</p><div class="xcps">' + XCAMPOS.map(function (x) { var cur = xCampo(s, x[0]), lock = x[0] === 'bairro' && m === 'bairro'; return '<div class="xcp"><b>' + x[1] + '</b>' + (lock ? '<span class="mut" style="font-size:13px">Obrigatório (taxa por bairro)</span>' : '<div class="xseg sm">' + [['off', 'Não pedir'], ['on', 'Opcional'], ['req', 'Obrigatório']].map(function (o) { return '<button class="' + (cur === o[0] ? 'on' : '') + '" data-act="xcampo" data-k="' + x[0] + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>') + '</div>'; }).join('') + '</div>' +
    '<div class="row" style="justify-content:space-between;flex-wrap:nowrap;margin-top:12px;gap:12px"><span><b>Botão “Usar minha localização”</b><br><span class="mut" style="font-size:13.5px">O pedido chega com o link do mapa do cliente.</span></span><button class="sw' + (xGpsOn(s) ? ' on' : '') + '" data-act="xgpsw" aria-label="Usar minha localização"></button></div></div>';
  return { fechar: fechar, taxa: taxa, campos: campos };
}
(function () {
  var _pe = pEntregas;
  pEntregas = function (s) {
    var X = xCfgHTML(s), box = document.createElement('div'); box.innerHTML = _pe(s);
    var p = box.querySelector('p.mut'); if (p) p.insertAdjacentHTML('afterend', X.fechar); else box.insertAdjacentHTML('afterbegin', X.fechar);
    var sec = box.querySelector('section.ecard'), eb = sec && sec.querySelector('.ebody');
    if (eb && s.entrega.local.on) {
      if (xModo(s) !== 'bairro') { var bs = eb.querySelector('.bais'); if (bs) { var hd = bs.previousElementSibling; if (hd && /Bairros e regi/.test(hd.textContent)) hd.remove(); bs.remove(); } }
      eb.insertAdjacentHTML('afterbegin', X.taxa); eb.insertAdjacentHTML('beforeend', X.campos);
    }
    return box.innerHTML;
  };
  Object.assign(ACT, {
    xfechar: function (d) { var s = store(); s.fechar = d.v; save(); },
    xtaxa: function (d) { var s = store(); s.entrega.local.taxaModo = d.v; if (d.v === 'fixa' && s.entrega.local.fixa == null) s.entrega.local.fixa = ((s.entrega.local.bairros || [])[0] || {}).taxa || 500; if (d.v === 'distancia' && !s.entrega.local.dist) s.entrega.local.dist = { base: 500, ate: 2, km: 150, raio: 10 }; save(); },
    xcampo: function (d) { var s = store(), L = s.entrega.local; L.campos = Object.assign({}, L.campos || {}); L.campos[d.k] = d.v; save(); },
    xgpsw: function () { var s = store(); s.entrega.local.gps = !xGpsOn(s); save(); },
    xlojageo: function () {
      UI.xgeoErr = ''; if (!navigator.geolocation) { UI.xgeoErr = 'Este aparelho não informa a localização.'; return; }
      toast('Buscando a localização da loja…');
      navigator.geolocation.getCurrentPosition(function (p) { var s = store(); s.geo = { lat: Math.round(p.coords.latitude * 1e6) / 1e6, lng: Math.round(p.coords.longitude * 1e6) / 1e6 }; save(); toast('Endereço da loja marcado'); render(); }, function () { UI.xgeoErr = 'Não deu para pegar a localização. Libere a localização no navegador e tente de novo.'; render(); }, { enableHighAccuracy: true, timeout: 15000 });
    }
  });
})();
