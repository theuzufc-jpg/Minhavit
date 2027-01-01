/* MINHAVIT v3 — recursos opcionais da loja: cupons, fidelidade, avaliações, pedido na mesa (QR),
   comanda impressa, aviso sonoro e relatórios. Cada recurso liga e desliga em "Recursos". */

Object.assign(IC, {
  print: 'M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z',
  ticket: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4zM9 9h.01M15 15h.01M15 9l-6 6',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
  qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2',
  msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5',
  stamp: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 12l3 3 5-6'
});

/* ---------- configuração dos recursos (cada loja liga o que quiser) ---------- */
var DEMO_IDS = ['vo', 'bb', 'fp', 'am', 'lu', 'de', 'na', 'wo', 'li', 'ge'];
function recOf(s) {
  if (!s.rec) {
    var food = s.tipo === 'comida', demo = DEMO_IDS.indexOf(s.id) >= 0;
    s.rec = {
      cupons: { on: true, list: food ? [{ cod: 'PRIMEIRA10', tipo: 'pct', v: 10, min: 0, pub: true, on: true, usos: demo ? 12 : 0 }, { cod: 'FRETEGRATIS', tipo: 'frete', v: 0, min: 4000, pub: true, on: true, usos: demo ? 31 : 0 }, { cod: 'VOLTA15', tipo: 'pct', v: 15, min: 0, pub: false, on: true, usos: demo ? 4 : 0 }]
        : [{ cod: 'BEMVINDA10', tipo: 'pct', v: 10, min: 0, pub: true, on: true, usos: demo ? 9 : 0 }, { cod: 'FRETE0', tipo: 'frete', v: 0, min: 15000, pub: true, on: true, usos: demo ? 14 : 0 }, { cod: 'VOLTA20', tipo: 'valor', v: 2000, min: 10000, pub: false, on: true, usos: demo ? 2 : 0 }] },
      fid: { on: food, meta: 10, premio: s.id === 'vo' ? '1 marmita grátis' : food ? 'R$ 20 de desconto' : 'R$ 30 de desconto', min: 0, resg: {} },
      aval: { on: true, list: demo ? seedAval(s) : [] },
      mesa: { on: ['na', 'fp', 'bb'].indexOf(s.id) >= 0, qtd: 8 },
      comanda: { on: food, auto: true, imp: 'Bluetooth 58 mm', copias: 1, con: demo },
      som: { on: true, tipo: 'campainha' }
    };
  }
  return s.rec;
}
function fidImage(fid, key) {
  var src = fid && fid[key];
  if (typeof src !== 'string' || !src || src.length > 500 || !window.MV_ASSET_ORIGIN) return '';
  try {
    var url = new URL(src);
    if (url.protocol !== 'https:' || url.origin !== new URL(window.MV_ASSET_ORIGIN).origin || url.username || url.password || url.search || url.hash || !/^\/storage\/v1\/object\/public\/public\/lojas\/[a-z0-9-]+\/\d+-[a-f0-9]+\.(jpg|png|webp)$/i.test(url.pathname)) return '';
    return '<img class="fid-custom-img" src="' + esc(url.href) + '" alt="" width="28" height="28">';
  } catch (e) { return ''; }
}
function fidCell(fid, i, n) {
  var end = i === fid.meta - 1, earned = i < n;
  return '<i class="' + (earned ? 'on' : '') + '" aria-label="' + (end ? (earned ? 'Prêmio conquistado' : 'Prêmio') : earned ? 'Selo conquistado' : 'Selo pendente') + '">' + (end ? (fidImage(fid, 'rewardImage') || '🎁') : earned ? (fidImage(fid, 'sealImage') || '✓') : '') + '</i>';
}
function fidImageControls(fid, key, label, fallback, description) {
  var preview = fidImage(fid, key);
  return '<div class="fid-image-editor"><div class="fid-image-preview" aria-hidden="true">' + (preview || fallback) + '</div><div><b>' + label + '</b><small>' + description + '</small><div class="fid-image-actions"><label class="btn sm fid-image-upload">' + (preview ? 'Trocar imagem' : 'Enviar imagem') + '<input type="file" accept="image/jpeg,image/png,image/webp" data-fid-image="' + key + '" aria-label="' + label + ': enviar imagem"></label>' + (preview ? '<button type="button" class="btn sm" data-act="fidimgremove" data-v="' + key + '">Usar padrão</button>' : '') + '</div></div></div>';
}
function fidPersistImage(s, key, src) {
  if (!s || store() !== s) return;
  var fid = recOf(s).fid;
  if (src) fid[key] = src; else delete fid[key];
  save();
  render();
  if (window.mvSync) window.mvSync().then(function (ok) { if (ok) toast(src ? 'Imagem salva na loja' : 'Imagem padrão restaurada'); });
}
function seedAval(s) {
  var food = s.tipo === 'comida', now = Date.now(), d = 864e5;
  var tx = food ? ['Chegou quentinho e muito bem embalado. Já virei cliente!', 'Tempero de casa mesmo, porção caprichada. Recomendo demais.', 'Entrega rápida, o motoboy foi super educado.', 'Pedi pela primeira vez com o cupom e amei. Vou pedir de novo no sábado.', 'Muito bom, só achei que podia vir um pouco mais de molho.']
    : ['Produto lindo, igualzinho às fotos. Chegou antes do prazo!', 'Qualidade excelente e a embalagem veio cheirosa.', 'Atendimento pelo WhatsApp nota 10, me ajudaram no tamanho.', 'Já é minha terceira compra, nunca decepciona.', 'Gostei muito, o tamanho veio um pouco grande mas troquei fácil.'];
  var nm = ['Juliana M.', 'Carlos R.', 'Fernanda S.', 'Rodrigo A.', 'Patrícia L.'], nt = [5, 5, 5, 5, 4], ps = s.prods.filter(function (p) { return p.img && p.img.indexOf('img/') === 0; });
  return tx.map(function (t, i) { return { n: nm[i], nota: nt[i], txt: t, img: i % 2 === 0 && ps[i] ? ps[i].img : '', t: now - (i * 3 + 1) * d, vis: true, resp: i === 0 ? 'Obrigado, ' + nm[i].split(' ')[0] + '! Volte sempre 💛' : '' }; });
}

