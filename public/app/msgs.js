/* MINHAVIT · mensagens de status no WhatsApp: um texto pronto para cada etapa, com nome, número e total
   preenchidos sozinhos. Ao mudar o status no painel, abre uma janela para mandar com um toque. */
var MSGK = [
  ['recebido', 'Pedido recebido', 'Oi, {cliente}! Recebemos o seu pedido #{numero} na {loja}. Total: {total}. Acompanhe aqui: {link}'],
  ['confirmado', 'Confirmado', 'Oi, {cliente}! O seu pedido #{numero} foi confirmado. Já vamos começar. Acompanhe: {link}'],
  ['preparo', 'Em preparo', '{cliente}, o seu pedido #{numero} já está sendo preparado.'],
  ['saiu', 'Saiu para entrega', '{cliente}, o seu pedido #{numero} saiu para entrega! Daqui a pouco chega aí.{troco}'],
  ['pronto', 'Pronto para retirar', '{cliente}, o seu pedido #{numero} está pronto. Pode vir buscar!'],
  ['entregue', 'Entregue', 'Pedido #{numero} entregue. Obrigado pela preferência, {cliente}! Quando quiser pedir de novo: {loja_link}'],
  ['cancelado', 'Cancelado', '{cliente}, o seu pedido #{numero} foi cancelado. Qualquer dúvida, é só chamar aqui.']
];
var MSGV = [['{cliente}', 'primeiro nome'], ['{numero}', 'número do pedido'], ['{total}', 'valor total'], ['{itens}', 'lista de itens'], ['{loja}', 'nome da loja'], ['{link}', 'acompanhar pedido'], ['{loja_link}', 'link da loja']];
function msgCfg(s) { var M = s.msgs || {}; return { on: M.on !== false, t: M.t || {} }; }
function msgKey(o) {
  if (o.cancelado) return 'cancelado';
  var e = o.entrega || {};
  return ['recebido', 'confirmado', 'preparo', e.tipo === 'retirada' && !e.mesa ? 'pronto' : 'saiu', 'entregue'][o.etapa] || 'recebido';
}
function msgTxt(s, o, k) {
  var M = msgCfg(s), def = (MSGK.find(function (x) { return x[0] === k; }) || MSGK[0])[2], t = M.t[k] != null && String(M.t[k]).trim() ? M.t[k] : def;
  var link = o.token ? location.origin + '/pedido/' + o.token : '', lj = s.slug ? location.origin + '/loja/' + s.slug : '';
  var itens = (o.itens || []).map(function (i) { return i.qtd + 'x ' + i.n; }).join(', ');
  var troco = o.pag && o.pag.troco ? ' Separe ' + brl(o.total) + ' (troco para ' + brl(o.pag.troco) + ').' : '';
  return t.replace(/\{cliente\}/g, String((o.cliente && o.cliente.n) || '').split(' ')[0]).replace(/\{numero\}/g, o.num).replace(/\{total\}/g, brl(o.total || 0)).replace(/\{itens\}/g, itens)
    .replace(/\{loja\}/g, s.nome).replace(/\{link\}/g, link).replace(/\{loja_link\}/g, lj).replace(/\{troco\}/g, troco).replace(/\s+$/, '');
}
function msgUrl(o, txt) { var n = waNum(o.cliente && o.cliente.tel); if (!n) return ''; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(txt); }

