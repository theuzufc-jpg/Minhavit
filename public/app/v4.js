/* MINHAVIT v4 — mapa de verdade (estilo Google Maps) e app do entregador como iFood/Uber:
   oferta com contador, aceitar/recusar, navegação curva a curva, coleta na loja, entrega com código, ganhos e repasses */

/* ---------- cidade: ruas, quadras, prédios, praça, rio e nomes ---------- */
var CITY = (function () {
  var r = rng('cidade-minhavit-v1'), W = 1500, H = 1500, LAND = 1160, xs = [], ys = [], x = 40, y = 40;
  while (x < W - 30) { xs.push(x); x += 92 + Math.floor(r() * 64); }
  while (y < LAND - 20) { ys.push(y); y += 88 + Math.floor(r() * 60); }
  var CN = ['Rua Barão do Rio Branco', 'Rua Castro Alves', 'Rua Rui Barbosa', 'Av. Getúlio Vargas', 'Rua Sete de Setembro', 'Rua J. J. Seabra', 'Rua Duque de Caxias', 'Rua Floriano Peixoto', 'Rua da Matriz', 'Rua Marechal Deodoro', 'Rua São Benedito', 'Rua Tiradentes', 'Rua do Comércio', 'Rua Bela Vista'];
  var RN = ['Rua Dois de Julho', 'Rua Conselheiro Franco', 'Av. Maria Quitéria', 'Rua das Palmeiras', 'Rua Santos Dumont', 'Rua Boa Esperança', 'Rua Coronel Pedro', 'Rua do Sol', 'Rua Nova Brasília', 'Rua São José', 'Rua Monte Alegre', 'Rua Primavera'];
  return { W: W, H: H, LAND: LAND, xs: xs, ys: ys, avC: Math.floor(xs.length / 2) - 1, avR: Math.floor(ys.length / 2), cn: xs.map(function (_, i) { return CN[i % CN.length]; }), rn: ys.map(function (_, i) { return RN[i % RN.length]; }), svg: '' };
})();
CITY.cn[CITY.avC] = 'Av. Getúlio Vargas'; CITY.rn[CITY.avR] = 'Av. Maria Quitéria';
function cityInner() {
  if (CITY.svg) return CITY.svg;
  var C = CITY, r = rng('predios'), o = '', xs = C.xs, ys = C.ys, park = { i: C.avC + 1, j: 1 }, park2 = { i: 1, j: ys.length - 3 };
  o += '<rect width="' + C.W + '" height="' + C.H + '" fill="#F1F3F4"/>';
  for (var i = 0; i < xs.length - 1; i++) for (var j = 0; j < ys.length - 1; j++) {
    var x0 = xs[i] + 10, y0 = ys[j] + 10, w = xs[i + 1] - xs[i] - 20, h = ys[j + 1] - ys[j] - 20;
    if ((i === park.i && j === park.j) || (i === park2.i && j === park2.j) || (i === park2.i + 1 && j === park2.j)) {
      o += '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="6" fill="#C5E8C8"/>';
      for (var t = 0; t < 7; t++) o += '<circle cx="' + (x0 + 10 + r() * (w - 20)) + '" cy="' + (y0 + 10 + r() * (h - 20)) + '" r="' + (5 + r() * 6) + '" fill="#A9D9AE"/>';
      continue;
    }
    var n = 3 + Math.floor(r() * 4);
    for (var b = 0; b < n; b++) { var bw = 18 + r() * (w * .38), bh = 16 + r() * (h * .38), bx = x0 + 3 + r() * Math.max(1, w - bw - 6), by = y0 + 3 + r() * Math.max(1, h - bh - 6); o += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" fill="#E3E5E8" stroke="#D7DADF" stroke-width=".8"/>'; }
  }
  o += '<path d="M0 ' + (C.LAND + 40) + ' C 300 ' + (C.LAND - 10) + ' 620 ' + (C.LAND + 110) + ' 900 ' + (C.LAND + 30) + ' S 1320 ' + (C.LAND - 20) + ' 1500 ' + (C.LAND + 30) + ' L1500 1500 L0 1500Z" fill="#AADAFF"/>';
  o += '<rect x="0" y="' + (C.LAND + 230) + '" width="1500" height="300" fill="#CDEBD0"/>';
  var lines = function (casing, fill, cw, fw, only) {
    var s = '';
    xs.forEach(function (x, i) { var av = i === C.avC; if (only != null && only !== av) return; s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + (C.LAND + (i % 4 === 1 ? 260 : 40)) + '" stroke="' + (av ? casing[1] : casing[0]) + '" stroke-width="' + (av ? cw[1] : cw[0]) + '"/>'; });
    ys.forEach(function (y, j) { var av = j === C.avR; if (only != null && only !== av) return; s += '<line x1="0" y1="' + y + '" x2="' + C.W + '" y2="' + y + '" stroke="' + (av ? casing[1] : casing[0]) + '" stroke-width="' + (av ? cw[1] : cw[0]) + '"/>'; });
    return s;
  };
  o += '<g stroke-linecap="round">' + lines(['#D9DCE0', '#E9BC3E'], 0, [17, 25], 0, false) + '<line x1="0" y1="980" x2="1500" y2="250" stroke="#D9DCE0" stroke-width="21"/>' + lines(['#FFFFFF', '#FDE293'], 0, [13, 20], 0, false) + '<line x1="0" y1="980" x2="1500" y2="250" stroke="#fff" stroke-width="17"/>' + lines(['#D9DCE0', '#E9BC3E'], 0, [17, 25], 0, true) + lines(['#FFFFFF', '#FDE293'], 0, [13, 20], 0, true) + '</g>';
  var lab = 'font-family="Arial,Helvetica,sans-serif" font-size="12.5" font-weight="600" fill="#5F6368" stroke="#fff" stroke-width="3.5" paint-order="stroke"';
  xs.forEach(function (x, i) { if (i % 2) return; var yy = ys[1 + (i % 3)] + 44; o += '<text ' + lab + ' transform="translate(' + (x + 4) + ' ' + yy + ') rotate(90)">' + esc(C.cn[i]) + '</text>'; });
  ys.forEach(function (y, j) { var xx = xs[(j * 2) % (xs.length - 3) + 1] + 18; o += '<text ' + lab + ' x="' + xx + '" y="' + (y + 4) + '">' + esc(C.rn[j]) + '</text>'; });
  o += '<text ' + lab + ' transform="translate(820 620) rotate(-25.9)">Av. Brasil</text>';
  o += '<text font-family="Arial" font-size="15" font-style="italic" font-weight="600" fill="#3F87C4" x="640" y="' + (C.LAND + 120) + '">Rio Subaé</text>';
  var pk = function (i, j, n) { return '<text ' + lab.replace('#5F6368', '#2E7D32') + ' x="' + ((xs[i] + xs[i + 1]) / 2) + '" y="' + ((ys[j] + ys[j + 1]) / 2 + 4) + '" text-anchor="middle">' + n + '</text>'; };
  o += pk(park.i, park.j, 'Praça da Matriz') + pk(park2.i, park2.j, 'Parque da Cidade');
  var POI = [['#E8453C', 'Farmácia Popular', 3, 2, 'M-3 0h6M0-3v6'], ['#F29900', 'Padaria Pão Quente', 6, 4, ''], ['#4285F4', 'Escola Municipal', 2, 5, ''], ['#7B5CC4', 'Igreja Matriz', park.i, park.j + 1, ''], ['#12B5CB', 'Mercado Central', 8, 3, ''], ['#E8453C', 'Posto de Saúde', 9, 6, 'M-3 0h6M0-3v6']];
  POI.forEach(function (p) { if (p[2] >= xs.length - 1 || p[3] >= ys.length - 1) return; var cx = xs[p[2]] + 30, cy = ys[p[3]] + 32; o += '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="' + p[0] + '" stroke="#fff" stroke-width="2"/>' + (p[4] ? '<path d="' + p[4] + '" transform="translate(' + cx + ' ' + cy + ')" stroke="#fff" stroke-width="2"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="2.5" fill="#fff"/>') + '<text font-family="Arial" font-size="11.5" font-weight="700" fill="' + p[0] + '" stroke="#fff" stroke-width="3" paint-order="stroke" x="' + (cx + 12) + '" y="' + (cy + 4) + '">' + p[1] + '</text>'; });
  CITY.svg = o; return o;
}
function hashN(s, n) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % n; }
function nodeOf(key, kind) { var C = CITY, ni = C.xs.length, nj = C.ys.length, i = 1 + hashN(key + kind, ni - 2), j = 1 + hashN(kind + key, nj - 2); return { i: i, j: j, x: C.xs[i], y: C.ys[j] }; }
function storeNode(s) { return nodeOf(s.id, 'loja'); }
function custNode(o) { var n = nodeOf(o.id, 'cli'), s = storeNode(store(o.storeId)); if (n.i === s.i && n.j === s.j) { n.i = Math.max(1, n.i - 2); n.x = CITY.xs[n.i]; } return n; }
function pathNodes(a, b) { var p = [[a.x, a.y]]; if (a.x !== b.x) p.push([b.x, a.y]); if (a.y !== b.y) p.push([b.x, b.y]); if (p.length === 1) p.push([b.x, b.y]); return { pts: p, a: a, b: b }; }
function pLen(pts) { var L = 0; for (var k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); return L; }
function pAt(pts, f) { var L = pLen(pts) * Math.max(0, Math.min(1, f)), acc = 0; for (var k = 1; k < pts.length; k++) { var d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (acc + d >= L || k === pts.length - 1) { var t = d ? (L - acc) / d : 0; return { x: pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, y: pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t, k: k, a: Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0]) * 180 / Math.PI, rest: d - (L - acc) }; } acc += d; } return { x: pts[0][0], y: pts[0][1], k: 1, a: 0, rest: 0 }; }
function streetOf(p0, p1) { var C = CITY; if (p0[1] === p1[1]) { var j = C.ys.indexOf(p0[1]); return C.rn[j] || 'Rua sem nome'; } var i = C.xs.indexOf(p0[0]); return C.cn[i] || 'Rua sem nome'; }
var M_PX = 1.9;
function km(px) { var m = px * M_PX; return m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km'; }
function mins(px) { return Math.max(1, Math.round(px * M_PX / 6.5 / 60)); }
var _mapBG = mapBG;
mapBG = function () { return '<svg class="mbg" viewBox="380 260 520 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + cityInner() + '</svg>'; };

/* ---------- estado do entregador ---------- */
var DRVC = 'var(--dct)';
function D4() { var d = UI.drv || (UI.drv = {}); if (!d.tab || d.tab === 'rota' || d.tab === 'feitas') d.tab = d.tab === 'feitas' ? 'hist' : 'home'; if (d.on == null) d.on = true; if (!d.pos) d.pos = { i: 2, j: CITY.ys.length - 2 }; d.decl = d.decl || {}; return d; }
function dPos() { var d = D4(); return { i: d.pos.i, j: d.pos.j, x: CITY.xs[d.pos.i], y: CITY.ys[d.pos.j] }; }
function isLocalOpen(o) { return o.entrega.tipo === 'local' && !o.entrega.mesa && !o.cancelado; }
function drvOffers() { var d = D4(); return ST.orders.filter(function (o) { return isLocalOpen(o) && o.etapa === 2 && !o.drv && !d.decl[o.id]; }).sort(function (a, b) { return a.criado - b.criado; }); }
function drvPickups() { return ST.orders.filter(function (o) { return isLocalOpen(o) && o.etapa === 2 && o.drv === 'jm'; }).sort(function (a, b) { return a.criado - b.criado; }); }
function drvDrops() { return ST.orders.filter(function (o) { return isLocalOpen(o) && o.etapa === 3; }).sort(function (a, b) { return (a.coletadoEm || a.criado) - (b.coletadoEm || b.criado); }); }
function drvTasks() { return drvPickups().map(function (o) { return { o: o, kind: 'coleta', n: storeNode(store(o.storeId)) }; }).concat(drvDrops().map(function (o) { return { o: o, kind: 'entrega', n: custNode(o) }; })); }
function drvDoneList() { return ST.orders.filter(function (o) { return o.entrega.tipo === 'local' && !o.entrega.mesa && o.etapa === 4 && !o.cancelado; }).sort(function (a, b) { return b.hist[b.hist.length - 1].t - a.hist[a.hist.length - 1].t; }); }
function feeOf(o) { var h = new Date(o.criado).getHours(), pico = (h >= 11 && h < 14) || (h >= 18 && h < 21); return Math.max(o.frete || 0, 500) + (pico ? 200 : 0); }
function navNow() { var n = D4().nav; if (!n) return null; var f = Math.min(1, (Date.now() - n.t0) / n.dur); return { n: n, f: f, p: pAt(n.pts, f) }; }

/* ---------- câmera do mapa ---------- */
function camFor(view) {
  var d = D4(), N = navNow();
  if (N && N.f < 1) return { x: N.p.x, y: N.p.y, z: 1.55, rot: -90 - N.p.a, cy: .64, nav: 1 };
  if (d.cam && d.cam.free) return d.cam;
  var T = drvTasks(), pts = [[dPos().x, dPos().y]]; T.forEach(function (t) { pts.push([t.n.x, t.n.y]); }); var of = drvOffers()[0]; if (of && d.on && !T.length) { var sn = storeNode(store(of.storeId)), cn = custNode(of); pts.push([sn.x, sn.y], [cn.x, cn.y]); }
  var x0 = Math.min.apply(null, pts.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, pts.map(function (p) { return p[0]; })), y0 = Math.min.apply(null, pts.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
  var vw = view ? view.clientWidth : 390, vh = view ? view.clientHeight : 800, z = Math.max(.22, Math.min(1.35, Math.min((vw - 70) / (x1 - x0 + 160), (vh * .34) / (y1 - y0 + 120))));
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: pts.length < 2 ? 1.1 : z, rot: 0, cy: .3 };
}
function applyCam() {
  var v = document.getElementById('gv'), w = document.getElementById('gw'); if (!v || !w) return;
  var c = camFor(v), vw = v.clientWidth, vh = v.clientHeight;
  w.style.transform = 'translate(' + (vw / 2) + 'px,' + (vh * c.cy) + 'px) rotate(' + c.rot + 'deg) scale(' + c.z + ') translate(' + (-c.x) + 'px,' + (-c.y) + 'px)';
  w.style.setProperty('--z', c.z); w.style.setProperty('--rot', c.rot + 'deg');
  var me = document.getElementById('gme'), N = navNow();
  if (me) { var p = N && N.f < 1 ? N.p : null, pos = p || dPos(), ang = p ? p.a : (D4().lastA || -90); me.style.left = pos.x + 'px'; me.style.top = pos.y + 'px'; me.style.setProperty('--h', (ang + 90) + 'deg'); if (p) D4().lastA = p.a; }
  if (N && N.f < 1) {
    var pts = N.n.pts, k = N.p.k, ins = document.getElementById('nins'), dist = document.getElementById('ndist'), eta = document.getElementById('neta'), arr = document.getElementById('narr'), done = document.getElementById('gdone');
    if (done) { var dd = 'M' + pts.slice(0, k).map(function (q) { return q.join(' '); }).join(' L') + ' L' + N.p.x.toFixed(1) + ' ' + N.p.y.toFixed(1); done.setAttribute('d', dd); }
    var nxt = k < pts.length - 1 ? streetOf(pts[k], pts[k + 1]) : null, turn = '';
    if (nxt) { var a1 = [pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]], a2 = [pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]], cr = a1[0] * a2[1] - a1[1] * a2[0]; turn = cr > 0 ? 'direita' : 'esquerda'; }
    var restAll = pLen(pts) * (1 - N.f);
    if (ins) ins.innerHTML = nxt ? 'Vire à <b>' + turn + '</b> na<br><b>' + esc(nxt) + '</b>' : 'Siga em frente pela<br><b>' + esc(streetOf(pts[k - 1], pts[k])) + '</b>';
    if (dist) dist.textContent = km(N.p.rest);
    if (arr) arr.innerHTML = ic(nxt ? (turn === 'direita' ? 'tright' : 'tleft') : 'tup', 40, 3);
    if (eta) { var m = mins(restAll), t = new Date(Date.now() + m * 60000); eta.innerHTML = '<b>' + m + ' min</b> · ' + km(restAll) + ' · chegada ' + hhmm(t); }
  }
}
IC.tright = 'M5 20v-7a4 4 0 0 1 4-4h11M15 4l5 5-5 5';
IC.tleft = 'M19 20v-7a4 4 0 0 0-4-4H4M9 4L4 9l5 5';
IC.tup = 'M12 20V4M5 11l7-7 7 7';
IC.locate = 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3';
IC.minus = 'M5 12h14';
IC.home2 = 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z';