/* ---------- histórico simulado (para relatórios e fidelidade da demonstração) ---------- */
var NOMES = ['Ana Paula', 'Bruno Costa', 'Carla Mendes', 'Diego Souza', 'Elaine Rocha', 'Fábio Lima', 'Gabriela Nunes', 'Hugo Alves', 'Isabela Freitas', 'João Victor', 'Kelly Santos', 'Leandro Reis', 'Marta Oliveira', 'Nádia Prado', 'Otávio Brito', 'Paula Matos', 'Rafael Dias', 'Sandra Lopes', 'Tiago Moura', 'Vanessa Cruz', 'Wesley Pinto', 'Yasmin Teles', 'Zé Carlos', 'Luana Barros', 'Renato Gomes'];
function rng(seed) { var x = 7; for (var i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) | 0; return function () { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; }
var HC = {};
function histOf(s) {
  var ps = s.prods.filter(function (p) { return p.ativo !== false; }), key = s.id + ':' + ps.length, out = HC[key];
  if (!out) {
    out = [];
    if (DEMO_IDS.indexOf(s.id) >= 0 && ps.length) {
      var r = rng(s.id), food = s.tipo === 'comida', n = food ? 160 : 70, now = Date.now();
      for (var k = 0; k < n; k++) {
        var ci = Math.floor(r() * NOMES.length), day = ci < 6 ? 16 + Math.floor(r() * 14) : Math.floor(r() * 30);
        var h = food ? (r() < .55 ? 11 + Math.floor(r() * 4) : 18 + Math.floor(r() * 5)) : 8 + Math.floor(Math.pow(r(), .9) * 15);
        var dt = new Date(now - day * 864e5); dt.setHours(h, Math.floor(r() * 60), 0, 0); if (dt.getTime() > now) dt = new Date(dt.getTime() - 864e5);
        var it = [], m = r() < .3 ? 2 : 1;
        for (var j = 0; j < m; j++) { var p = ps[Math.floor(Math.pow(r(), 1.8) * ps.length)], q = r() < .25 ? 2 : 1; it.push({ pid: p.id, n: p.n, qtd: q, v: (p.promo || p.preco) * q }); }
        out.push({ t: dt.getTime(), cli: { n: NOMES[ci], tel: '(75) 9' + (8100 + ci * 37) + '-' + (2000 + ci * 113) }, itens: it, total: it.reduce(function (a, x) { return a + x.v; }, 0) });
      }
    }
    HC[key] = out;
  }
  return out.concat(ordersOf(s.id).filter(function (o) { return !o.cancelado && o.etapa >= 1; }).map(function (o) { return { t: o.criado, cli: { n: o.cliente.n, tel: o.cliente.tel }, itens: o.itens.map(function (i) { return { pid: i.pid, n: i.n, qtd: i.qtd, v: (i.preco + (i.extra || 0)) * i.qtd }; }), total: o.total, real: 1 }; }));
}
function histAll(s) { return histOf(s); }
function fidCount(s, tel) { if (!tel) return 0; var R = recOf(s).fid, n = histAll(s).filter(function (x) { return x.cli.tel === tel && x.total >= (R.min || 0); }).length; return Math.max(0, n - ((R.resg || {})[tel] || 0) * R.meta); }

/* ---------- cupons ---------- */
function cupDesc(c) { return c.tipo === 'pct' ? c.v + '% de desconto' : c.tipo === 'valor' ? brl(c.v) + ' de desconto' : 'Frete grátis'; }
function cupFind(s, cod) { var R = recOf(s).cupons; return R.on ? R.list.find(function (c) { return c.on && c.cod === String(cod || '').trim().toUpperCase(); }) : null; }
var _ckTotals = ckTotals;
ckTotals = function (s) {
  var T = _ckTotals(s), c = UI.ck, cp = c.cupom && cupFind(s, c.cupom), desc = 0;
  if (cp && T.sub >= cp.min) { if (cp.tipo === 'pct') desc = Math.round(T.sub * cp.v / 100); else if (cp.tipo === 'valor') desc = Math.min(cp.v, T.sub); else if (c.modo !== 'retirada') T.fr = 0; }
  T.desc = desc; T.cp = cp && T.sub >= cp.min ? cp : null; T.tot = T.sub + T.fr - desc; return T;
};
var _renderCheckout = renderCheckout;
renderCheckout = function (s) {
  if (UI.ckStep === 'pix' || UI.ckStep === 'cartao') return _renderCheckout(s);
  var R = recOf(s), c = UI.ck, s2 = s;
  if (UI.mesa && R.mesa.on && s.tipo === 'comida') { s2 = Object.assign({}, s, { entrega: { local: { on: false, bairros: [], minimo: 0 }, brasil: { on: false, transp: [] }, retirada: { on: true, endereco: 'Mesa ' + UI.mesa + ' · levamos até você', tempo: s.preparo || '20 min' } } }); c.modo = 'retirada'; }
  var h = _renderCheckout(s2), T = ckTotals(s);
  if (UI.mesa && R.mesa.on) h = h.replace('Como você quer receber?', 'Seu pedido vai para a mesa').replace('Dinheiro na entrega', 'Pagar no caixa (dinheiro)').replace('Leve troco se precisar', 'Ou chame o garçom').replace('Cartão na entrega', 'Cartão no caixa').replace('Maquininha com o entregador', 'O garçom leva a maquininha').replace('Retirar na loja', 'Comer aqui · Mesa ' + UI.mesa).replace(/Fica pronto em [^<]*balcão\./, 'Quando ficar pronto, a gente leva até a sua mesa.').replace('<span>Retirada</span>', '<span>Serviço na mesa</span>');
  if (R.cupons.on) {
    var box = '<div class="bx cupbx"><h3>' + ic('ticket', 20) + ' Cupom de desconto</h3>' + (T.cp ? '<div class="cupok"><b>' + esc(T.cp.cod) + '</b><span>' + esc(cupDesc(T.cp)) + ' aplicado</span><button class="btn sm" data-act="cupoff">Remover</button></div>' : '<div style="display:flex;gap:8px"><input class="inp" data-in="ck.cupomTxt" value="' + esc(c.cupomTxt || '') + '" placeholder="Digite o cupom" autocapitalize="characters" style="text-transform:uppercase"><button class="btn" data-act="cupom" style="flex:none;background:var(--p);border-color:var(--p);color:var(--on)">Aplicar</button></div>' + (c.cupErr ? '<div class="cuperr">' + esc(c.cupErr) + '</div>' : '') + (R.cupons.list.filter(function (x) { return x.on && x.pub; }).length ? '<div class="cupsug">' + R.cupons.list.filter(function (x) { return x.on && x.pub; }).map(function (x) { return '<button data-act="cupom" data-v="' + esc(x.cod) + '">' + esc(x.cod) + ' · ' + esc(cupDesc(x)) + (x.min ? ' acima de ' + brl(x.min) : '') + '</button>'; }).join('') + '</div>' : '')) + '</div>';
    h = h.replace('<div class="bx"><h3>Resumo</h3>', box + '<div class="bx"><h3>Resumo</h3>');
  }
  if (T.desc) h = h.replace('<div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800"><span>Total</span>', '<div style="display:flex;justify-content:space-between;color:#0F7B4D;font-weight:700"><span>Cupom ' + esc(T.cp.cod) + '</span><span>− ' + brl(T.desc) + '</span></div><div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800"><span>Total</span>');
  return h;
};
var _placeOrder = placeOrder;
placeOrder = function () {
  var s = store(), R = recOf(s), before = UI.orderId, T = ckTotals(s), tel = UI.ck.tel, mesa = UI.mesa && R.mesa.on && s.tipo === 'comida' ? UI.mesa : 0;
  _placeOrder();
  if (UI.orderId && UI.orderId !== before) {
    var o = ST.orders.find(function (x) { return x.id === UI.orderId; });
    if (T.desc && T.cp) { o.desconto = T.desc; o.cupom = T.cp.cod; o.total = Math.max(0, o.total - T.desc); }
    if (T.cp) { o.cupom = T.cp.cod; T.cp.usos = (T.cp.usos || 0) + 1; }
    if (mesa) { o.entrega = { tipo: 'retirada', mesa: mesa }; o.hist[0].s = 'Pedido recebido'; }
    UI.lastTel = tel; save();
  }
};

/* ---------- aviso sonoro, comanda e etapas da mesa ---------- */
function unlockBeep() {
  try {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return Promise.resolve(null);
    var c = beep.c || (beep.c = new A());
    return (c.state === 'running' ? Promise.resolve() : c.resume()).then(function () { return c; }, function () { return null; });
  } catch (e) { return Promise.resolve(null); }
}
function beep(tipo) {
  function play(c) {
    if (!c || c.state !== 'running') return;
    try {
      var seq = tipo === 'sino' ? [[880, 0, .45], [1320, .2, .6]] : tipo === 'alarme' ? [[740, 0, .14], [740, .22, .14], [740, .44, .14], [988, .66, .35]] : [[660, 0, .16], [880, .18, .3]];
      seq.forEach(function (q) { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + q[1]; o.type = 'sine'; o.frequency.value = q[0]; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0001,.35*(window.mvVolume??1)), t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + q[2]); o.start(t); o.stop(t + q[2] + .05); });
    } catch (e) {}
  }
  if (beep.c && beep.c.state === 'running') play(beep.c);
  else if (!navigator.userActivation || navigator.userActivation.isActive) unlockBeep().then(play);
}
var _newOrder = newOrderFrom;
newOrderFrom = function (s, cart, ck) { var o = _newOrder(s, cart, ck), R = recOf(s); if (R.som.on) beep(R.som.tipo); return o; };
var _advance = advance;
advance = function (o) { var b = o.etapa, s = store(o.storeId), R = recOf(s); _advance(o); if (b === 1 && o.etapa === 2 && R.comanda.on && R.comanda.auto) setTimeout(function () { toast('🖨️ Comanda #' + o.num + ' impressa' + (R.comanda.copias > 1 ? ' (' + R.comanda.copias + ' vias)' : '')); }, 400); };
var _etapas = etapas;
etapas = function (o, s) { var E = _etapas(o, s); if (o.entrega && o.entrega.mesa) { E = E.slice(); E[3] = 'Pronto · levando à mesa'; E[4] = 'Servido na mesa'; } return E; };
var _nextLabel = nextLabel;
nextLabel = function (o, s) { if (o.entrega && o.entrega.mesa) { if (o.etapa === 2) return 'Pronto · levar à mesa'; if (o.etapa === 3) return 'Marcar como servido'; } return _nextLabel(o, s); };
var _entNome = entNome;
entNome = function (e) { return e && e.mesa ? 'Mesa ' + e.mesa + ' · no salão' : _entNome(e); };
function comandaHTML() {
  var o = ST.orders.find(function (x) { return x.id === UI.comanda; }); if (!o) return ''; var s = store(o.storeId), R = recOf(s), e = o.entrega, d = new Date(o.criado);
  var L = function (a, b) { return '<div class="cl2"><span>' + a + '</span><span>' + (b || '') + '</span></div>'; };
  return '<div class="scrim" data-act="comclose"><div class="cmd" data-stop="1" role="dialog" aria-label="Comanda"><div class="paper"><div class="pc0">' + esc(s.nome.toUpperCase()) + '</div><div class="pc1">' + esc(s.whatsapp) + '</div><div class="pdash"></div><div class="pbig">' + (e.mesa ? 'MESA ' + e.mesa : e.tipo === 'local' ? 'ENTREGA' : e.tipo === 'brasil' ? 'ENVIO' : 'RETIRADA') + '</div><div class="pc1">Pedido #' + o.num + ' · ' + d.toLocaleDateString('pt-BR') + ' ' + hhmm(o.criado) + '</div>' + (o.agendado ? '<div class="pbig2">AGENDADO: ' + esc(o.agendado) + '</div>' : '') + '<div class="pdash"></div>' +
    o.itens.map(function (i) { return '<div class="pit"><b>' + i.qtd + 'x ' + esc(i.n) + '</b><span>' + brl((i.preco + (i.extra || 0)) * i.qtd) + '</span></div>' + (i.ops || []).map(function (x) { return '<div class="pop">+ ' + esc(x) + '</div>'; }).join('') + (i.obs ? '<div class="pobs">OBS: ' + esc(i.obs) + '</div>' : ''); }).join('') +
    '<div class="pdash"></div>' + L('Subtotal', brl(o.subtotal)) + (o.frete ? L('Entrega', brl(o.frete)) : '') + (o.desconto ? L('Cupom ' + esc(o.cupom), '-' + brl(o.desconto)) : '') + '<div class="cl2 tot"><span>TOTAL</span><span>' + brl(o.total) + '</span></div>' + L(esc(pagNome(o.pag.metodo)), o.pag.status === 'pago' ? 'PAGO' : 'COBRAR') + (o.pag.troco ? L('Troco para', brl(o.pag.troco)) : '') + '<div class="pdash"></div><div class="pc1" style="text-align:left">' + esc(o.cliente.n) + ' · ' + esc(o.cliente.tel) + (e.tipo === 'local' ? '<br>' + esc(e.end) + ' · ' + esc(e.bairro) + (e.ref ? '<br>Ref.: ' + esc(e.ref) : '') : '') + '</div>' + (e.tipo !== 'brasil' ? '<div class="pc1">Código de confirmação: <b>' + o.codigo + '</b></div>' : '') + '<div class="pdash"></div><div class="pc1">minhavit.com.br/' + esc(s.slug) + '</div></div>' +
    '<div class="cmdb"><span class="mut" style="font-size:13px">' + ic('print', 16) + ' ' + esc(R.comanda.imp) + (R.comanda.con ? ' · conectada' : ' · não conectada') + '</span><div class="row"><button class="btn" data-act="comclose">Fechar</button><button class="btn p" data-act="comprint" data-id="' + o.id + '">' + ic('print', 18) + ' Imprimir</button></div></div></div></div>';
}

