/* MINHAVIT · aba Mesas: gera uma mesa por vez e mostra só o QR dela (carrega rápido) */
(function () {
  if (window.MV_MODE !== 'painel') return;
  IC.qr = IC.qr || 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2';
  function url(s, n) { return location.origin + '/loja/' + s.slug + '?mesa=' + n; }
  function qr(s, n, sz) { return window.MV_REAL ? '<img class="mesqr" src="/api/app/qr?d=' + encodeURIComponent(url(s, n)) + '" width="' + sz + '" height="' + sz + '" alt="QR Code da Mesa ' + n + '">' : qrSVG(n * 7 + 3).replace('width="210" height="210"', 'width="' + sz + '" height="' + sz + '"'); }
  function M(s) { var R = recOf(s); R.mesa = R.mesa || { on: false, qtd: 0 }; if (R.mesa.qtd == null) R.mesa.qtd = 0; return R.mesa; }
  function card(s, n) {
    return '<div style="border:2px solid #111;border-radius:18px;padding:18px;text-align:center;width:300px;margin:0 auto;break-inside:avoid;page-break-inside:avoid"><div style="font-size:20px;font-weight:800">' + esc(s.nome) + '</div><img src="/api/app/qr?d=' + encodeURIComponent(url(s, n)) + '" style="width:100%;display:block;margin:8px 0"><div style="font-size:34px;font-weight:900">Mesa ' + n + '</div><div style="font-size:14px">Aponte a câmera e peça por aqui</div></div>';
  }
  function printCards(s, list) {
    var w = window.open('', '_blank'); if (!w) { toast('Permita abrir janelas para imprimir'); return; }
    w.document.write('<html><head><title>QR das mesas · ' + esc(s.nome) + '</title><style>body{font-family:system-ui,sans-serif;margin:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}@media print{.g{grid-template-columns:repeat(2,1fr)}}</style></head><body><div class="g">' + list.map(function (n) { return card(s, n); }).join('') + '</div><script>var im=document.images,c=0;function go(){setTimeout(function(){print()},300)}if(!im.length)go();for(var i=0;i<im.length;i++){if(im[i].complete){if(++c===im.length)go()}else im[i].onload=im[i].onerror=function(){if(++c===im.length)go()}}<\/script></body></html>');
    w.document.close();
  }
  function pMesas(s) {
    var m = M(s), n = m.qtd, sel = UI.mesaSel && UI.mesaSel <= n ? UI.mesaSel : n;
    var head = '<button class="btn sm" data-act="tab" data-v="recursos" style="align-self:flex-start">← Recursos</button><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px"><div><h2 style="font-size:22px;margin:0">Mesas</h2><div class="mut" style="font-size:14px">O cliente aponta a câmera para o QR da mesa, pede e o pedido chega aqui com o número dela.</div></div><button class="sw' + (m.on ? ' on' : '') + '" data-act="recsw" data-v="mesa" aria-label="Pedido na mesa"></button></div>';
    if (!m.on) return head + '<section class="card mesoff"><span class="eic" style="background:#E3F6EC;color:var(--ok)">' + ic('qr', 26) + '</span><b>Pedido na mesa está desligado</b><p class="mut" style="margin:0">Ligue para gerar o QR Code de cada mesa.</p><button class="btn p" data-act="recsw" data-v="mesa">Ligar pedido na mesa</button></section>';
    var chips = n ? '<div class="meschips">' + Array.from({ length: n }, function (_, i) { var k = i + 1; return '<button class="' + (k === sel ? 'on' : '') + '" data-act="messel" data-v="' + k + '"><small>Mesa</small>' + k + '</button>'; }).join('') + '</div>' : '';
    var view = n ? '<section class="card mesview"><div class="mesqrw">' + qr(s, sel, 220) + '</div><div class="mesinfo"><span class="pill ok">' + ic('check', 13, 3) + ' Pronta</span><h3>Mesa ' + sel + '</h3><p class="mut">Imprima e cole na mesa. Abra a comanda na tela da equipe antes de receber pedidos.</p><div class="mesacts"><button class="btn p" data-act="mesprint1" data-v="' + sel + '">' + ic('print', 17) + ' Imprimir esta mesa</button><button class="btn" data-act="mesatest" data-v="' + sel + '">Testar</button><button class="btn" data-act="copy" data-v="' + esc(url(s, sel)) + '">' + ic('copy', 15) + ' Copiar link</button></div>' + (sel === n ? '<button class="lnk" data-act="mesdel" style="color:var(--bad);align-self:flex-start">Remover a Mesa ' + n + '</button>' : '') + '</div></section>'
      : '<section class="card mesoff"><span class="eic" style="background:#E3F6EC;color:var(--ok)">' + ic('qr', 26) + '</span><b>Nenhuma mesa ainda</b><p class="mut" style="margin:0">Toque em “Gerar mesa” e o QR da Mesa 1 aparece na hora.</p></section>';
    var bar = '<div class="mesbar"><button class="btn p" data-act="mesadd">' + ic('plus', 18) + ' Gerar mesa ' + (n + 1) + '</button>' + (n > 1 ? '<button class="btn" data-act="mesprintall">' + ic('print', 17) + ' Imprimir todas (' + n + ')</button>' : '') + '</div>';
    return head + (window.MV_REAL ? '<a class="btn" href="/equipe?loja=' + encodeURIComponent(String(s.id).replace(/^s/, '')) + '#comandas">Abrir comandas da equipe</a>' : '') + bar + view + (n ? '<h3 style="margin:4px 0 0;font-size:16px">Suas mesas <span class="mut" style="font-weight:500">· ' + n + '</span></h3>' + chips : '');
  }
  if (typeof XT !== 'undefined') XT.mesas = pMesas;
  Object.assign(ACT, {
    mesadd: function () { var s = store(), m = M(s); if (m.qtd >= 99) { toast('Limite de 99 mesas'); return; } m.qtd++; UI.mesaSel = m.qtd; save(); toast('Mesa ' + m.qtd + ' criada'); },
    messel: function (d) { UI.mesaSel = +d.v; },
    mesdel: function () { var s = store(), m = M(s); if (!m.qtd || !confirm('Remover a Mesa ' + m.qtd + '? O QR dela para de funcionar.')) return; m.qtd--; UI.mesaSel = m.qtd; save(); },
    mesprint1: function (d) { printCards(store(), [+d.v]); return 'nav'; },
    mesprintall: function () { var s = store(); printCards(s, Array.from({ length: M(s).qtd }, function (_, i) { return i + 1; })); return 'nav'; },
    mesatest: function (d) { window.open(url(store(), d.v), '_blank'); return 'nav'; },
    mesaprint: function () { ACT.mesprintall(); return 'nav'; }
  });
  /* Recursos: o cartão das mesas vira um atalho para a aba (sem carregar dezenas de QR) */
  var _pr = pRecursos;
  pRecursos = function (s) {
    var h = _pr(s), m = M(s);
    return h.replace(/(Pedido na mesa \(QR Code\)[\s\S]*?<div class="ebody">)[\s\S]*?(<\/div><\/section>)/, '$1<div class="row" style="justify-content:space-between;gap:10px"><span class="mut" style="font-size:14px">' + (m.qtd ? m.qtd + (m.qtd > 1 ? ' mesas com QR pronto' : ' mesa com QR pronto') : 'Nenhuma mesa ainda') + '</span><button class="btn p" data-act="tab" data-v="mesas">' + ic('qr', 17) + ' Abrir Mesas</button></div>$2');
  };
  /* Menu: atalho para Mesas nas lojas de comida */
  var _pm = pMenu;
  pMenu = function (s) {
    var h = _pm(s); if (s.tipo !== 'comida') return h;
    return h.replace('<div class="mlist">', '<div class="mlist"><button data-act="tab" data-v="mesas"><span class="eic" style="background:#E3F6EC;color:var(--ok)">' + ic('qr', 22) + '</span><span><b>Mesas e QR Code</b><small>' + (M(s).on ? M(s).qtd + ' mesas' : 'Desligado') + '</small></span>' + ic('back', 18) + '</button>');
  };
  /* barra de baixo: Mesas fica marcada como Recursos */
  var _rp = renderPainel;
  renderPainel = function () { var h = _rp(); return UI.tab === 'mesas' ? h.replace('<button class="" data-act="tab" data-v="recursos">', '<button class="on" data-act="tab" data-v="recursos">') : h; };
})();