function mapHTML() {
  var d = D4(), T = drvTasks(), N = navNow(), me = dPos(), r = '', pins = '';
  var poly = function (pts) { return pts.map(function (p) { return p.join(','); }).join(' '); };
  if (N && N.f < 1) {
    r += '<polyline points="' + poly(N.n.pts) + '" fill="none" stroke="#1557B0" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><polyline points="' + poly(N.n.pts) + '" fill="none" stroke="#4285F4" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path id="gdone" d="" fill="none" stroke="#9AA0A6" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>';
  } else {
    var prev = me;
    T.forEach(function (t, i) { var pn = pathNodes(prev, t.n).pts; r += '<polyline points="' + poly(pn) + '" fill="none" stroke="' + (i ? '#8AB4F8' : '#1557B0') + '" stroke-width="' + (i ? 9 : 13) + '" stroke-linejoin="round" stroke-linecap="round"' + (i ? ' stroke-dasharray="2 14"' : '') + '/>' + (i ? '' : '<polyline points="' + poly(pn) + '" fill="none" stroke="#4285F4" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>'); prev = t.n; });
    var of = drvOffers()[0];
    if (of && d.on && !T.length) { var sn = storeNode(store(of.storeId)), cn = custNode(of); r += '<polyline points="' + poly(pathNodes(me, sn).pts) + '" fill="none" stroke="#F29900" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round"/><polyline points="' + poly(pathNodes(sn, cn).pts) + '" fill="none" stroke="#F29900" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'; pins += '<span class="gpin st" style="left:' + sn.x + 'px;top:' + sn.y + 'px">' + logoSVG(store(of.storeId), 38) + '</span><span class="gpin cl" style="left:' + cn.x + 'px;top:' + cn.y + 'px"><i>' + ic('home2', 15, 2.4) + '</i></span>'; }
  }
  var seen = {};
  T.forEach(function (t, i) { var k = t.kind + t.n.x + ',' + t.n.y; if (seen[k]) return; seen[k] = 1; pins += t.kind === 'coleta' ? '<span class="gpin st" style="left:' + t.n.x + 'px;top:' + t.n.y + 'px">' + logoSVG(store(t.o.storeId), 38) + '<b>' + (i + 1) + '</b></span>' : '<span class="gpin cl" style="left:' + t.n.x + 'px;top:' + t.n.y + 'px"><i><em>' + (i + 1) + '</em></i></span>'; });
  return '<div class="gv" id="gv"><div class="gw" id="gw"><svg class="gbase" viewBox="0 0 ' + CITY.W + ' ' + CITY.H + '" width="' + CITY.W + '" height="' + CITY.H + '">' + cityInner() + '</svg><svg class="groute" viewBox="0 0 ' + CITY.W + ' ' + CITY.H + '" width="' + CITY.W + '" height="' + CITY.H + '">' + r + '</svg>' + pins + '<span class="gme" id="gme"><span class="gcone"></span><span class="gdot">' + (N && N.f < 1 ? '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3l7 18-7-4-7 4z" fill="#fff"/></svg>' : '') + '</span></span></div></div>';
}