/* ---------- loja: faixa da mesa, cupons divulgados, cartão fidelidade e avaliações ---------- */
function stars(n, sz) { var o = ''; for (var i = 1; i <= 5; i++) o += '<span class="st' + (i <= Math.round(n) ? ' on' : '') + '" style="font-size:' + (sz || 15) + 'px">★</span>'; return o; }
function avStats(s) { var l = recOf(s).aval.list.filter(function (a) { return a.vis; }); return { l: l, m: l.length ? l.reduce(function (a, x) { return a + x.nota; }, 0) / l.length : 0 }; }
var _closedNote = closedNote;
closedNote = function (s) {
  var R = recOf(s), h = '';
  if ((!window.MV_REAL || window.MV_IS_DEMO) && UI.mesa && R.mesa.on && s.tipo === 'comida') h += '<div class="wrap"><div class="mesab">' + ic('qr', 22) + '<span><b>Você está na Mesa ' + UI.mesa + '</b>Peça por aqui. Vai direto para a cozinha, sem esperar o garçom.</span><button data-act="mesaexit" aria-label="Sair do modo mesa">×</button></div></div>';
  var pub = R.cupons.on ? R.cupons.list.filter(function (c) { return c.on && c.pub; }) : [];
  if (pub.length) h += '<div class="wrap"><div class="cupstrip">' + pub.map(function (c) { return '<button class="cupt" data-act="cupcopy" data-v="' + esc(c.cod) + '"><span class="cuph">' + ic('ticket', 18) + '</span><span><b>' + esc(cupDesc(c)) + '</b><small>' + (c.min ? 'Acima de ' + brl(c.min) + ' · ' : '') + 'use ' + esc(c.cod) + '</small></span></button>'; }).join('') + '</div></div>';
  return h + _closedNote(s);
};
var _storeFoot = storeFoot;
storeFoot = function (s) {
  var R = recOf(s), h = '';
  if (R.fid.on) { var n = Math.min(R.fid.meta, fidCount(s, UI.lastTel)); h += '<div class="wrap"><div class="fidc"><div class="fidh"><span>' + ic('stamp', 22) + '</span><div><b>Cartão fidelidade</b><small>A cada ' + R.fid.meta + ' pedidos' + (R.fid.min ? ' acima de ' + brl(R.fid.min) : '') + ', ganhe <strong>' + esc(R.fid.premio) + '</strong></small></div></div><div class="fids">' + Array.from({ length: R.fid.meta }, function (_, i) { return fidCell(R.fid, i, n); }).join('') + '</div><small class="fidn">' + (UI.lastTel ? 'Você tem ' + n + ' de ' + R.fid.meta + ' selos.' : 'Os selos entram sozinhos a cada pedido, pelo seu WhatsApp.') + '</small></div></div>'; }
  if (R.aval.on) { var A = avStats(s); if (A.l.length) h += '<div class="wrap"><div class="avh"><h2 class="sec" style="margin:0">Avaliações</h2><span class="avm"><b>' + A.m.toFixed(1).replace('.', ',') + '</b>' + stars(A.m, 16) + '<small>' + A.l.length + ' avaliações</small></span></div><div class="avl">' + A.l.slice().sort(function (a, b) { return b.t - a.t; }).map(function (a) { return '<article class="avc">' + (a.img ? '<div class="avimg">' + galImg(a.img, 'Foto de ' + a.n) + '</div>' : '') + '<div class="avb"><div class="avt"><span class="ava">' + esc(a.n[0]) + '</span><b>' + esc(a.n) + '</b><small>' + ago(a.t) + '</small></div><div>' + stars(a.nota, 14) + '</div><p>' + esc(a.txt) + '</p>' + (a.resp ? '<div class="avr"><b>Resposta da loja</b>' + esc(a.resp) + '</div>' : '') + '</div></article>'; }).join('') + '</div></div>'; }
  return h + _storeFoot(s);
};
var _renderPedido = renderPedido;
renderPedido = function () {
  var h = _renderPedido(), o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (!o) return h;
  var s = store(o.storeId), R = recOf(s), ex = '';
  if (o.desconto) h = h.replace('<div style="display:flex;justify-content:space-between;font-weight:800;font-size:18px"><span>Total', '<div style="display:flex;justify-content:space-between;color:#0F7B4D;font-weight:700"><span>Cupom ' + esc(o.cupom) + '</span><span>− ' + brl(o.desconto) + '</span></div><div style="display:flex;justify-content:space-between;font-weight:800;font-size:18px"><span>Total');
  if (o.entrega.mesa) h = h.split('Dinheiro na entrega').join('Dinheiro no caixa').split('Cartão na entrega').join('Cartão no caixa');
  if (o.entrega.mesa) h = h.replace(/<div class="bx" style="text-align:center"><div style="font-size:13px;letter-spacing:.1em;color:var\(--mt\)">CÓDIGO DE RETIRADA[\s\S]*?<\/div><\/div>/, '');
  if (o.entrega.mesa) ex += '<div class="bx" style="text-align:center"><div style="font-size:13px;letter-spacing:.1em;color:var(--mt)">SEU PEDIDO VAI PARA A</div><div style="font-size:42px;font-weight:800">MESA ' + o.entrega.mesa + '</div><div style="color:var(--mt)">Pode relaxar. A gente leva quando ficar pronto.</div></div>';
  if (R.fid.on && o.etapa >= 1 && !o.cancelado) { var n = fidCount(s, o.cliente.tel), m = R.fid.meta; ex += '<div class="bx fidc" style="margin:0"><div class="fidh"><span>' + ic('stamp', 22) + '</span><div><b>' + (n >= m ? 'Você ganhou ' + esc(R.fid.premio) + '! 🎉' : '+1 selo no seu cartão fidelidade') + '</b><small>' + (n >= m ? 'Mostre esta tela no próximo pedido.' : 'Faltam ' + (m - n) + ' para ganhar ' + esc(R.fid.premio) + '.') + '</small></div></div><div class="fids">' + Array.from({ length: m }, function (_, i) { return fidCell(R.fid, i, n); }).join('') + '</div></div>'; }
  if (R.aval.on && o.etapa === 4 && !o.cancelado) {
    if (o.avaliado) ex += '<div class="bx" style="text-align:center"><b>Obrigado pela avaliação!</b><div style="color:var(--mt);font-size:14px">Ela já aparece na loja.</div></div>';
    else { var rv = UI.rv && UI.rv.oid === o.id ? UI.rv : (UI.rv = { oid: o.id, nota: 0, txt: '', img: '' }); ex += '<div class="bx"><h3>Como foi seu pedido?</h3><div class="rvst">' + [1, 2, 3, 4, 5].map(function (i) { return '<button class="' + (i <= rv.nota ? 'on' : '') + '" data-act="rvstar" data-v="' + i + '" aria-label="' + i + ' estrelas">★</button>'; }).join('') + '</div><textarea class="inp" data-in="rv.txt" rows="3" placeholder="Conte para os próximos clientes (opcional)" style="background:transparent;color:var(--tx);border-color:var(--ln)">' + esc(rv.txt) + '</textarea><div style="display:flex;gap:10px;align-items:center">' + (rv.img ? '<div style="width:64px;height:64px;border-radius:12px;overflow:hidden">' + galImg(rv.img, '') + '</div>' : '') + '<label class="btn" style="cursor:pointer;background:transparent;color:var(--tx);border-color:var(--ln)">' + ic('img', 18) + (rv.img ? ' Trocar foto' : ' Adicionar foto') + '<input type="file" accept="image/*" data-files="aval" style="display:none"></label></div><button class="go" data-act="rvsend" style="min-height:52px;border:0;border-radius:16px;background:var(--p);color:var(--on);font-weight:800"' + (rv.nota ? '' : ' disabled') + '>' + (rv.nota ? 'Enviar avaliação' : 'Toque nas estrelas') + '</button></div>'; }
  }
  return ex ? h.replace('<a class="btn" href="#" data-act="wa"', ex + '<a class="btn" href="#" data-act="wa"') : h;
};

