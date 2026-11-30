/* MINHAVIT · app do entregador de verdade (painel real): link secreto, modelo e envio pelo WhatsApp */
/* miniatura nova: igual ao app de verdade (topo, resumo, pedido e botão) */
if (typeof drvMini === 'function') drvMini = function (s, k) {
  var t = drvT(s, k), v = drvVars(s, k);
  return '<div class="dmx" style="' + v + '"><div class="dmxh"><i class="lg"></i><b></b><i class="r"></i><div class="dmxs"><i></i><i></i><i></i></div></div><div class="dmxt"><i class="on"></i><i></i><i></i></div><div class="dmxc"><b></b><span class="pin"></span><span class="pay"></span><span class="bt"></span></div></div>';
};
(function () {
  if (window.MV_MODE !== 'painel' || typeof pEntregas !== 'function') return;
  function pago(s) { return s.plano !== 'Grátis' && (!s.assin || s.assin.status !== 'suspenso'); }
  function link(s) { return s.drv && s.drv.token ? location.origin + '/entregador/' + s.slug + '?k=' + s.drv.token : ''; }
  var _pe = pEntregas;
  pEntregas = function (s) {
    var h = _pe(s), keys = Object.keys(DTH), cur = (s.drvTheme && DTH[s.drvTheme]) ? s.drvTheme : 'padrao', ok = pago(s), L = link(s);
    var top = ok
      ? (L ? '<div class="drvl"><span class="drvlb">' + ic('moto', 20) + '<span><b>Link do seu entregador</b><small>Mande para o motoboy. Ele abre no celular, sem instalar nada.</small></span></span>' +
          '<div class="copyBox"><span>' + esc(L.replace(/^https?:\/\//, '').replace(/k=.*/, 'k=••••••')) + '</span></div>' +
          '<div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn p" data-act="drvwa">' + ic('send', 16) + ' Enviar pelo WhatsApp</button><button class="btn" data-act="drvcp">' + ic('copy', 16) + ' Copiar</button><a class="btn" href="' + esc(L) + '" target="_blank" rel="noopener">Abrir</a></div>' +
          '<button class="lnk drvnew" data-act="drvgen">Trocar o link (o link antigo para de funcionar)</button></div>'
        : '<div class="drvl"><span class="drvlb">' + ic('moto', 20) + '<span><b>Crie o link do entregador</b><small>Ele vê os pedidos de entrega, abre o mapa, liga para o cliente e marca como entregue. Você acompanha tudo no painel.</small></span></span><button class="btn p" data-act="drvgen">Criar link do entregador</button></div>')
      : '<div class="dplan">' + ic('lock', 18) + '<span><b>Plano Essencial</b> · o app do entregador com a cara da sua loja faz parte do plano Essencial, por R$ 39/mês.</span><button class="btn sm p" data-act="tab" data-v="plano">Ver plano</button></div>';
    var grid = '<h4 class="drvh">Modelo do app</h4><div class="dthg">' + keys.map(function (k) { var on = cur === k; return '<button class="dth' + (on ? ' on' : '') + (ok ? '' : ' lock') + '" data-act="drvth2" data-v="' + k + '">' + drvMini(s, k) + '<span class="dtn">' + esc(DTH[k].n) + (on ? ' ' + ic('check', 14, 3) : '') + (ok ? '' : ' ' + ic('lock', 13)) + '</span><span class="dtd">' + esc(DTH[k].d) + '</span></button>'; }).join('') + '</div>';
    var card = '<section class="card ecard" id="drvthemes"><div class="ehead"><span class="eic" style="background:#0B1020;color:#FFB020">' + ic('moto', 24) + '</span><div class="etx"><h3>App do entregador</h3><p>Seu motoboy usa um app com a cara da sua loja: cores, logo, mapa e cobrança na entrega.</p></div></div><div class="ebody">' + top + grid + '</div></section>';
    return h.replace(/<section class="card ecard" id="drvthemes">[\s\S]*<\/section>\s*$/, '') + card;
  };
  Object.assign(ACT, {
    drvth2: function (d) { var s = store(); if (!pago(s)) { location.hash = 'painel'; UI.tab = 'plano'; toast('O app do entregador é do plano Essencial'); return; } s.drvTheme = d.v; save(); toast('Modelo do app: ' + DTH[d.v].n); },
    drvgen: function () {
      var s = store(); if (s.drv && s.drv.token && !confirm('Trocar o link? O entregador vai precisar do link novo.')) return;
      fetch('/api/painel/entregador', { method: 'POST', credentials: 'same-origin' }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Erro'); return j; }); })
        .then(function (j) { s.drv = { token: j.token }; render(); toast('Link do entregador pronto'); }).catch(function (e) { toast(e.message); });
    },
    drvcp: function () { var L = link(store()); if (L) copyTxt(L, 'Link do entregador copiado'); },
    drvwa: function () { var s = store(), L = link(s); if (!L) return; window.open('https://wa.me/?text=' + encodeURIComponent('Oi! Este é o app de entregas da ' + s.nome + '. Abra no celular e deixe salvo: ' + L), '_blank'); return 'nav'; }
  });
  IC.send = IC.send || 'M22 2L11 13M22 2l-7 20-4-9-9-4z';
  IC.copy = IC.copy || 'M9 9h11v11H9zM5 15H4V4h11v1';
})();