/* ---------- telas do app ---------- */
renderEntregador = function () {
  var d = D4(), N = navNow(), T = drvTasks(), done = drvDoneList(), hoje = done.filter(function (o) { return Date.now() - o.hist[o.hist.length - 1].t < 864e5; }), ganho = hoje.reduce(function (a, o) { return a + feeOf(o); }, 0) + 4200;
  var cur = d.id && ST.orders.find(function (o) { return o.id === d.id; });
  var nav = '<nav class="dnav4">' + [['home', 'Início', 'home'], ['ganhos', 'Ganhos', 'wallet'], ['hist', 'Histórico', 'receipt'], ['perfil', 'Perfil', 'user']].map(function (t) { return '<button class="' + (d.tab === t[0] ? 'on' : '') + '" data-act="d4tab" data-v="' + t[0] + '">' + ic(t[2], 22) + t[1] + '</button>'; }).join('') + '</nav>';
  var body = '';
  if (cur && d.step === 'ok') body = '<div class="d4full"><div class="dok"><div class="dokc" style="background:var(--dc);color:var(--don)">' + ic('check', 56, 3) + '</div><h2>Entrega concluída!</h2><p>#' + cur.num + ' · ' + esc(cur.cliente.n) + '</p><div class="dfee" style="color:' + DRVC + '">+ ' + brl(feeOf(cur)) + '</div><span class="mut2">entrou nos seus ganhos de hoje · total ' + brl(ganho) + '</span>' + (cur.pag.status === 'pago' && /dinheiro/.test(cur.pag.metodo) ? '<div class="d4cash">' + ic('cash', 18) + ' Você recebeu ' + brl(cur.total) + ' em dinheiro. Repasse para a loja no fim do dia.</div>' : '') + '<button class="d4btn" data-act="d4back">' + (drvTasks().length ? 'Ir para a próxima parada' : 'Voltar ao mapa') + '</button></div></div>';
  else if (cur && d.step === 'code') { var code = d.code || '', wrong = code.length === 4 && code !== cur.codigo; body = '<div class="d4full"><div class="dcode"><button class="dlink" data-act="d4back" style="color:' + DRVC + '">' + ic('back', 18) + ' Voltar</button><div class="dcc">' + logoSVG(store(cur.storeId), 44) + '<div><strong>' + esc(cur.cliente.n) + '</strong><span>#' + cur.num + ' · ' + esc(cur.entrega.end) + '</span></div></div><h2>Código de entrega</h2><p>Peça ao cliente os 4 números do link do pedido. Só entregue depois de confirmar.</p><div class="dbox' + (wrong ? ' bad' : '') + '">' + [0, 1, 2, 3].map(function (i) { return '<span class="' + (i === code.length ? 'cur' : '') + '">' + (code[i] || '') + '</span>'; }).join('') + '</div><div class="dhint' + (wrong ? ' bad' : '') + '">' + (wrong ? 'Código não confere. Confira com o cliente.' : 'Na demonstração o código é ' + cur.codigo) + '</div>' + (cur.pag.status !== 'pago' ? '<div class="dcob">' + ic('cash', 18) + ' Receba ' + brl(cur.total) + ' · ' + esc(pagNome(cur.pag.metodo)) + (cur.pag.troco ? ' · troco p/ ' + brl(cur.pag.troco) : '') + '</div>' : '') + '<div class="dkeys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(function (k) { return k ? '<button data-act="key" data-v="' + k + '">' + k + '</button>' : '<span></span>'; }).join('') + '</div></div></div>'; }
  else if (d.tab === 'home') body = homeHTML(d, N, T, ganho);
  else if (d.tab === 'ganhos') body = ganhosHTML(d, done, hoje, ganho);
  else if (d.tab === 'hist') body = '<div class="d4pg"><h1>Histórico</h1>' + (done.length ? done.map(function (o) { var s = store(o.storeId); return '<div class="d4tx"><span class="d4ti">' + logoSVG(s, 36) + '</span><div><b>' + esc(o.cliente.n) + '</b><small>' + esc(s.nome) + ' · ' + esc(o.entrega.bairro) + ' · ' + hhmm(o.hist[o.hist.length - 1].t) + '</small></div><b class="d4p">+' + brl(feeOf(o)) + '</b></div>'; }).join('') : '<div class="d4empty">' + ic('receipt', 40, 1.6) + '<p>As entregas concluídas aparecem aqui.</p></div>') + '</div>';
  else body = perfilHTML(d);
  var showNav = !(cur && d.step) && !(N && N.f < 1);
  return '<div class="dapp"><div class="dphone d4">' + body + (showNav ? nav : '') + '</div></div>' + (d.tab === 'home' && !d.step && !(N) && d.on && !T.length && drvOffers().length ? offerHTML(drvOffers()[0]) : '');
};
VIEWS.entregador = function () { return renderEntregador(); };

function homeHTML(d, N, T, ganho) {
  var h = mapHTML(), top = '';
  if (N && N.f < 1) {
    var t = T.find(function (x) { return x.o.id === N.n.oid && x.kind === N.n.kind; }) || T[0], s = t && store(t.o.storeId);
    return h + '<div class="nban"><span class="narr" id="narr"></span><div><span class="ndist" id="ndist"></span><span class="nins" id="nins"></span></div></div><div class="nbot"><button class="nx" data-act="d4stop" aria-label="Encerrar navegação">' + ic('x', 22, 2.6) + '</button><div style="flex:1;min-width:0"><div class="neta" id="neta"></div><small>' + (t ? (t.kind === 'coleta' ? 'Coleta · ' + esc(s.nome) : 'Entrega · ' + esc(t.o.cliente.n) + ' · ' + esc(t.o.entrega.bairro)) : '') + '</small></div><button class="nskip" data-act="d4skip">Chegar agora</button></div><div class="gctl" style="bottom:110px"><button data-act="d4mute" aria-label="Som">' + ic('bell', 20) + '</button></div>';
  }
  top = '<div class="d4top"><button class="d4av" data-act="d4tab" data-v="perfil">JM</button><button class="d4earn" data-act="d4tab" data-v="ganhos"><small>Hoje</small>' + brl(ganho) + '</button><button class="d4on' + (d.on ? ' on' : '') + '" data-act="d4online">' + ic('power', 16, 2.6) + (d.on ? 'Online' : 'Offline') + '</button></div><div class="gctl"><button data-act="gz" data-v="1" aria-label="Aproximar">' + ic('plus', 20) + '</button><button data-act="gz" data-v="-1" aria-label="Afastar">' + ic('minus', 20) + '</button><button data-act="gfit" aria-label="Centralizar">' + ic('locate', 20) + '</button></div>';
  var sheet = '';
  if (!d.on) sheet = '<div class="d4h"><span class="d4dot off"></span><div><b>Você está offline</b><small>Fique online para receber ofertas das lojas da sua cidade.</small></div></div><button class="d4btn" data-act="d4online">' + ic('power', 18, 2.6) + ' Ficar online</button>';
  else if (d.arr) {
    var o = ST.orders.find(function (x) { return x.id === d.arr.oid; }), s = o && store(o.storeId);
    if (!o) { d.arr = null; return homeHTML(d, N, T, ganho); }
    if (d.arr.kind === 'coleta') sheet = '<div class="d4tag">Você chegou na loja</div><div class="dcc">' + logoSVG(s, 44) + '<div><strong>' + esc(s.nome) + '</strong><span>Pedido #' + o.num + ' · fale o número no balcão</span></div></div><div class="d4items">' + o.itens.map(function (i) { return '<label><input type="checkbox" checked> ' + i.qtd + '× ' + esc(i.n) + (i.obs ? ' <em>(' + esc(i.obs) + ')</em>' : '') + '</label>'; }).join('') + '</div>' + (o.pag.status !== 'pago' ? '<div class="dpay">' + ic('cash', 16) + ' Na entrega: cobrar ' + brl(o.total) + ' · ' + esc(pagNome(o.pag.metodo)) + '</div>' : '<div class="dpay ok">' + ic('check', 16, 3) + ' Pago pelo app · não cobrar</div>') + '<button class="d4btn" data-act="d4pick" data-id="' + o.id + '">Confirmar coleta</button>';
    else sheet = '<div class="d4tag">Você chegou</div><div class="dcc"><span class="d4cav">' + esc(o.cliente.n[0]) + '</span><div><strong>' + esc(o.cliente.n) + '</strong><span>' + esc(o.entrega.end) + ' · ' + esc(o.entrega.bairro) + '</span></div></div>' + (o.entrega.ref ? '<div class="daddr" style="padding:10px"><div><em>Referência: ' + esc(o.entrega.ref) + '</em></div></div>' : '') + (o.pag.status !== 'pago' ? '<div class="dpay">' + ic('cash', 16) + ' Cobrar ' + brl(o.total) + ' · ' + esc(pagNome(o.pag.metodo)) + (o.pag.troco ? ' · troco p/ ' + brl(o.pag.troco) : '') + '</div>' : '<div class="dpay ok">' + ic('check', 16, 3) + ' Já pago · não cobrar</div>') + '<div class="dacts" style="grid-template-columns:1fr 1fr"><button data-act="copy" data-v="' + esc(o.cliente.tel) + '">' + ic('phone', 20) + 'Ligar</button><button data-act="wa">' + waIcon(20) + 'WhatsApp</button></div><button class="d4btn" data-act="d4code" data-id="' + o.id + '">Confirmar entrega com código</button>';
  }
  else if (T.length) {
    var nx = T[0], s2 = store(nx.o.storeId), dist = pLen(pathNodes(dPos(), nx.n).pts), tot = T.reduce(function (a, t) { return a + (t.kind === 'entrega' ? feeOf(t.o) : 0); }, 0);
    sheet = '<div class="d4sum"><span><b>' + T.length + '</b> parada' + (T.length > 1 ? 's' : '') + '</span><span><b>' + brl(tot) + '</b> nesta rota</span><span><b>' + km(dist) + '</b> até a próxima</span></div><div class="d4next"><span class="d4k ' + nx.kind + '">' + (nx.kind === 'coleta' ? ic('store', 18) + ' Coleta' : ic('pin', 18) + ' Entrega') + '</span><div class="dcc">' + (nx.kind === 'coleta' ? logoSVG(s2, 40) : '<span class="d4cav">' + esc(nx.o.cliente.n[0]) + '</span>') + '<div><strong>' + esc(nx.kind === 'coleta' ? s2.nome : nx.o.cliente.n) + '</strong><span>' + esc(nx.kind === 'coleta' ? 'Pedido #' + nx.o.num + ' · ' + streetOf([nx.n.x, nx.n.y], [nx.n.x + 1, nx.n.y]) : nx.o.entrega.end + ' · ' + nx.o.entrega.bairro) + '</span></div><span class="dfee2">' + mins(dist) + ' min</span></div><div class="dacts"><a href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent((nx.kind === 'coleta' ? s2.entrega.retirada.endereco : nx.o.entrega.end) + ', ' + s2.cidade) + '" target="_blank" rel="noopener">' + ic('nav', 20) + 'Maps</a><a href="https://waze.com/ul?q=' + encodeURIComponent((nx.kind === 'coleta' ? s2.entrega.retirada.endereco : nx.o.entrega.end) + ', ' + s2.cidade) + '&navigate=yes" target="_blank" rel="noopener">' + ic('route', 20) + 'Waze</a><button data-act="copy" data-v="' + esc(nx.kind === 'coleta' ? s2.whatsapp : nx.o.cliente.tel) + '">' + ic('phone', 20) + 'Ligar</button><button data-act="wa">' + waIcon(20) + 'Chat</button></div><button class="d4btn" data-act="d4go">' + ic('nav', 18) + (nx.kind === 'coleta' ? ' Ir para a coleta' : ' Iniciar entrega') + '</button></div>' + (T.length > 1 ? '<div class="d4tag" style="margin-top:12px">Depois</div>' + T.slice(1).map(function (t, i) { var s3 = store(t.o.storeId); return '<div class="drow"><span class="dn" style="background:' + (t.kind === 'coleta' ? '#F29900' : '#0B1020') + '">' + (i + 2) + '</span><div style="flex:1;min-width:0"><strong>' + esc(t.kind === 'coleta' ? 'Coletar na ' + s3.nome : t.o.cliente.n) + '</strong><span>' + esc(t.kind === 'coleta' ? 'Pedido #' + t.o.num : t.o.entrega.end + ' · ' + t.o.entrega.bairro) + '</span></div>' + (t.kind === 'entrega' ? '<b>+' + brl(feeOf(t.o)) + '</b>' : '') + '</div>'; }).join('') : '');
  }
  else { var hr = new Date().getHours(), pico = (hr >= 11 && hr < 14) || (hr >= 18 && hr < 21); sheet = '<div class="d4h"><span class="d4dot"></span><div><b>Procurando entregas…</b><small>Você recebe a oferta aqui com som e vibração, mesmo com a tela bloqueada.</small></div></div>' + (pico ? '<div class="d4rush">' + ic('bolt', 18) + '<span><b>Horário de pico</b> · +R$ 2,00 em cada entrega agora</span></div>' : '') + '<div class="d4stats"><div><b>' + ST.stores.filter(function (s) { return s.entrega.local.on && isOpen(s); }).length + '</b><span>lojas abertas</span></div><div><b>4,9 ★</b><span>sua nota</span></div><div><b>98%</b><span>aceitação</span></div></div><button class="d4btn ghost" data-act="d4sim">' + ic('bolt', 18) + ' Simular nova oferta (demonstração)</button>'; }
  return h + top + '<div class="d4sheet"><div class="dgrab"></div>' + sheet + '</div>';
}
function offerHTML(o) {
  var s = store(o.storeId), sn = storeNode(s), cn = custNode(o), d1 = pLen(pathNodes(dPos(), sn).pts), d2 = pLen(pathNodes(sn, cn).pts), off = D4().offer;
  if (!off || off.oid !== o.id) { D4().offer = off = { oid: o.id, t0: Date.now() }; beep('sino'); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} }
  var left = Math.max(0, 30 - Math.floor((Date.now() - off.t0) / 1000));
  return '<div class="d4offer" role="dialog" aria-label="Nova oferta de entrega"><div class="d4oc"><div class="d4oh"><span class="d4ring" style="--p:' + (left / 30 * 100) + '"><b id="oleft">' + left + '</b></span><div><small>Nova entrega</small><b class="d4ov">' + brl(feeOf(o)) + '</b></div><span class="d4kind">' + ic('moto', 16) + ' Moto</span></div><div class="d4om"><span>' + ic('route', 16) + ' ' + km(d1 + d2) + ' no total</span><span>' + ic('clock', 16) + ' ~' + mins(d1 + d2) + ' min</span><span>' + ic('box', 16) + ' ' + o.itens.reduce(function (a, i) { return a + i.qtd; }, 0) + ' item(ns)</span></div><div class="d4tl"><div><i class="a"></i><span><small>Coleta · a ' + km(d1) + ' de você</small><b>' + esc(s.nome) + '</b><em>' + esc(s.entrega.retirada.endereco) + '</em></span></div><div><i class="b"></i><span><small>Entrega</small><b>' + esc(o.entrega.bairro) + '</b><em>Endereço completo aparece depois de aceitar</em></span></div></div>' + (o.pag.status !== 'pago' ? '<div class="dpay">' + ic('cash', 16) + ' Cliente paga na entrega (' + esc(pagNome(o.pag.metodo)) + ')</div>' : '<div class="dpay ok">' + ic('check', 16, 3) + ' Já pago pelo app</div>') + '<div class="d4ob"><button class="d4no" data-act="d4decl" data-id="' + o.id + '">Recusar</button><button class="d4yes" data-act="d4acc" data-id="' + o.id + '">Aceitar</button></div></div></div>';
}
function ganhosHTML(d, done, hoje, ganho) {
  var cash = done.filter(function (o) { return o.pag.metodo === 'dinheiro'; }).reduce(function (a, o) { return a + o.total; }, 0) + 8580, wk = [3800, 6200, 5100, 7400, 9300, 11800, ganho], mx = Math.max.apply(null, wk);
  var lojas = ST.stores.filter(function (s) { return s.entrega.local.on; }).slice(0, 4);
  return '<div class="d4pg"><div class="d4hero"><span class="d4lvl">' + ic('star', 14) + ' Nível Ouro</span><small>Seus ganhos hoje</small><b>' + brl(ganho) + '</b><div class="d4hk"><span><b>' + (hoje.length + 7) + '</b>entregas</span><span><b>' + ((hoje.length + 7) * 2.3).toFixed(1).replace('.', ',') + ' km</b>rodados</span><span><b>5h12</b>online</span></div><span class="d4moto">' + ic('moto', 70, 1.4) + '</span></div><h2 class="dh2">Esta semana · ' + brl(wk.reduce(function (a, b) { return a + b; }, 0)) + '</h2><div class="dbars">' + wk.map(function (v, i) { return '<div><i style="height:' + Math.round(v / mx * 100) + '%;' + (i === 6 ? 'background:' + DRVC : '') + '"></i><span>' + ['Sex', 'Sáb', 'Dom', 'Seg', 'Ter', 'Qua', 'Hoje'][i] + '</span></div>'; }).join('') + '</div>' +
    '<div class="d4cashc">' + ic('cash', 22) + '<div><b>Dinheiro em mãos: ' + brl(cash) + '</b><small>Recebido de clientes que pagaram em dinheiro. Repasse para cada loja no fim do turno.</small></div></div>' +
    '<h2 class="dh2">Quem te paga</h2>' + lojas.map(function (s, i) { var v = [4700, 2900, 1800, 1200][i] || 900; return '<div class="d4tx"><span class="d4ti">' + logoSVG(s, 36) + '</span><div><b>' + esc(s.nome) + '</b><small>' + ['Pix toda sexta', 'Pix no fim do dia', 'Pix toda segunda', 'Dinheiro no fim do turno'][i % 4] + ' · ' + brl(Math.max(500, (s.entrega.local.bairros[0] || {}).taxa || 500)) + ' por entrega</small></div><b class="d4p">' + brl(v) + '</b></div>'; }).join('') +
    '<h2 class="dh2">Últimas entregas</h2>' + (done.slice(0, 6).map(function (o) { return '<div class="d4tx"><span class="d4ti up">' + ic('check', 16, 3) + '</span><div><b>' + esc(store(o.storeId).nome) + '</b><small>' + esc(o.entrega.bairro) + ' · ' + hhmm(o.hist[o.hist.length - 1].t) + '</small></div><b class="d4p">+' + brl(feeOf(o)) + '</b></div>'; }).join('') || '<p class="mut2">Nenhuma entrega concluída hoje ainda.</p>') + '</div>';
}
function perfilHTML(d) {
  return '<div class="d4pg"><div class="d4prof"><span class="dav" style="width:72px;height:72px;font-size:24px">JM</span><div><b>João Motoca</b><small>★ 4,9 · 1.284 entregas · desde mar/2025</small></div></div>' +
    '<div class="d4box"><div class="d4row"><span>Veículo</span><b>Honda CG 160 · PQX-2B41</b></div><div class="d4row"><span>CNH</span><b style="color:' + DRVC + '">Verificada ✓</b></div><div class="d4row"><span>Chave Pix</span><b>(75) 99812-4411</b></div><div class="d4row"><span>Cidade</span><b>' + esc(store().cidade) + '</b></div></div>' +
    '<h2 class="dh2">Como você recebe as entregas</h2><div class="d4how"><div><i>1</i><span><b>A loja chama</b>Quando o pedido fica pronto, a oferta chega aqui com som. Você tem 30 segundos para aceitar.</span></div><div><i>2</i><span><b>Você coleta</b>Fala o número do pedido no balcão e confirma a coleta. O cliente já vê você a caminho.</span></div><div><i>3</i><span><b>Entrega com código</b>O cliente diz 4 números. Sem código certo, a entrega não fecha. Isso evita golpe e confusão.</span></div><div><i>4</i><span><b>Recebe da loja</b>Cada loja paga o valor combinado por entrega via Pix, por dia ou por semana. Tudo fica registrado aqui.</span></div></div>' +
    '<h2 class="dh2">Lojas que trabalham com você</h2>' + ST.stores.filter(function (s) { return s.entrega.local.on; }).slice(0, 5).map(function (s) { return '<div class="d4tx"><span class="d4ti">' + logoSVG(s, 36) + '</span><div><b>' + esc(s.nome) + '</b><small>' + esc(s.cidade) + '</small></div><span class="pill ok">Ativa</span></div>'; }).join('') + '<button class="d4btn ghost" data-act="d4link" style="margin-top:10px">' + ic('copy', 18) + ' Copiar meu link de convite para lojas</button></div>';
}