/* ---------- painel: abas Recursos, Relatórios e Menu ---------- */
TABS.splice(3, 0, ['recursos', 'Recursos', 'bolt'], ['relat', 'Relatórios', 'chart']);
var XT = { recursos: function (s) { return pRecursos(s); }, relat: function (s) { return pRelat(s); }, menu: function (s) { return pMenu(s); } };
var _renderPainel = renderPainel;
renderPainel = function () {
  var real = UI.tab, s = store(), h;
  if (XT[real]) { var pc = pConfig; pConfig = XT[real]; UI.tab = 'config'; try { h = _renderPainel(); } finally { UI.tab = real; pConfig = pc; } h = h.replace('class="it on" data-act="tab" data-v="config"', 'class="it" data-act="tab" data-v="config"').replace('class="it" data-act="tab" data-v="' + real + '"', 'class="it on" data-act="tab" data-v="' + real + '"'); }
  else h = _renderPainel();
  var pend = ordersOf(s.id).filter(function (o) { return o.etapa >= 1 && o.etapa < 3 && !o.cancelado; }).length;
  var bt = [['inicio', 'Início', 'home'], ['pedidos', 'Pedidos', 'receipt'], ['catalogo', s.tipo === 'comida' ? 'Cardápio' : 'Produtos', 'box'], ['recursos', 'Recursos', 'bolt'], ['relat', 'Relatórios', 'chart'], ['menu', 'Menu', 'menu']];
  var on = ['entregas', 'aparencia', 'config'].indexOf(real) >= 0 ? 'menu' : real;
  h = h.replace(/<nav class="bnav"[\s\S]*?<\/nav>/, '<nav class="bnav" aria-label="Painel">' + bt.map(function (t) { return '<button class="' + (on === t[0] ? 'on' : '') + '" data-act="tab" data-v="' + t[0] + '">' + ic(t[2], 22) + t[1] + (t[0] === 'pedidos' && pend ? '<b class="bn">' + pend + '</b>' : '') + '</button>'; }).join('') + '</nav>');
  return h + (UI.comanda ? comandaHTML() : '');
};
VIEWS.painel = function () { return renderPainel(); };
VIEWS.pedido = function () { return renderPedido(); };
VIEWS.loja = function () { return renderLoja(store()); };
var _drawer = drawerHTML;
drawerHTML = function () { var h = _drawer(), o = ST.orders.find(function (x) { return x.id === UI.drawer; }); if (!o) return h; return h.replace('<button class="btn" data-act="seeorder"', '<button class="btn" data-act="comanda" data-id="' + o.id + '">' + ic('print', 18) + ' Comanda</button><button class="btn" data-act="seeorder"'); };