(function () {
  /* janela ao mudar o status */
  function ask(o) {
    var s = store(o.storeId); if (!msgCfg(s).on || !o.cliente || !String(o.cliente.tel || '').replace(/\D/g, '')) return;
    UI.msgAsk = { id: o.id, k: msgKey(o) };
  }
  var _adv = ACT.adv;
  ACT.adv = function (d) { var r = _adv(d), o = ST.orders.find(function (x) { return x.id === d.id; }); if (o) ask(o); return r; };
  ['cancel', 'okcancel', 'docancel'].forEach(function (n) { var f = ACT[n]; if (!f) return; ACT[n] = function (d) { var r = f(d), o = d && ST.orders.find(function (x) { return x.id === d.id; }); if (o && o.cancelado) ask(o); return r; }; });
  ACT.msgclose = function () { UI.msgAsk = null; };
  ACT.msgsent = function () { setTimeout(function () { UI.msgAsk = null; render(); }, 400); return 'nav'; };
  function sheet() {
    var A = UI.msgAsk, o = A && ST.orders.find(function (x) { return x.id === A.id; }); if (!o) return '';
    var s = store(o.storeId), txt = msgTxt(s, o, A.k), u = msgUrl(o, txt), nm = (MSGK.find(function (x) { return x[0] === A.k; }) || ['', ''])[1];
    return '<div class="scrim" data-act="msgclose"><div class="msgsh" data-stop="1" role="dialog" aria-label="Avisar o cliente"><button class="x" data-act="msgclose" aria-label="Fechar">×</button><span class="msgk">' + waIcon(18) + ' ' + esc(nm) + ' · #' + esc(String(o.num)) + '</span><h3>Avisar ' + esc(String(o.cliente.n).split(' ')[0]) + ' no WhatsApp?</h3><div class="msgb">' + esc(txt).replace(/\n/g, '<br>') + '</div><a class="btn p msgg" href="' + esc(u) + '" target="_blank" rel="noopener" data-act="msgsent">' + waIcon(20) + ' Enviar no WhatsApp</a><button class="btn" data-act="msgclose" style="width:100%;justify-content:center">Agora não</button><small class="mut">Mude os textos em Recursos › Mensagens de status.</small></div></div>';
  }
  /* fica num container próprio fora do #app: não pisca quando a tela redesenha */
  var _rmsg = render, lastMsg = null;
  render = function () {
    _rmsg.apply(this, arguments);
    var box = document.getElementById('msgask'); if (!box) { box = document.createElement('div'); box.id = 'msgask'; document.body.appendChild(box); }
    var h = UI.msgAsk && view() === 'painel' ? sheet() : '';
    if (h === lastMsg) return;
    var novo = !lastMsg && h; lastMsg = h; box.innerHTML = h;
    if (h && !novo) box.classList.add('still'); else box.classList.remove('still');
  };

  /* mensagem do drawer do pedido: usa o texto da etapa atual */
  var _dh = drawerHTML;
  drawerHTML = function () {
    var h = _dh(), o = ST.orders.find(function (x) { return x.id === UI.drawer; }); if (!o || !h) return h;
    var s = store(o.storeId), txt = msgTxt(s, o, msgKey(o)), u = msgUrl(o, txt);
    return h.replace(/<div class="card" style="margin-top:12px;background:#10251B[\s\S]*?Copiar mensagem<\/button><\/div>/, '<div class="card" style="margin-top:12px;background:#10251B;color:#fff;border:0"><div style="font-size:12px;color:#9FC9B2">Mensagem desta etapa</div><div style="background:#DCF7C5;color:#10251B;border-radius:14px;padding:12px;margin-top:8px;font-size:14px;white-space:pre-wrap">' + esc(txt) + '</div><div class="row" style="margin-top:8px">' + (u ? '<a class="btn sm" href="' + esc(u) + '" target="_blank" rel="noopener" style="background:#25D366;color:#fff;border-color:#25D366">' + waIcon(16) + ' Enviar no WhatsApp</a>' : '') + '<button class="btn sm" data-act="copy" data-v="' + esc(txt) + '">Copiar</button></div></div>');
  };

  /* configurações em Recursos */
  var _pr = pRecursos;
  pRecursos = function (s) {
    var M = msgCfg(s), open = UI.msgOpen;
    var card = '<section class="card ecard rcard' + (M.on ? ' on' : '') + '"><div class="ehead"><span class="eic" style="background:#DCFCE7;color:#15803D">' + waIcon(24) + '</span><div class="etx"><h3>Mensagens de status no WhatsApp</h3><p>Ao mudar o status de um pedido, abre a mensagem pronta para o cliente. Um toque e pronto.</p></div><button class="sw' + (M.on ? ' on' : '') + '" data-act="msgsw" aria-label="Mensagens de status"></button></div>' +
      (M.on ? '<div class="ebody"><div class="msgvars"><span class="mut">Toque para copiar:</span>' + MSGV.map(function (v) { return '<button class="chip" data-act="copy" data-v="' + v[0] + '" title="' + v[1] + '">' + v[0] + '</button>'; }).join('') + '</div>' +
        (open ? MSGK.map(function (x) { var v = M.t[x[0]] != null ? M.t[x[0]] : x[2]; return '<label class="lbl">' + x[1] + '<textarea class="inp" rows="3" data-in="msg.' + x[0] + '">' + esc(v) + '</textarea></label>'; }).join('') + '<div class="row"><button class="btn" data-act="msgreset">Voltar aos textos padrão</button><button class="btn" data-act="msgopen">Fechar textos</button></div>'
          : '<div class="msgl">' + MSGK.map(function (x) { return '<div><b>' + x[1] + '</b><span>' + esc(String(M.t[x[0]] != null ? M.t[x[0]] : x[2]).slice(0, 70)) + '…</span></div>'; }).join('') + '</div><button class="btn" data-act="msgopen" style="align-self:flex-start">Editar textos</button>') + '</div>' : '') + '</section>';
    return card + _pr(s);
  };
  Object.assign(ACT, {
    msgsw: function () { var s = store(); s.msgs = s.msgs || {}; s.msgs.on = !msgCfg(s).on; save(); },
    msgopen: function () { UI.msgOpen = !UI.msgOpen; },
    msgreset: function () { var s = store(); if (s.msgs) s.msgs.t = {}; save(); toast('Textos padrão de volta'); }
  });
  var _si = setIn;
  setIn = function (k, v, ch) { var a = k.split('.'); if (a[0] === 'msg') { var s = store(); s.msgs = s.msgs || {}; s.msgs.t = Object.assign({}, s.msgs.t || {}); s.msgs.t[a[1]] = v; save(); return; } return _si(k, v, ch); };
})();
/* checkout: WhatsApp do cliente precisa ter DDD + número completo */
(function () {
  if (window.MV_MODE !== 'loja' || typeof placeOrder !== 'function') return;
  var _po = placeOrder;
  placeOrder = function () {
    var c = UI.ck || {};
    if (c.tel && !telOk(c.tel)) { c.err = 'Confira seu WhatsApp: coloque o DDD e o número completo, ex.: (75) 9 9999-0000.'; toast(c.err); render(); return; }
    if (c.tel) c.tel = telBR(c.tel);
    return _po.apply(this, arguments);
  };
})();