/* ---------- mapa pequeno no acompanhamento do cliente ---------- */
function miniRoute(o) {
  var s = store(o.storeId), a = storeNode(s), b = custNode(o), pts = pathNodes(a, b).pts, N = navNow(), f;
  if (N && N.n.oid === o.id && N.n.kind === 'entrega') f = N.f; else f = Math.min(.92, ((Date.now() - (o.coletadoEm || o.hist[o.hist.length - 1].t)) / 1000) / 240 + .05);
  var p = pAt(pts, f), x0 = Math.min(a.x, b.x) - 90, y0 = Math.min(a.y, b.y) - 90, w = Math.abs(a.x - b.x) + 180, h = Math.abs(a.y - b.y) + 180, side = Math.max(w, h * 1.6);
  var poly = pts.map(function (q) { return q.join(','); }).join(' ');
  return '<div class="map mroute" style="height:240px"><svg viewBox="' + (x0 + w / 2 - side / 2) + ' ' + (y0 + h / 2 - side / 3.2) + ' ' + side + ' ' + (side / 1.6) + '" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">' + cityInner() + '<polyline points="' + poly + '" fill="none" stroke="#1557B0" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><polyline points="' + poly + '" fill="none" stroke="#4285F4" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + b.x + '" cy="' + b.y + '" r="14" fill="#EA4335" stroke="#fff" stroke-width="4"/><circle cx="' + a.x + '" cy="' + a.y + '" r="12" fill="#0B1020" stroke="#fff" stroke-width="4"/><g transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')"><circle r="20" fill="' + drvHex(s) + '" stroke="#fff" stroke-width="5"/><path d="M-9 4h4l3-6h6l3 6h3M-6 7a3 3 0 1 0 .1 0M9 7a3 3 0 1 0 .1 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></svg><span class="mrl">' + ic('moto', 16) + ' João está a ' + km(pLen(pts) * (1 - f)) + ' · ~' + mins(pLen(pts) * (1 - f)) + ' min</span></div>';
}
var _rp4 = renderPedido;
renderPedido = function () { var h = _rp4(), o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (o && o.etapa === 3 && o.entrega.tipo === 'local' && !o.entrega.mesa) h = h.replace(/<div class="map" style="height:220px">[\s\S]*?<\/div><div style="text-align:center">/, miniRoute(o) + '<div style="text-align:center">'); if (o && o.etapa === 2 && o.drv === 'jm' && o.entrega.tipo === 'local') h = h.replace('<div class="bx">', '<div class="bx" style="flex-direction:row;align-items:center;gap:12px"><span class="dav" style="flex:none">JM</span><div><b>João está indo buscar seu pedido</b><div style="color:var(--mt);font-size:14px">Honda CG 160 · PQX-2B41 · ★ 4,9</div></div></div><div class="bx">'); return h; };
VIEWS.pedido = function () { return renderPedido(); };
var _oc4 = orderCard;
orderCard = function (o, s) { var h = _oc4(o, s); if (o.entrega.tipo === 'local' && o.drv === 'jm' && o.etapa === 2) h = h.replace('<span class="oc-tags">', '<span class="oc-tags"><span class="pill" style="background:#E3F6EC;color:#0E7A55">' + ic('moto', 13) + ' João indo coletar</span>'); else if (o.entrega.tipo === 'local' && !o.entrega.mesa && o.etapa === 2 && !o.cancelado) h = h.replace('<span class="oc-tags">', '<span class="oc-tags"><span class="pill gray">' + ic('moto', 13) + ' Chamando entregador…</span>'); return h; };

