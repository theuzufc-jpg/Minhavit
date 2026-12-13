/* MINHAVIT · app do entregador de verdade (painel real): link secreto, modelo e envio pelo WhatsApp */
/* miniatura nova: igual ao app de verdade (topo, resumo, pedido e botão) */
if (typeof drvMini === 'function') drvMini = function (s, k) {
  var t = drvT(s, k), v = drvVars(s, k);
  return '<div class="dmx" style="' + v + '"><div class="dmxh"><i class="lg"></i><b></b><i class="r"></i><div class="dmxs"><i></i><i></i><i></i></div></div><div class="dmxt"><i class="on"></i><i></i><i></i></div><div class="dmxc"><b></b><span class="pin"></span><span class="pay"></span><span class="bt"></span></div></div>';
};
(function () {
  if (window.MV_MODE !== 'painel' || typeof pEntregas !== 'function') return;
  function pago(s) { return typeof essOn === 'function' ? essOn(s) : s.plano === 'Essencial'; }
  function lista(s) { var D = s.drv || {}, l = (D.list || []).slice(); if (D.token && !l.some(function (x) { return x.token === D.token; })) l.unshift({ id: 'd0', nome: 'Entregador', token: D.token, ativo: true }); return l.filter(function (x) { return x.ativo !== false; }); }
  function link(s, d) { return location.origin + '/entregador/' + s.slug + '?k=' + d.token; }
  function semana() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() - ((d.getDay() + 6) % 7) * 864e5; }
  function ganhoDe(s, o) { var P = (s.drv && s.drv.pago) || {}; return P.modo === 'fixo' ? (+P.v || 0) : (o.frete || 0); }
  var ETN = { aceito: 'Indo à loja', loja: 'Na loja', rota: 'A caminho do cliente', cliente: 'No cliente', ausente: 'Não conseguiu entregar' };
  window.drvLista = lista; window.ETN = ETN;
  function post(m, body) {
    return fetch('/api/painel/entregador', { method: m, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Erro'); return j; }); });
  }
  var _pe = pEntregas;
  pEntregas = function (s) {
    var h = _pe(s), keys = Object.keys(DTH), ok = pago(s), cur = ok && s.drvTheme && DTH[s.drvTheme] ? s.drvTheme : 'padrao', L = lista(s), D = s.drv || {}, P = D.pago || {}, w0 = semana();
    var body;
    {
      var rows = L.map(function (d) {
        var mine = ST.orders.filter(function (o) { return o.drv && o.drv.id === d.id && !o.cancelado; }), at = mine.filter(function (o) { return o.etapa < 4; }), sem = mine.filter(function (o) { return o.etapa >= 4 && (o.entregueEm || o.criado) >= w0; });
        var st = at.length ? ETN[at[0].drvEt] + ' · #' + at.map(function (o) { return o.num; }).join(', #') : 'Livre';
        var open = UI.drvOpen === d.id;
        return '<div class="drvr' + (open ? ' on' : '') + '"><button class="drvrh" data-act="drvopen" data-v="' + esc(d.id) + '"><span class="drvav">' + esc(String(d.nome || '?').charAt(0).toUpperCase()) + '</span><span class="drvrt"><b>' + esc(d.nome) + '</b><small class="' + (at.length ? 'busy' : '') + '">' + esc(st) + '</small></span><span class="drvrg"><b>' + brl(sem.reduce(function (a, o) { return a + ganhoDe(s, o); }, 0)) + '</b><small>' + sem.length + ' na semana</small></span></button>' +
          (open ? '<div class="drvrb"><div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn p sm" data-act="drvwa" data-v="' + esc(d.id) + '">' + waIcon(16) + ' Enviar link</button><button class="btn sm" data-act="drvcp" data-v="' + esc(d.id) + '">' + ic('copy', 15) + ' Copiar link</button><a class="btn sm" href="' + esc(link(s, d)) + '" target="_blank" rel="noopener">Abrir</a></div><div class="row" style="flex-wrap:wrap;gap:14px"><button class="lnk" data-act="drvnovo" data-v="' + esc(d.id) + '">Trocar o link</button><button class="lnk" data-act="drvdel" data-v="' + esc(d.id) + '" style="color:var(--bad)">Remover</button></div></div>' : '') + '</div>';
      }).join('');
      var add = UI.drvAdd ? '<div class="drvadd"><label class="lbl">Nome<input class="inp" data-in="dva.nome" value="' + esc((UI.dva || {}).nome || '') + '" placeholder="Ex.: João"></label><label class="lbl">WhatsApp (opcional)<input class="inp" data-in="dva.tel" value="' + esc((UI.dva || {}).tel || '') + '" placeholder="(75) 99999-0000" inputmode="tel"></label><div class="row"><button class="btn" data-act="drvaddx">Cancelar</button><button class="btn p" data-act="drvaddok">Adicionar</button></div></div>' : '<button class="btn" data-act="drvadd" style="align-self:flex-start">+ Adicionar entregador</button>';
      body = '<div class="drvl" style="gap:10px"><b>Seus entregadores</b>' + (rows || '<p class="mut" style="margin:0;font-size:14px">Cada entregador recebe um link só dele. Você passa a entrega no pedido (ou ele pega as que estão sem entregador), e ele vê a rota, cobra e marca como entregue.</p>') + add + '</div>' +
        '<div class="drvl" style="gap:12px;background:#F7F8FC"><b>Regras</b><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px"><span><b style="font-size:14.5px">Pedir código de entrega</b><br><span class="mut" style="font-size:13px">O cliente fala 4 números para o entregador. Evita “não recebi”.</span></span><button class="sw' + (D.codigo !== false ? ' on' : '') + '" data-act="drvcod" aria-label="Código de entrega"></button></div>' +
        '<div><b style="font-size:14.5px">Quanto o entregador ganha por entrega</b><div class="xseg" style="margin-top:8px"><button class="' + (P.modo !== 'fixo' ? 'on' : '') + '" data-act="drvpg" data-v="taxa">A taxa de entrega</button><button class="' + (P.modo === 'fixo' ? 'on' : '') + '" data-act="drvpg" data-v="fixo">Valor fixo</button></div>' + (P.modo === 'fixo' ? '<label class="lbl" style="margin-top:8px;max-width:200px">Valor por entrega<input class="inp" data-in="dvp.v" value="' + ((P.v || 0) / 100).toFixed(2).replace('.', ',') + '" inputmode="decimal"></label>' : '') + '</div></div>';
    }
    var grid = '<h4 class="drvh">Modelo do app</h4>' + (ok ? '' : '<div class="dplan">' + ic('lock', 18) + '<span>No teste grátis o app usa o modelo <b>Padrão</b>. Os outros modelos são do <b>Essencial</b>, por R$ 49,90/mês.</span><button class="btn sm p" data-act="tab" data-v="plano">Ver plano</button></div>') + '<div class="dthg">' + keys.map(function (k) { var on = cur === k, lk = !ok && k !== 'padrao'; return '<button class="dth' + (on ? ' on' : '') + (lk ? ' lock' : '') + '" data-act="drvth2" data-v="' + k + '">' + drvMini(s, k) + '<span class="dtn">' + esc(DTH[k].n) + (on ? ' ' + ic('check', 14, 3) : '') + (lk ? ' ' + ic('lock', 13) : '') + '</span><span class="dtd">' + esc(DTH[k].d) + '</span></button>'; }).join('') + '</div>';
    var card = '<section class="card ecard" id="drvthemes"><div class="ehead"><span class="eic" style="background:#0B1020;color:#FFB020">' + ic('moto', 24) + '</span><div class="etx"><h3>App do entregador</h3><p>Você passa as entregas para o seu motoboy. Ele vê a rota, cobra, confirma com o código, e o cliente acompanha ele no mapa.</p></div></div><div class="ebody">' + body + grid + '</div></section>';
    return h.replace(/<section class="card ecard" id="drvthemes">[\s\S]*<\/section>\s*$/, '') + (L.length ? '<details class="card"><summary>Entregadores já cadastrados</summary>'+card+'</details>' : '');
  };
  function setDrv(j) { var s = store(); s.drv = j.drv; render(); }
  Object.assign(ACT, {
    drvth2: function (d) { var s = store(); if (!pago(s) && d.v !== 'padrao') { UI.tab = 'plano'; toast('Esse modelo é do plano Essencial. No teste grátis fica o Padrão.'); return; } s.drvTheme = d.v; save(); toast('Modelo do app: ' + DTH[d.v].n); },
    drvopen: function (d) { UI.drvOpen = UI.drvOpen === d.v ? null : d.v; },
    drvadd: function () { UI.drvAdd = true; UI.dva = { nome: '', tel: '' }; },
    drvaddx: function () { UI.drvAdd = false; },
    drvaddok: function () { var v = UI.dva || {}; if (!String(v.nome || '').trim()) { toast('Digite o nome do entregador'); return; } post('POST', v).then(function (j) { UI.drvAdd = false; UI.drvOpen = j.novo.id; setDrv(j); toast('Entregador adicionado. Agora envie o link para ele.'); }).catch(function (e) { toast(e.message); }); },
    drvnovo: function (d) { if (!confirm('Trocar o link? O link antigo para de funcionar.')) return; post('PATCH', { id: d.v, novoLink: true }).then(function (j) { setDrv(j); toast('Link novo criado. Envie para o entregador.'); }).catch(function (e) { toast(e.message); }); },
    drvdel: function (d) { if (!confirm('Remover este entregador? O link dele para de funcionar.')) return; post('PATCH', { id: d.v, remover: true }).then(function (j) { setDrv(j); toast('Entregador removido'); }).catch(function (e) { toast(e.message); }); },
    drvcod: function () { var s = store(), on = !(s.drv && s.drv.codigo === false); post('PATCH', { codigo: !on }).then(setDrv).catch(function (e) { toast(e.message); }); },
    drvpg: function (d) { var s = store(), P = (s.drv && s.drv.pago) || {}; post('PATCH', { pago: { modo: d.v, v: P.v || 500 } }).then(setDrv).catch(function (e) { toast(e.message); }); },
    drvcp: function (d) { var s = store(), x = lista(s).find(function (y) { return y.id === d.v; }); if (x) copyTxt(link(s, x), 'Link do entregador copiado'); },
    drvwa: function (d) { var s = store(), x = lista(s).find(function (y) { return y.id === d.v; }); if (!x) return; var t = 'Oi, ' + x.nome.split(' ')[0] + '! Este é o seu app de entregas da ' + s.nome + '. Abra no celular, adicione à tela inicial e deixe aberto durante as entregas: ' + link(s, x), n = String(x.tel || '').replace(/\D/g, ''); window.open('https://wa.me/' + (n ? (n.length <= 11 ? '55' + n : n) : '') + '?text=' + encodeURIComponent(t), '_blank'); return 'nav'; },
    drvset: function (d) {
      var o = ST.orders.find(function (x) { return x.id === d.id; }); if (!o) return;
      post('PATCH', { order: o.dbId || String(o.id).replace(/^o/, ''), drv: d.v || null }).then(function (j) { if (j.drv) o.drv = j.drv; else delete o.drv; if (j.drvEt) o.drvEt = j.drvEt; else delete o.drvEt; render(); toast(j.drv ? 'Entrega com ' + j.drv.nome : 'Entrega liberada'); }).catch(function (e) { toast(e.message); });
    }
  });
  var _si = setIn;
  setIn = function (k, v, ch) {
    var a = k.split('.');
    if (a[0] === 'dva') { UI.dva = UI.dva || {}; UI.dva[a[1]] = v; return; }
    if (k === 'dvp.v') { clearTimeout(window.__dvp); window.__dvp = setTimeout(function () { post('PATCH', { pago: { modo: 'fixo', v: cents(v) } }).then(function (j) { store().drv = j.drv; }).catch(function (e) { toast(e.message); }); }, 700); return; }
    return _si(k, v, ch);
  };
  IC.send = IC.send || 'M22 2L11 13M22 2l-7 20-4-9-9-4z';
  IC.copy = IC.copy || 'M9 9h11v11H9zM5 15H4V4h11v1';

  /* pedido no painel: quem leva, etapa e mapa */
  var _dh = drawerHTML;
  drawerHTML = function () {
    var h = _dh(), o = ST.orders.find(function (x) { return x.id === UI.drawer; }); if (!o || !h) return h;
    var s = store(o.storeId), e = o.entrega || {}; if (e.tipo !== 'local' || e.mesa || o.cancelado) return h;
    var L = lista(s), box;
    if (o.etapa >= 4) box = o.drv ? '<div class="card" style="margin-top:12px"><strong>' + ic('moto', 16) + ' Entregue por ' + esc(o.drv.nome) + '</strong></div>' : '';
    else {
      box = '<div class="card drvbox" style="margin-top:12px"><strong>' + ic('moto', 16) + ' Entregador</strong>' + (o.drv ? '<div class="row" style="justify-content:space-between;gap:8px"><span><b>' + esc(o.drv.nome) + '</b><br><span class="mut" style="font-size:13.5px">' + esc(ETN[o.drvEt] || '') + (o.drvPos ? ' · visto ' + ago(o.drvPos.t) : '') + '</span></span>' + (o.drvPos ? '<a class="btn sm" href="https://www.google.com/maps?q=' + o.drvPos.lat + ',' + o.drvPos.lng + '" target="_blank" rel="noopener">' + ic('pin', 15) + ' Ver no mapa</a>' : '') + '</div>' : '<span class="mut" style="font-size:14px">Sem entregador. Escolha quem leva abaixo, ou o entregador pega pelo app.</span>') +
        (o.ausente ? '<div class="warnb">' + esc(o.ausente.motivo) + (o.ausente.foto ? '<br><img src="' + o.ausente.foto + '" alt="Foto do local" style="margin-top:8px;max-width:100%;border-radius:10px">' : '') + '</div>' : '') +
        (L.length ? '<label class="lbl">Passar para<select class="inp" data-drvsel="' + o.id + '"><option value="">' + (o.drv ? 'Liberar para todos' : 'Escolha o entregador') + '</option>' + L.map(function (d) { return '<option value="' + esc(d.id) + '"' + (o.drv && o.drv.id === d.id ? ' selected' : '') + '>' + esc(d.nome) + '</option>'; }).join('') + '</select></label>' : '<span class="mut" style="font-size:13px">Cadastre entregadores em Entregas › App do entregador.</span>') + '</div>';
    }
    return h.replace('<div class="card" style="margin-top:12px"><strong>Histórico</strong>', box + '<div class="card" style="margin-top:12px"><strong>Histórico</strong>');
  };
  document.addEventListener('change', function (ev) { var id = ev.target.getAttribute && ev.target.getAttribute('data-drvsel'); if (id) ACT.drvset({ id: id, v: ev.target.value }); });
  var _oc = orderCard;
  orderCard = function (o, s) { var h = _oc(o, s); if (!o.drv || o.etapa >= 4 || o.cancelado) return h; return h.replace('</button>', '<span class="drvtag">' + ic('moto', 13) + ' ' + esc(String(o.drv.nome).split(' ')[0]) + ' · ' + esc(ETN[o.drvEt] || '') + '</span></button>'); };
})();