function pMenu(s) {
  var it = [['entregas', 'truck', 'Entregas', 'Bairros, taxas, Correios e retirada'], ['aparencia', 'brush', 'Aparência', '566 modelos, cores, logo e banner'], ['config', 'gear', 'Ajustes', 'Horário, pagamentos e plano']];
  return '<h2 style="font-size:22px">Menu</h2><div class="mlist">' + it.map(function (x) { return '<button data-act="tab" data-v="' + x[0] + '"><span class="eic" style="background:var(--soft);color:var(--b)">' + ic(x[1], 22) + '</span><span><b>' + x[2] + '</b><small>' + x[3] + '</small></span>' + ic('back', 18) + '</button>'; }).join('') + '<button data-act="openstore" data-id="' + s.id + '"><span class="eic" style="background:var(--okbg);color:var(--ok)">' + ic('bag', 22) + '</span><span><b>Ver minha loja</b><small>Como o cliente vê</small></span>' + ic('back', 18) + '</button><a href="#entregador"><span class="eic" style="background:#0B1020;color:#FFB020">' + ic('moto', 22) + '</span><span><b>App do entregador</b><small>Rota e confirmação com código</small></span>' + ic('back', 18) + '</a></div>';
}

/* Recursos: liga/desliga cada função e configura */
function rsec(k, icn, bg, col, t, d, on, body, tag) { return '<section class="card ecard rcard' + (on ? ' on' : '') + '">' + '<div class="ehead"><span class="eic" style="background:' + bg + ';color:' + col + '">' + ic(icn, 24) + '</span><div class="etx"><h3>' + t + (tag ? ' <span class="pill blue" style="font-size:11px;vertical-align:middle">' + tag + '</span>' : '') + '</h3><p>' + d + '</p></div><button class="sw' + (on ? ' on' : '') + '" data-act="recsw" data-v="' + k + '" aria-label="Ligar ' + t + '"></button></div>' + (on && body ? '<div class="ebody">' + body + '</div>' : '') + '</section>'; }
function pRecursos(s) {
  var R = recOf(s), food = s.tipo === 'comida', nc = UI.ncp || (UI.ncp = { cod: '', tipo: 'pct', v: '', min: '', pub: true }), A = avStats(s);
  var ativos = ['cupons', 'fid', 'aval', 'mesa', 'comanda', 'som'].filter(function (k) { return R[k].on && (k !== 'mesa' || food); }).length;
  var cup = R.cupons.list.map(function (c, i) { return '<div class="cpc' + (c.on ? '' : ' off') + '"><div class="cpl"><b>' + esc(c.cod) + '</b><span>' + esc(cupDesc(c)) + (c.min ? ' · mínimo ' + brl(c.min) : '') + '</span><small>' + (c.usos || 0) + ' usos' + (c.pub ? ' · aparece na loja' : ' · só quem tem o código') + '</small></div><div class="cpa"><button class="sw' + (c.on ? ' on' : '') + '" data-act="cpon" data-v="' + i + '" aria-label="Cupom ativo"></button><button class="btn sm" data-act="cppub" data-v="' + i + '">' + (c.pub ? 'Ocultar da loja' : 'Mostrar na loja') + '</button><button class="btn sm" data-act="cpdel" data-v="' + i + '" aria-label="Apagar cupom">' + ic('trash', 15) + '</button></div></div>'; }).join('') +
    '<div class="cpnew"><strong>Criar cupom</strong><div class="cpg"><label class="lbl">Código<input class="inp" data-in="cp.cod" value="' + esc(nc.cod) + '" placeholder="Ex.: SABADOU" style="text-transform:uppercase"></label><label class="lbl">Tipo<select class="inp" data-in="cp.tipo"><option value="pct"' + (nc.tipo === 'pct' ? ' selected' : '') + '>% de desconto</option><option value="valor"' + (nc.tipo === 'valor' ? ' selected' : '') + '>R$ de desconto</option><option value="frete"' + (nc.tipo === 'frete' ? ' selected' : '') + '>Frete grátis</option></select></label>' + (nc.tipo !== 'frete' ? '<label class="lbl">' + (nc.tipo === 'pct' ? 'Quantos %' : 'Valor (R$)') + '<input class="inp" data-in="cp.v" value="' + esc(nc.v) + '" inputmode="decimal" placeholder="' + (nc.tipo === 'pct' ? '10' : '5,00') + '"></label>' : '') + '<label class="lbl">Pedido mínimo (R$)<input class="inp" data-in="cp.min" value="' + esc(nc.min) + '" inputmode="decimal" placeholder="opcional"></label></div><button class="btn p" data-act="cpadd" style="align-self:flex-start">' + ic('plus', 16) + ' Criar cupom</button></div>';
  var hc = {}; histAll(s).forEach(function (x) { if (!hc[x.cli.tel]) hc[x.cli.tel] = { n: x.cli.n, tel: x.cli.tel }; });
  var fl = Object.keys(hc).map(function (t) { return { n: hc[t].n, tel: t, c: fidCount(s, t) }; }).sort(function (a, b) { return b.c - a.c; }).slice(0, 6);
  var fid = '<div class="cpg"><label class="lbl">Pedidos para ganhar<select class="inp" data-in="fid.meta">' + [5, 6, 8, 10, 12, 15].map(function (n) { return '<option' + (R.fid.meta === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><label class="lbl">Prêmio<input class="inp" data-in="fid.premio" value="' + esc(R.fid.premio) + '"></label><label class="lbl">Só conta pedido acima de (R$)<input class="inp" data-in="fid.min" value="' + (R.fid.min ? money(R.fid.min) : '') + '" placeholder="qualquer valor" inputmode="decimal"></label></div>' + fidImageControls(R.fid, 'sealImage', 'Imagem do selo', '✓', 'Aparece em cada selo conquistado.') + fidImageControls(R.fid, 'rewardImage', 'Imagem do prêmio', '🎁', 'Aparece na última casa do cartão.') + '<strong>Clientes mais perto do prêmio</strong>' + (fl.length ? fl.map(function (c) { var p = Math.min(1, c.c / R.fid.meta); return '<div class="fidrow"><span class="oc-av">' + esc(c.n.split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('')) + '</span><div style="flex:1;min-width:0"><b>' + esc(c.n) + '</b><div class="fbar"><i style="width:' + Math.round(p * 100) + '%"></i></div><small class="mut">' + Math.min(c.c, R.fid.meta) + ' de ' + R.fid.meta + ' selos</small></div>' + (c.c >= R.fid.meta ? '<button class="btn sm p" data-act="fidres" data-v="' + esc(c.tel) + '">Resgatar</button>' : '') + '</div>'; }).join('') : '<p class="mut" style="margin:0">Os clientes aparecem aqui depois dos primeiros pedidos.</p>');
  var av = '<div class="row" style="gap:10px"><span class="avm" style="color:var(--ink)"><b>' + (A.l.length ? A.m.toFixed(1).replace('.', ',') : '–') + '</b>' + stars(A.m, 16) + '</span><span class="mut" style="font-size:14px">' + R.aval.list.length + ' avaliações · o cliente avalia no link do pedido depois de receber</span></div>' + R.aval.list.map(function (a, i) { return '<div class="avp' + (a.vis ? '' : ' off') + '">' + (a.img ? '<div class="avpi">' + galImg(a.img, '') + '</div>' : '') + '<div style="flex:1;min-width:0"><div class="row" style="gap:8px"><b>' + esc(a.n) + '</b>' + stars(a.nota, 13) + '<small class="mut">' + ago(a.t) + '</small></div><p>' + esc(a.txt) + '</p><input class="inp" data-in="avr.' + i + '" value="' + esc(a.resp || '') + '" placeholder="Responder (aparece na loja)"></div><button class="btn sm" data-act="avvis" data-v="' + i + '">' + (a.vis ? 'Ocultar' : 'Mostrar') + '</button></div>'; }).join('');
  var mesa = '<div class="row" style="justify-content:space-between"><label class="lbl" style="max-width:200px">Quantas mesas<select class="inp" data-in="mesa.qtd">' + [4, 6, 8, 10, 12, 15, 20, 30].map(function (n) { return '<option' + (R.mesa.qtd === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><button class="btn" data-act="mesaprint">' + ic('print', 18) + ' Imprimir todos os QR</button></div><p class="mut" style="margin:0;font-size:14px">Cole o QR em cada mesa. O cliente aponta a câmera, pede e paga pelo celular, e o pedido chega aqui com o número da mesa.</p><div class="qrg">' + Array.from({ length: R.mesa.qtd }, function (_, i) { var n = i + 1; return '<div class="qrc"><div class="qrt">' + esc(s.nome) + '</div>' + qrSVG(n * 7 + 3).replace('width="210" height="210"', 'width="100%"') + '<b>Mesa ' + n + '</b><small>Aponte a câmera e peça aqui</small><button class="btn sm" data-act="mesatest" data-v="' + n + '">Testar</button></div>'; }).join('') + '</div>';
  var com = '<div class="cpg"><label class="lbl">Impressora<select class="inp" data-in="imp.imp">' + ['Bluetooth 58 mm', 'Bluetooth 80 mm', 'USB 80 mm', 'Rede (Wi-Fi) 80 mm', 'Sem impressora (PDF no celular)'].map(function (x) { return '<option' + (R.comanda.imp === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label><label class="lbl">Vias<select class="inp" data-in="imp.copias">' + [1, 2, 3].map(function (n) { return '<option' + (R.comanda.copias === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span><strong>Imprimir sozinho ao aceitar o pedido</strong><br><span class="mut" style="font-size:14px">Sem tocar em nada: aceitou, saiu a comanda.</span></span><button class="sw' + (R.comanda.auto ? ' on' : '') + '" data-act="impauto" aria-label="Imprimir sozinho"></button></div><div class="row">' + (R.comanda.con ? '<span class="pill ok">' + ic('check', 14, 3) + ' Impressora conectada</span>' : '<button class="btn p" data-act="impcon">Conectar impressora</button>') + (ordersOf(s.id)[0] ? '<button class="btn" data-act="comanda" data-id="' + ordersOf(s.id)[0].id + '">' + ic('print', 18) + ' Ver comanda de exemplo</button>' : '') + '</div>';
  var som = '<div class="cpg"><label class="lbl">Som<select class="inp" data-in="som.tipo">' + [['campainha', 'Campainha'], ['sino', 'Sino'], ['alarme', 'Alarme (bem alto, para cozinha)']].map(function (x) { return '<option value="' + x[0] + '"' + (R.som.tipo === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label></div><button class="btn" data-act="somtest" style="align-self:flex-start">' + ic('bell', 18) + ' Testar som</button><p class="mut" style="margin:0;font-size:13px">Com o painel visível, toca quando chega um pedido. Toque em Testar som se o navegador precisar liberar o áudio.</p>';
  return '<div class="row" style="justify-content:space-between"><div><h2 style="font-size:22px">Recursos da loja</h2><div class="mut" style="font-size:14px">Ligue só o que fizer sentido para você · ' + ativos + ' ativos</div></div></div>' +
    rsec('cupons', 'ticket', '#FFF2D6', '#8A5200', 'Cupons de desconto', 'Porcentagem, valor ou frete grátis, com pedido mínimo.', R.cupons.on, cup) +
    rsec('fid', 'stamp', '#EAEFFF', 'var(--b)', 'Cartão fidelidade', 'Selos a cada pedido. Ex.: na 10ª marmita, uma grátis.', R.fid.on, fid) +
    rsec('aval', 'msg', '#FDECF2', '#B4235A', 'Avaliações com foto', 'O cliente avalia depois de receber. Você responde ou oculta.', R.aval.on, av) +
    (food ? rsec('mesa', 'qr', '#E3F6EC', 'var(--ok)', 'Pedido na mesa (QR Code)', 'Cliente pede da mesa pelo celular, sem garçom.', R.mesa.on, mesa) : '') +
    rsec('comanda', 'print', '#F1F2F6', '#0B1020', 'Comanda impressa', 'Impressora térmica Bluetooth, USB ou Wi-Fi.', R.comanda.on, com) +
    rsec('som', 'bell', '#FFF0E6', '#C2410C', 'Aviso sonoro de pedido novo', 'Para não perder pedido com a cozinha cheia.', R.som.on, som);
}

/* Relatórios */
function pRelat(s) {
  var dias = UI.rp || 30, now = Date.now(), all = histAll(s), L = all.filter(function (x) { return now - x.t <= dias * 864e5; }), P = all.filter(function (x) { return now - x.t > dias * 864e5 && now - x.t <= 2 * dias * 864e5; });
  var fat = L.reduce(function (a, x) { return a + x.total; }, 0), fatP = P.reduce(function (a, x) { return a + x.total; }, 0), tk = L.length ? Math.round(fat / L.length) : 0;
  var pr = {}; L.forEach(function (x) { x.itens.forEach(function (i) { var k = i.pid || i.n; pr[k] = pr[k] || { n: i.n, q: 0, v: 0, img: (s.prods.find(function (p) { return p.id === i.pid; }) || {}).img }; pr[k].q += i.qtd; pr[k].v += i.v; }); });
  var top = Object.keys(pr).map(function (k) { return pr[k]; }).sort(function (a, b) { return b.q - a.q; }).slice(0, 6), mq = top.length ? top[0].q : 1;
  var hr = Array(24).fill(0); L.forEach(function (x) { hr[new Date(x.t).getHours()]++; });
  var h0 = hr.findIndex(function (v) { return v; }), h1 = 23 - hr.slice().reverse().findIndex(function (v) { return v; }); if (h0 < 0) { h0 = 8; h1 = 22; } h0 = Math.min(h0, 8); h1 = Math.max(h1, 22);
  var hs = hr.slice(h0, h1 + 1), mh = Math.max.apply(null, hs.concat([1])), pico = hr.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return b[0] - a[0]; }).filter(function (x) { return x[0] > 0; }).slice(0, 2).map(function (x) { return x[1] + 'h'; }); if (!pico.length) pico = ['—'];
  var wd = Array(7).fill(0); L.forEach(function (x) { wd[new Date(x.t).getDay()] += x.total; }); var mw = Math.max.apply(null, wd.concat([1])), WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var cl = {}; all.forEach(function (x) { var c = cl[x.cli.tel] || (cl[x.cli.tel] = { n: x.cli.n, tel: x.cli.tel, q: 0, v: 0, last: 0 }); c.q++; c.v += x.total; c.last = Math.max(c.last, x.t); });
  var sum = Object.keys(cl).map(function (k) { return cl[k]; }).filter(function (c) { return c.q >= 2 && now - c.last > 14 * 864e5; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
  var cpv = recOf(s).cupons.on ? (recOf(s).cupons.list.find(function (c) { return c.on && !c.pub; }) || recOf(s).cupons.list.find(function (c) { return c.on; })) : null;
  var dif = fatP ? Math.round((fat - fatP) / fatP * 100) : 0;
  return '<div class="row" style="justify-content:space-between"><div><h2 style="font-size:22px">Relatórios</h2><div class="mut" style="font-size:14px">Últimos ' + dias + ' dias' + (DEMO_IDS.indexOf(s.id) >= 0 ? ' · histórico simulado + pedidos reais da demonstração' : '') + '</div></div><div class="seg">' + [7, 30].map(function (d) { return '<button class="' + (dias === d ? 'on' : '') + '" data-act="rp" data-v="' + d + '">' + d + ' dias</button>'; }).join('') + '</div></div>' +
    '<div class="kpis"><div class="kpi" style="background:#1D3FE0;color:#fff;border:0"><span style="opacity:.85">Faturamento</span><b>' + brl(fat) + '</b>' + (fatP ? '<span style="font-size:12px;font-weight:700;opacity:.9">' + (dif >= 0 ? '▲ ' : '▼ ') + Math.abs(dif) + '% vs. período anterior</span>' : '') + '</div><div class="kpi"><span class="mut">Pedidos</span><b>' + L.length + '</b></div><div class="kpi"><span class="mut">Ticket médio</span><b>' + (tk ? brl(tk) : '—') + '</b></div><div class="kpi"><span class="mut">Clientes</span><b>' + Object.keys(L.reduce(function (a, x) { a[x.cli.tel] = 1; return a; }, {})).length + '</b></div></div>' +
    '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start">' +
    '<section class="card"><h3>' + ic('star', 18) + ' O que mais vende</h3>' + (top.length ? top.map(function (p, i) { return '<div class="tp"><span class="tpn">' + (i + 1) + '</span><span class="tpi">' + prodImg(p.img || 'svg:copo:#999', p.n) + '</span><div style="flex:1;min-width:0"><div class="tpr"><b>' + esc(p.n) + '</b><span>' + p.q + ' un.</span></div><div class="fbar"><i style="width:' + Math.round(p.q / mq * 100) + '%"></i></div><small class="mut">' + brl(p.v) + ' vendidos</small></div></div>'; }).join('') : '<p class="mut">Ainda sem vendas no período.</p>') + '</section>' +
    '<section class="card"><h3>' + ic('clock', 18) + ' Melhores horários</h3><p class="mut" style="margin:0;font-size:14px">Pico às <b style="color:var(--ink)">' + pico.join(' e ') + '</b>. Bom horário para postar no Instagram e mandar promoção 1 hora antes.</p><div class="hb">' + hs.map(function (v, i) { var hh = h0 + i; return '<div title="' + hh + 'h: ' + v + ' pedidos"><i class="' + (pico.indexOf(hh + 'h') >= 0 ? 'pk' : '') + '" style="height:' + (v ? Math.max(8, Math.round(v / Math.max(mh, 3) * 100)) : 3) + '%"></i><span>' + (i % 2 === 0 ? hh : '') + '</span></div>'; }).join('') + '</div><h3 style="margin-top:6px">Por dia da semana</h3><div class="wb">' + wd.map(function (v, i) { return '<div><span>' + WD[i] + '</span><div class="fbar"><i style="width:' + Math.round(v / mw * 100) + '%"></i></div><b>' + brl(v) + '</b></div>'; }).join('') + '</div></section>' +
    '<section class="card"><h3>' + ic('user', 18) + ' Clientes que sumiram</h3><p class="mut" style="margin:0;font-size:14px">Compravam sempre e não pedem há mais de 14 dias. Mande uma mensagem com cupom e traga de volta.</p>' + (sum.length ? sum.map(function (c) { var msg = 'Oi, ' + c.n.split(' ')[0] + '! Sentimos sua falta aqui na ' + s.nome + ' 💛' + (cpv ? ' Para matar a saudade, use o cupom ' + cpv.cod + ' (' + cupDesc(cpv) + ').' : '') + ' Peça pelo link: minhavit.com.br/' + s.slug; return '<div class="sumc"><span class="oc-av">' + esc(c.n.split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('')) + '</span><div style="flex:1;min-width:0"><b>' + esc(c.n) + '</b><small class="mut">Último pedido ' + ago(c.last) + ' · ' + c.q + ' pedidos · ' + brl(c.v) + '</small></div><button class="btn sm" data-act="copy" data-v="' + esc(msg) + '">' + waIcon(16) + ' Chamar</button></div>'; }).join('') : '<p class="mut">Nenhum cliente sumido. 👏</p>') + '</section></div>';
}

/* ---------- ações ---------- */
Object.assign(ACT, {
  recsw: function (d) { var R = recOf(store()); R[d.v].on = !R[d.v].on; save(); toast((R[d.v].on ? 'Ligado: ' : 'Desligado: ') + { cupons: 'cupons', fid: 'cartão fidelidade', aval: 'avaliações', mesa: 'pedido na mesa', comanda: 'comanda impressa', som: 'aviso sonoro' }[d.v]); },
  cupom: function (d) { var s = store(), c = UI.ck, cod = (d.v || c.cupomTxt || '').trim().toUpperCase(), cp = cupFind(s, cod), sub = cartTotal(s); c.cupErr = ''; if (!cod) { c.cupErr = 'Digite o código do cupom.'; return; } if (!cp) { c.cupErr = 'Cupom inválido ou expirado.'; return; } if (sub < cp.min) { c.cupErr = 'Esse cupom vale para pedidos acima de ' + brl(cp.min) + '.'; return; } if (cp.tipo === 'frete' && c.modo === 'retirada') { c.cupErr = 'Frete grátis só vale para entrega.'; return; } c.cupom = cp.cod; c.cupomTxt = ''; toast('Cupom ' + cp.cod + ' aplicado'); },
  cupoff: function () { UI.ck.cupom = ''; },
  cupcopy: function (d) { UI.ck = UI.ck || {}; UI.ck.cupom = d.v; copyTxt(d.v, 'Cupom ' + d.v + ' copiado · já vai aplicado no checkout'); },
  cpon: function (d) { var c = recOf(store()).cupons.list[+d.v]; c.on = !c.on; save(); },
  cppub: function (d) { var c = recOf(store()).cupons.list[+d.v]; c.pub = !c.pub; save(); },
  cpdel: function (d) { recOf(store()).cupons.list.splice(+d.v, 1); save(); toast('Cupom apagado'); },
  cpadd: function () { var n = UI.ncp, R = recOf(store()), cod = String(n.cod || '').trim().toUpperCase().replace(/\s+/g, ''); if (!cod) { toast('Dê um código ao cupom'); return; } if (R.cupons.list.some(function (c) { return c.cod === cod; })) { toast('Já existe um cupom com esse código'); return; } var v = n.tipo === 'pct' ? Math.min(90, parseInt(n.v, 10) || 0) : n.tipo === 'valor' ? cents(n.v) : 0; if (n.tipo !== 'frete' && !v) { toast('Informe o valor do desconto'); return; } R.cupons.list.unshift({ cod: cod, tipo: n.tipo, v: v, min: cents(n.min || '0'), pub: true, on: true, usos: 0 }); UI.ncp = null; save(); toast('Cupom ' + cod + ' criado'); },
  fidimgremove: function (d) { if (window.MV_MODE === 'painel' && /^(sealImage|rewardImage)$/.test(d.v)) fidPersistImage(store(), d.v, ''); },
  fidres: function (d) { var R = recOf(store()).fid; R.resg[d.v] = (R.resg[d.v] || 0) + 1; save(); toast('Prêmio resgatado · cartão zerado'); },
  avvis: function (d) { var a = recOf(store()).aval.list[+d.v]; a.vis = !a.vis; save(); },
  mesatest: function (d) { UI.mesa = +d.v; UI.cat = 'todos'; UI.q = ''; UI.ckStep = null; save(); go('loja'); return 'nav'; },
  mesaexit: function () { UI.mesa = 0; },
  mesaprint: function () { toast('PDF com ' + recOf(store()).mesa.qtd + ' QR Codes gerado para imprimir (simulação)'); },
  comanda: function (d) { UI.comanda = d.id; },
  comclose: function () { UI.comanda = null; },
  comprint: function (d) { var R = recOf(store()); UI.comanda = null; toast(R.comanda.con ? '🖨️ Comanda enviada para a impressora' : 'Conecte a impressora em Recursos › Comanda impressa'); },
  impauto: function () { var R = recOf(store()); R.comanda.auto = !R.comanda.auto; save(); },
  impcon: function () { var R = recOf(store()); R.comanda.con = true; save(); toast('Impressora ' + R.comanda.imp + ' conectada (simulação)'); },
  somtest: function () { beep(recOf(store()).som.tipo); },
  rp: function (d) { UI.rp = +d.v; },
  rvstar: function (d) { UI.rv.nota = +d.v; },
  rvsend: function () { var o = ST.orders.find(function (x) { return x.id === UI.rv.oid; }), s = store(o.storeId), rv = UI.rv; if (!rv.nota) return; recOf(s).aval.list.unshift({ n: o.cliente.n.split(' ')[0] + ' ' + (o.cliente.n.split(' ')[1] || ' ')[0] + '.', nota: rv.nota, txt: rv.txt || 'Pedido avaliado com ' + rv.nota + ' estrelas.', img: rv.img, t: Date.now(), vis: true, resp: '' }); o.avaliado = true; UI.rv = null; save(); toast('Avaliação enviada. Obrigado!'); }
});
var _openstore = ACT.openstore;
ACT.openstore = function (d) { if (d.id && d.id !== UI.storeId) UI.mesa = 0; return _openstore(d); };
var _checkout = ACT.checkout;
ACT.checkout = function () { var cp = UI.ck && UI.ck.cupom; _checkout(); if (cp && !UI.ck.cupom) UI.ck.cupom = cp; };
var _tab = ACT.tab;
ACT.tab = function (d) { UI.comanda = null; return _tab(d); };
var _setIn3 = setIn;
setIn = function (k, v, c) {
  var s = store(), R = s && recOf(s), a = k.split('.');
  if (a[0] === 'cp') { UI.ncp = UI.ncp || {}; UI.ncp[a[1]] = v; if (a[1] === 'tipo') render(); return; }
  if (a[0] === 'fid') { if (a[1] === 'meta') R.fid.meta = +v; else if (a[1] === 'min') R.fid.min = cents(v); else R.fid.premio = v; save(); if (c) render(); return; }
  if (k === 'mesa.qtd') { R.mesa.qtd = +v; save(); render(); return; }
  if (a[0] === 'imp') { R.comanda[a[1]] = a[1] === 'copias' ? +v : v; save(); render(); return; }
  if (k === 'som.tipo') { R.som.tipo = v; save(); beep(v); render(); return; }
  if (a[0] === 'avr') { R.aval.list[+a[1]].resp = v; save(); return; }
  if (k === 'rv.txt') { if (UI.rv) UI.rv.txt = v; return; }
  return _setIn3(k, v, c);
};
document.addEventListener('change', function (e) {
  var f = e.target.getAttribute && e.target.getAttribute('data-files'); if (f !== 'aval' || !UI.rv || !e.target.files[0]) return;
  resizeFile(e.target.files[0], function (url) { UI.rv.img = url; render(); toast('Foto adicionada'); });
});
document.addEventListener('change', function (e) {
  var input = e.target, key = input.getAttribute && input.getAttribute('data-fid-image'), s = store(), file = input.files && input.files[0];
  if (window.MV_MODE !== 'painel' || !/^(sealImage|rewardImage)$/.test(key) || !s || !file) return;
  input.value = '';
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) { toast('Use JPG, PNG ou WEBP de até 5 MB.'); return; }
  toast('Enviando imagem…');
  resizeFile(file, function (url) {
    if (!fidImage({ [key]: url }, key)) { toast('Não foi possível salvar essa imagem.'); return; }
    fidPersistImage(s, key, url);
  });
});
var _demo = demoMenu;
demoMenu = function () { return UI.comanda ? '' : _demo(); };
render();