/* ---------- ações ---------- */
function startNav(t) { var d = D4(), from = dPos(), pts = pathNodes(from, t.n).pts, L = pLen(pts); d.nav = { oid: t.o.id, kind: t.kind, pts: pts, t0: Date.now(), dur: Math.max(7000, Math.min(22000, L * 9)), to: { i: t.n.i, j: t.n.j } }; d.cam = null; d.arr = null; }
function arrive() { var d = D4(), n = d.nav; if (!n) return; d.pos = { i: n.to.i, j: n.to.j }; d.arr = { oid: n.oid, kind: n.kind }; d.nav = null; beep('campainha'); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} }
Object.assign(ACT, {
  d4tab: function (v) { var d = D4(); d.tab = v.v; d.step = null; d.id = null; window.scrollTo(0, 0); },
  d4online: function () { var d = D4(); d.on = !d.on; toast(d.on ? 'Você está online' : 'Você está offline'); },
  d4sim: function () { var lojas = ST.stores.filter(function (s) { return s.entrega.local.on && s.prods.some(function (p) { return p.img.indexOf('img/') === 0; }); }), s = lojas[Math.floor(Math.random() * lojas.length)], b = s.entrega.local.bairros[Math.floor(Math.random() * s.entrega.local.bairros.length)], p = s.prods.find(function (x) { return x.ativo !== false; });
    var o = newOrderFrom(s, [{ pid: p.id, n: p.n, img: p.img, qtd: 1 + Math.floor(Math.random() * 2), preco: p.promo || p.preco, extra: 0, ops: [], obs: '' }], { nome: ['Marcos Vinícius', 'Aline Freitas', 'Joana Prado', 'Diego Lima', 'Rita Moura'][Math.floor(Math.random() * 5)], tel: '(75) 9' + (8000 + Math.floor(Math.random() * 1999)) + '-' + (1000 + Math.floor(Math.random() * 8999)), entrega: { tipo: 'local', bairro: b.n, end: ['Rua do Sol, 14', 'Av. Brasil, 320', 'Travessa São José, 7', 'Rua das Palmeiras, 41'][Math.floor(Math.random() * 4)], ref: ['Portão verde', 'Ao lado da padaria', 'Casa de esquina', 'Prédio azul, ap. 201'][Math.floor(Math.random() * 4)], tempo: b.tempo }, frete: b.taxa, pag: Math.random() < .5 ? 'pix' : 'dinheiro' });
    while (o.etapa < 2) advance(o); D4().offer = null; },
  d4acc: function (x) { var o = ST.orders.find(function (q) { return q.id === x.id; }); o.drv = 'jm'; o.hist.push({ t: Date.now(), s: 'Entregador a caminho da loja' }); D4().offer = null; save(); toast('Entrega aceita! Vá até a ' + store(o.storeId).nome); },
  d4decl: function (x) { D4().decl[x.id] = 1; D4().offer = null; toast('Oferta recusada'); },
  d4go: function () { var T = drvTasks(); if (T[0]) { startNav(T[0]); D4().started = true; } },
  d4stop: function () { D4().nav = null; },
  d4skip: function () { arrive(); },
  d4mute: function () { toast('Instruções por voz ligadas (simulação)'); },
  d4pick: function (x) { var o = ST.orders.find(function (q) { return q.id === x.id; }); o.coletadoEm = Date.now(); advance(o); D4().arr = null; save(); toast('Coleta confirmada · cliente avisado que saiu para entrega'); var T = drvTasks(); if (T[0]) startNav(T[0]); },
  d4code: function (x) { var d = D4(); d.id = x.id; d.step = 'code'; d.code = ''; d.arr = null; },
  d4back: function () { var d = D4(); if (d.step === 'code' && !d.arr && d.id) { var o = ST.orders.find(function (q) { return q.id === d.id; }); if (o && o.etapa === 3) d.arr = { oid: o.id, kind: 'entrega' }; } d.step = null; d.id = null; d.code = ''; },
  d4link: function () { copyTxt('https://minhavit.com.br/entregador/joao-motoca', 'Link de convite copiado'); },
  gz: function (x) { var d = D4(), c = camFor(document.getElementById('gv')); d.cam = { x: c.x, y: c.y, z: Math.max(.35, Math.min(2.4, c.z * (+x.v > 0 ? 1.35 : 1 / 1.35))), rot: 0, cy: c.cy, free: true }; },
  gfit: function () { D4().cam = null; },
  key: function (x) { var dv = D4(), o = ST.orders.find(function (q) { return q.id === dv.id; }); if (!o) return; if (x.v === '⌫') { dv.code = (dv.code || '').slice(0, -1); return; } if ((dv.code || '').length >= 4) dv.code = ''; dv.code = (dv.code || '') + x.v; if (dv.code === o.codigo) { if (o.pag.status !== 'pago') o.pag.status = 'pago'; advance(o); dv.step = 'ok'; save(); } }
});
/* arrastar o mapa com o dedo */
(function () {
  var st = null;
  document.addEventListener('pointerdown', function (e) { var v = e.target.closest && e.target.closest('#gv'); if (!v || navNow()) return; var c = camFor(v); st = { x: e.clientX, y: e.clientY, c: { x: c.x, y: c.y, z: c.z, rot: 0, cy: c.cy, free: true } }; });
  document.addEventListener('pointermove', function (e) { if (!st) return; var dx = e.clientX - st.x, dy = e.clientY - st.y; if (Math.abs(dx) + Math.abs(dy) < 4) return; D4().cam = { x: st.c.x - dx / st.c.z, y: st.c.y - dy / st.c.z, z: st.c.z, rot: 0, cy: st.c.cy, free: true }; applyCam(); });
  document.addEventListener('pointerup', function () { st = null; });
  document.addEventListener('wheel', function (e) { var v = e.target.closest && e.target.closest('#gv'); if (!v || navNow()) return; e.preventDefault(); var c = camFor(v); D4().cam = { x: c.x, y: c.y, z: Math.max(.35, Math.min(2.4, c.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12))), rot: 0, cy: c.cy, free: true }; applyCam(); }, { passive: false });
})();
/* relógio da navegação e da oferta */
setInterval(function () {
  if (view() !== 'entregador') return; var d = D4(), N = navNow();
  if (N) { if (N.f >= 1) { arrive(); render(); } else applyCam(); }
  if (d.offer) { var left = Math.max(0, 30 - Math.floor((Date.now() - d.offer.t0) / 1000)), el = document.getElementById('oleft'); if (el) { el.textContent = left; el.parentNode.style.setProperty('--p', left / 30 * 100); } if (left <= 0) { d.decl[d.offer.oid] = 1; d.offer = null; toast('Oferta expirou'); render(); } }
}, 120);
var _render4 = render;
render = function () { _render4(); document.body.classList.toggle('v-drv', view() === 'entregador'); applyCam(); };
window.addEventListener('resize', applyCam);
render();
window.addEventListener('hashchange', function () { setTimeout(function () { document.body.classList.toggle('v-drv', view() === 'entregador'); applyCam(); }, 0); });
