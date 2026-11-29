/* MINHAVIT v5 — app do entregador com a cara da loja:
   modelo Padrão azul e branco (Essencial) e 10 modelos personalizáveis (Profissional) */
var DTH = {
  padrao: { n: 'Padrão MINHAVIT', d: 'Azul e branco, limpo e claro', dc: '#1D4ED8', dc2: '#1E3A8A', hd: '#0B1B4D', bg: '#F3F6FD', sf: '#FFFFFF', tx: '#0B1020', mt: '#5B6478', ln: '#E3E8F3', map: 'claro', free: 1 },
  verde: { n: 'Verde Turbo', d: 'Verde de entrega, cara de app grande', dc: '#0E9F6E', dc2: '#0E7A55', hd: '#0B1020', bg: '#F4F6FB', sf: '#FFFFFF', tx: '#0B1020', mt: '#5B6478', ln: '#E3E7F0', map: 'claro' },
  noite: { n: 'Noite Neon', d: 'Tudo escuro com ciano. Ótimo para entregas à noite', dc: '#22D3EE', dc2: '#0E7490', hd: '#000000', bg: '#0B1020', sf: '#141A2E', tx: '#E8ECF7', mt: '#8A93A8', ln: '#263052', map: 'escuro' },
  brasa: { n: 'Brasa', d: 'Vermelho forte. Hamburgueria, churrasco', dc: '#E11D48', dc2: '#9F1239', hd: '#1A0B0F', bg: '#FFF5F6', sf: '#FFFFFF', tx: '#1A0B0F', mt: '#6B5257', ln: '#F3DDE1', map: 'claro' },
  lima: { n: 'Lima', d: 'Verde-limão com preto, moderno', dc: '#B8F33A', dc2: '#3F6212', hd: '#0B0B0B', bg: '#F4F5F0', sf: '#FFFFFF', tx: '#0B0B0B', mt: '#5D6152', ln: '#E4E7DA', map: 'cinza' },
  laranja: { n: 'Express', d: 'Laranja e preto, cheio de energia', dc: '#F97316', dc2: '#C2410C', hd: '#111111', bg: '#FFF7F0', sf: '#FFFFFF', tx: '#111111', mt: '#6B5A4D', ln: '#F3E3D6', map: 'claro' },
  roxo: { n: 'Açaí', d: 'Roxo intenso. Açaí, doces, delivery noturno', dc: '#7C3AED', dc2: '#5B21B6', hd: '#1E0B3B', bg: '#F7F3FF', sf: '#FFFFFF', tx: '#1E0B3B', mt: '#62577A', ln: '#E7DFF7', map: 'claro' },
  rosa: { n: 'Rosa Doce', d: 'Rosa e branco. Confeitaria, presentes', dc: '#EC4899', dc2: '#BE185D', hd: '#3B0A24', bg: '#FFF5FA', sf: '#FFFFFF', tx: '#3B0A24', mt: '#7A5468', ln: '#F7DCEA', map: 'claro' },
  grafite: { n: 'Grafite Premium', d: 'Preto e dourado, mapa em cinza', dc: '#D4AF37', dc2: '#8A6D12', hd: '#0A0A0A', bg: '#121212', sf: '#1C1C1C', tx: '#F2EEE3', mt: '#9C978A', ln: '#2E2E2E', map: 'escuro' },
  oceano: { n: 'Oceano', d: 'Azul-petróleo e areia, tranquilo', dc: '#0891B2', dc2: '#155E75', hd: '#082F3A', bg: '#F0FAFC', sf: '#FFFFFF', tx: '#082F3A', mt: '#4F6E77', ln: '#D6EDF2', map: 'claro' },
  loja: { n: 'Cores da loja', d: 'Usa a paleta e o logo da sua loja automaticamente', map: 'claro' }
};
function isPro(s) { return s && s.plano === 'Profissional'; }
function drvKey(s) { var k = s && s.drvTheme; return isPro(s) && k && DTH[k] ? k : 'padrao'; }
function drvT(s, k) {
  k = k || drvKey(s); var t = Object.assign({}, DTH[k]);
  if (k === 'loja') { var P = s.pal, dark = lum(P.bg) < .3; t = Object.assign(t, { dc: P.p, dc2: 'color-mix(in srgb,' + P.p + ' 70%,#000)', hd: dark ? '#000' : P.tx, bg: dark ? P.bg : 'color-mix(in srgb,' + P.p + ' 6%,#fff)', sf: dark ? 'color-mix(in srgb,' + P.bg + ' 85%,#fff)' : '#FFFFFF', tx: dark ? P.tx : '#0B1020', mt: dark ? 'color-mix(in srgb,' + P.tx + ' 60%,transparent)' : '#5B6478', ln: dark ? 'color-mix(in srgb,' + P.tx + ' 18%,transparent)' : '#E3E7F0', map: dark ? 'escuro' : 'claro' }); }
  t.on = onc(/^#/.test(t.dc) ? t.dc : '#000000'); t.ct = /^#/.test(t.dc) && lum(t.dc) > .5 ? t.dc2 : t.dc; if (t.map === 'escuro' && /^#/.test(t.dc) && lum(t.dc) > .3) t.ct = t.dc;
  return t;
}
function drvVars(s, k) { var t = drvT(s, k); return '--dc:' + t.dc + ';--dc2:' + t.dc2 + ';--don:' + t.on + ';--dct:' + t.ct + ';--dhd:' + t.hd + ';--dbg:' + t.bg + ';--dsf:' + t.sf + ';--dtx:' + t.tx + ';--dmt:' + t.mt + ';--dln:' + t.ln + ';--dsoft:color-mix(in srgb,' + t.dc + ' 16%,' + t.sf + ');--dhero:' + (t.map === 'escuro' ? t.sf : t.dc) + ';--dheroon:' + (t.map === 'escuro' ? t.tx : t.on); }
function drvHex(s) { var t = drvT(s); return /^#/.test(t.dc) ? t.dc : s.pal.p; }

var _re5 = renderEntregador;
renderEntregador = function () {
  var s = store(), k = drvKey(s), t = drvT(s), h = _re5(), v = drvVars(s);
  h = h.replace('<div class="dphone d4">', '<div class="dphone d4 dt-' + k + ' map-' + t.map + '" style="' + v + '">').replace('<div class="d4offer"', '<div class="d4offer map-' + t.map + '" style="' + v + '"');
  h = h.replace('<button class="d4earn"', '<span class="d4brand">' + logoSVG(s, 26) + '</span><button class="d4earn"');
  return h;
};
VIEWS.entregador = function () { return renderEntregador(); };

/* miniatura do app (celular) para escolher o modelo */
function drvMini(s, k) {
  var t = drvT(s, k), v = drvVars(s, k);
  return '<div class="dmini map-' + t.map + '" style="' + v + '"><div class="dmm"><svg viewBox="420 300 300 260" preserveAspectRatio="xMidYMid slice">' + cityInner() + '<polyline points="470,330 470,470 640,470" fill="none" stroke="#4285F4" stroke-width="12" stroke-linecap="round"/></svg><span class="dmp"></span><span class="dmt"><i></i><b></b><em></em></span></div><div class="dms"><i></i><i class="s"></i><b></b></div><div class="dmn"><i class="on"></i><i></i><i></i><i></i></div></div>';
}
var _pEnt5 = pEntregas;
pEntregas = function (s) {
  var h = _pEnt5(s), pro = isPro(s), cur = drvKey(s), keys = Object.keys(DTH);
  var card = '<section class="card ecard" id="drvthemes"><div class="ehead"><span class="eic" style="background:#0B1020;color:#FFB020">' + ic('moto', 24) + '</span><div class="etx"><h3>App do entregador</h3><p>Seu motoboy usa um app com a cara da sua loja: cores, logo e mapa.</p></div><a class="btn sm" href="#entregador">Abrir</a></div><div class="ebody">' +
    '<div class="dplan ' + (pro ? 'pro' : '') + '">' + (pro ? ic('star', 18) + '<span><b>Plano Profissional</b> · escolha entre ' + (keys.length - 1) + ' modelos e mude quando quiser.</span>' : ic('lock', 18) + '<span><b>Seu plano: ' + esc(s.plano) + '</b> · o app usa o modelo Padrão azul e branco. Os outros ' + (keys.length - 1) + ' modelos são do plano Profissional.</span><button class="btn sm p" data-act="gopro">Ver Profissional</button>') + '</div>' +
    '<div class="dthg">' + keys.map(function (k) { var lock = !pro && !DTH[k].free, on = cur === k; return '<button class="dth' + (on ? ' on' : '') + (lock ? ' lock' : '') + '" data-act="drvth" data-v="' + k + '">' + drvMini(s, k) + '<span class="dtn">' + esc(DTH[k].n) + (on ? ' ' + ic('check', 14, 3) : '') + (lock ? ' ' + ic('lock', 13) : '') + '</span><span class="dtd">' + esc(DTH[k].d) + '</span>' + (DTH[k].free ? '<span class="pill blue" style="align-self:flex-start;font-size:10.5px">Essencial e Profissional</span>' : '<span class="pill" style="align-self:flex-start;font-size:10.5px;background:#FFF2D6;color:#8A5200">Profissional</span>') + '</button>'; }).join('') + '</div></div></section>';
  return h.replace(/<a class="ebanner" href="#entregador">[\s\S]*?<\/a>/, '') + card;
};
IC.lock = IC.lock || 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4';
Object.assign(ACT, {
  drvth: function (d) { var s = store(); if (!isPro(s) && !DTH[d.v].free) { UI.upsell = d.v; return; } s.drvTheme = d.v; save(); toast('App do entregador: modelo ' + DTH[d.v].n); },
  gopro: function () { UI.upsell = UI.upsell || 'verde'; },
  upclose: function () { UI.upsell = null; },
  upok: function () { var s = store(), k = UI.upsell; s.plano = 'Profissional'; if (k && DTH[k]) s.drvTheme = k; UI.upsell = null; save(); toast('Plano Profissional ativado (simulação) · modelo ' + DTH[s.drvTheme || 'padrao'].n); }
});
function upsellHTML() {
  var s = store(), k = UI.upsell;
  return '<div class="scrim" data-act="upclose"><div class="ups" data-stop="1" role="dialog" aria-label="Plano Profissional"><button class="x" data-act="upclose" aria-label="Fechar">' + ic('x', 20) + '</button><div class="upsh">' + drvMini(s, k) + drvMini(s, 'padrao') + '</div><h2>Deixe o app do entregador com a cara da sua loja</h2><p class="mut">O modelo <b>' + esc(DTH[k].n) + '</b> e mais ' + (Object.keys(DTH).length - 2) + ' modelos fazem parte do plano Profissional.</p><ul class="upl"><li>' + ic('check', 16, 3) + ' 10 modelos de app do entregador</li><li>' + ic('check', 16, 3) + ' Envio para todo o Brasil com etiqueta</li><li>' + ic('check', 16, 3) + ' Relatórios e pedido na mesa (QR Code)</li><li>' + ic('check', 16, 3) + ' Domínio próprio e funcionários</li></ul><div class="row" style="justify-content:space-between;align-items:center"><span><b style="font-size:24px">R$ 89</b><span class="mut">/mês</span></span><button class="btn p" data-act="upok">Assinar Profissional</button></div><small class="mut" style="text-align:center">Demonstração: nenhuma cobrança é feita.</small></div></div>';
}
var _rp5 = renderPainel;
renderPainel = function () { return _rp5() + (UI.upsell ? upsellHTML() : ''); };
VIEWS.painel = function () { return renderPainel(); };
render();
