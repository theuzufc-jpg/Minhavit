/* MINHAVIT — mensalidade no cartão, Melhor Envio (frete real e etiqueta) e recebimento automático pelo Mercado Pago. */
(function () {
  var M = window.MV_MODE, REAL = !!window.mvApi;
  function api(u, o) { return window.mvApi(u, o); }
  function dg(v) { return String(v || '').replace(/\D/g, ''); }
  function live(keys) { if (typeof LIVE !== 'undefined') keys.forEach(function (k) { LIVE[k] = 1; }); }

  /* ================= PAINEL ================= */
  if (M === 'painel' && REAL) {
    /* ---------- mensalidade no cartão (assinatura do Mercado Pago) ---------- */
    var _pp = pPlano, cardBusy = false;
    pPlano = function (s) {
      var h = _pp(s), A = s.assin || {}, an = !!UI.anual;
      var box = '', p = paidPlan(UI.fnCard), sub = paidPlan(A.subPlan);
      if (A.metodo === 'cartao' || A.subStatus === 'authorized') {
        var contract = Number.isSafeInteger(A.subAmount) && A.subAmount > 0 ? brl(A.subAmount) : 'o valor contratado';
        box = '<div class="card fncard"><div class="row" style="justify-content:space-between;align-items:center"><h3>' + ic('card', 20) + ' Renovação automática' + (sub ? ' · ' + sub.n : '') + '</h3><span class="pill ok">Ativa</span></div>' +
          '<p class="mut">O Mercado Pago cobra ' + contract + (A.periodo === 'anual' ? ' por ano' : ' por mês') + ' no cartão' + (A.cartao ? ' (' + esc(String(A.cartao).toUpperCase()) + ')' : '') + '. Os preços abaixo valem para novas assinaturas. Para trocar de plano, cancele a renovação atual. Seu acesso continua até o fim do período pago.</p>' +
          '<button class="btn sm" data-act="fncardoff">Cancelar renovação</button></div>';
      } else if (A.subStatus === 'pending') {
        box = '<div class="card fncard"><h3>' + ic('clock', 16) + ' Assinatura pendente' + (sub ? ' · ' + sub.n : '') + '</h3><p class="mut">Aguardando a confirmação do Mercado Pago. Para escolher outro plano ou pagamento, cancele a solicitação pendente.</p><div class="row"><button class="btn sm p" data-act="fncardchk">Conferir agora</button><button class="btn sm" data-act="fncardoff" data-v="pending">Cancelar solicitação</button></div></div>';
      } else if (p && planPaymentAllowed(s, p)) {
        box = '<div class="card fncard on" id="mp-plan-card"><h3>' + ic('card', 20) + ' ' + p.n + ' no cartão</h3>' +
          '<p class="mut">O Mercado Pago vai cobrar <b>' + brl(an ? p.a : p.m) + (an ? ' por ano' : ' por mês') + '</b> com renovação automática. Você pode cancelar a renovação pelo painel.</p>' +
          '<label class="lbl">E-mail do pagador no Mercado Pago<input class="inp" id="fnmail" type="email" inputmode="email" autocomplete="email" value="' + esc(UI.fnMail || (window.MV_REAL && MV_REAL.email) || '') + '" placeholder="voce@email.com"></label>' +
          '<div class="row"><button class="btn p" data-act="fncardgo">' + ic('card', 18) + ' Continuar no Mercado Pago</button><button class="btn" data-act="fncardx">Voltar</button></div></div>';
      }
      var at = h.indexOf('<h3>Compare os planos</h3>');
      var start = at > 0 ? h.lastIndexOf('<div class="row"', at) : -1;
      return start >= 0 ? h.slice(0, start) + box + h.slice(start) : h + box;
    };
    XT.plano = function (s) { return pPlano(s); };
    ACT.cardopen = function (d) {
      if (!(window.MV_REAL || {}).plansAvailable) { toast('O pagamento da assinatura ainda não está ativo.'); return; }
      var p = paidPlan(d && d.v);
      if (!planPaymentAllowed(store(), p) || cardBusy) return;
      UI.fnCard = p.n;
      setTimeout(function () {
        var form = document.getElementById('mp-plan-card');
        if (form) form.scrollIntoView({ block: 'center' });
      }, 0);
    };
    ACT.fncardx = function () { UI.fnCard = null; };
    ACT.fncardgo = function () {
      var p = paidPlan(UI.fnCard), an = !!UI.anual;
      if (cardBusy || !planPaymentAllowed(store(), p)) return 'nav';
      var el = document.getElementById('fnmail'), mail = el ? el.value.trim() : ''; UI.fnMail = mail;
      if (!/^\S+@\S+\.\S+$/.test(mail)) { toast('Digite um e-mail válido.'); return 'nav'; }
      cardBusy = true;
      toast('Abrindo o Mercado Pago…');
      api('/api/painel/assinatura', { body: { email: mail, plan: p.n.toLowerCase(), anual: an, amount: an ? p.a : p.m } }).then(function (r) {
        if (r.url) location.href = r.url;
        else { cardBusy = false; toast('Não deu para abrir o Mercado Pago.'); }
      }).catch(function (e) { cardBusy = false; toast(e.message); });
      return 'nav';
    };
    function chk(quiet) {
      return api('/api/painel/assinatura').then(function (r) {
        var st = r.sub && r.sub.status;
        if (st === 'authorized') { if (!quiet) toast('Cobrança no cartão ativa'); }
        else if (!quiet) toast(st === 'pending' ? 'Ainda não terminou no Mercado Pago. Coloque o cartão lá e volte aqui.' : 'Assinatura não encontrada.');
        if (window.mvReload) window.mvReload();
      }).catch(function (e) { if (!quiet) toast(e.message); });
    }
    ACT.fncardchk = function () { chk(false); return 'nav'; };
    ACT.fncardoff = function (d) {
      var pending = d && d.v === 'pending';
      if (cardBusy || !confirm(pending ? 'Cancelar a solicitação pendente do cartão?' : 'Cancelar a renovação automática? Seu acesso continua até o fim do período pago.')) return 'nav';
      cardBusy = true;
      api('/api/painel/assinatura', { method: 'DELETE' }).then(function () {
        UI.fnCard = null;
        toast(pending ? 'Solicitação cancelada' : 'Renovação automática cancelada');
        if (window.mvReload) return window.mvReload();
      }).catch(function (e) { toast(e.message); }).finally(function () { cardBusy = false; });
      return 'nav';
    };
    /* ao voltar do Mercado Pago (ou abrir o painel), confere a assinatura pendente */
    setTimeout(function () { var s = store(), A = s && s.assin || {}; if (A.subStatus === 'pending' || /preapproval_id=/.test(location.search)) chk(true); }, 1200);
    setTimeout(function () { var s = store(), A = s && s.assin || {}; if (A.metodo === 'cartao') chk(true); }, 4000);

    /* ---------- recebimento: a "conta automática" é o Mercado Pago conectado ---------- */
    if (typeof recebCard === 'function') {
      var _rc = recebCard;
      recebCard = function (s) {
        var h = _rc(s);
        h = h.replace(/<div class="rcv(?: on)?"><button class="rcvh" data-act="rcvmodo" data-v="auto">[\s\S]*?<\/button>(?:<div class="rcvb">[\s\S]*?<\/div>)?<\/div>/, '');
        var R = s.receb || {};
        if (!R.mpOk) h = h.replace('<button class="btn" data-act="mpcreate">Não tenho conta: criar grátis</button><small class="mut">Leva 2 minutos e não muda o seu banco: você transfere para ele quando quiser.</small>',
          '<div class="fnsteps"><b>Não tem conta? É grátis e leva 2 minutos:</b><ol><li>Toque em <b>Criar conta grátis</b> e cadastre com seu CPF ou CNPJ.</li><li>Volte aqui e toque em <b>Conectar Mercado Pago</b>.</li><li>Pronto: Pix e cartão confirmam sozinhos e o dinheiro cai na sua conta. Você pode programar a transferência automática para o seu banco no app do Mercado Pago.</li></ol></div><button class="btn" data-act="mpcreate">' + ic('plus', 16) + ' Criar conta grátis no Mercado Pago</button>');
        return h;
      };
    }

    /* ---------- Melhor Envio: conectar, remetente e caixa padrão ---------- */
    function meBox(s) {
      var me = s.me || {}, F = UI.meF || (UI.meF = { pac: me.pac || { peso: 0.3, alt: 10, larg: 15, comp: 20 }, rem: me.rem || {}, cep: me.cep || '' }), R = F.rem, P = F.pac;
      var inp = function (k, lab, v, ph, mode) { return '<label class="lbl">' + lab + '<input class="inp" data-in="me.' + k + '" value="' + esc(v == null ? '' : v) + '" placeholder="' + (ph || '') + '"' + (mode ? ' inputmode="' + mode + '"' : '') + '></label>'; };
      var form = '<div class="fngrid">' + inp('cep', 'CEP de onde os pacotes saem', F.cep, '00000-000', 'numeric') + inp('rem.nome', 'Nome de quem envia', R.nome, 'Seu nome ou da loja') + inp('rem.doc', 'CPF ou CNPJ', R.doc, 'Só números', 'numeric') + inp('rem.tel', 'Telefone', R.tel, '(75) 99999-0000', 'tel') +
        inp('rem.rua', 'Rua', R.rua, '') + inp('rem.num', 'Número', R.num, '', 'numeric') + inp('rem.bairro', 'Bairro', R.bairro, '') + inp('rem.cidade', 'Cidade', R.cidade, '') + inp('rem.uf', 'UF', R.uf, 'BA') + inp('rem.email', 'E-mail', R.email, '', 'email') + '</div>' +
        '<strong style="margin-top:6px">Caixa padrão</strong><div class="fngrid">' + inp('pac.peso', 'Peso por item (kg)', P.peso, '0,3', 'decimal') + inp('pac.alt', 'Altura (cm)', P.alt, '', 'numeric') + inp('pac.larg', 'Largura (cm)', P.larg, '', 'numeric') + inp('pac.comp', 'Comprimento (cm)', P.comp, '', 'numeric') + '</div>';
      if (me.ok && !UI.meEdit) {
        return '<div class="fnme"><div class="pcok6">' + ic('check', 18, 3) + '<span><b>Melhor Envio conectado</b>' + esc(me.conta || '') + (UI.meSaldo != null ? ' · saldo ' + brl(UI.meSaldo) : '') + '</span></div>' +
          '<p class="mut" style="margin:0;font-size:14px">O cliente vê o preço e o prazo reais de Correios, Jadlog, Loggi e outras. Quando o pedido for pago, toque em <b>Gerar etiqueta</b> no pedido. O valor sai do saldo da sua carteira do Melhor Envio.</p>' +
          '<div class="row"><button class="btn sm" data-act="meedit">Editar remetente e caixa</button><a class="btn sm" href="https://melhorenvio.com.br/painel/gerenciar/pagamentos" target="_blank" rel="noopener">Pôr saldo</a><button class="btn sm" data-act="meoff">Desconectar</button></div></div>';
      }
      return '<div class="fnme"><div class="fnsteps"><b>Como conectar (uma vez só):</b><ol><li>Crie sua conta grátis em <a href="https://melhorenvio.com.br/cadastre-se" target="_blank" rel="noopener">melhorenvio.com.br</a>.</li><li>Lá, vá em <b>Gerenciar › Tokens</b>, toque em <b>Novo token</b>, marque todas as permissões e copie.</li><li>Cole o token aqui e preencha os dados de quem envia.</li></ol></div>' +
        '<label class="lbl">Token do Melhor Envio' + (me.ok ? ' (deixe vazio para manter o atual)' : '') + '<textarea class="inp" id="metok" rows="3" placeholder="Cole aqui o token" autocomplete="off" spellcheck="false"></textarea></label>' + form +
        '<div class="row"><button class="btn p" data-act="mesave">' + ic('check', 18) + (me.ok ? ' Salvar' : ' Conectar Melhor Envio') + '</button>' + (me.ok ? '<button class="btn" data-act="meeditx">Voltar</button>' : '') + '</div></div>';
    }
    var _pe = pEntregas;
    pEntregas = function (s) {
      var h = _pe(s), B = s.entrega && s.entrega.brasil || {};
      if (!B.on) return h;
      var box = meBox(s), done = false;
      h = h.replace(/<div class="pill ok" style="align-self:flex-start">[^]*?Melhor Envio conectado · saldo R\$ 84,20<\/div>|<button class="btn p" data-act="mecon" style="align-self:flex-start">Conectar Melhor Envio<\/button>/, function () { done = true; return box; });
      if (done && s.me && s.me.ok) h = h.replace(/<strong>Transportadoras<\/strong><div class="row">[\s\S]*?<\/div>/, '');
      else if (done) h = h.replace('<strong>Transportadoras</strong>', '<strong>Transportadoras</strong><small class="mut">Enquanto o Melhor Envio não estiver conectado, o frete é estimado pela região do CEP.</small>');
      return h;
    };
    var _si = setIn;
    setIn = function (k, v, ch) {
      var a = k.split('.');
      if (a[0] === 'me') {
        var F = UI.meF || (UI.meF = { pac: {}, rem: {} });
        if (a[1] === 'cep') F.cep = v; else (F[a[1]] = F[a[1]] || {})[a[2]] = v;
        return;
      }
      return _si(k, v, ch);
    };
    live(['me.cep', 'me.rem.nome', 'me.rem.doc', 'me.rem.tel', 'me.rem.rua', 'me.rem.num', 'me.rem.bairro', 'me.rem.cidade', 'me.rem.uf', 'me.rem.email', 'me.pac.peso', 'me.pac.alt', 'me.pac.larg', 'me.pac.comp']);
    ACT.mecon = function () { UI.meEdit = 1; };
    ACT.meedit = function () { UI.meEdit = 1; };
    ACT.meeditx = function () { UI.meEdit = 0; };
    ACT.mesave = function () {
      var s = store(), F = UI.meF || {}, t = document.getElementById('metok'), tok = t ? t.value.trim() : '';
      var num = function (x) { return parseFloat(String(x == null ? '' : x).replace(',', '.')) || 0; };
      if (!tok && !(s.me && s.me.ok)) { toast('Cole o token do Melhor Envio.'); return 'nav'; }
      if (dg(F.cep).length !== 8) { toast('Digite o CEP de onde os pacotes saem.'); return 'nav'; }
      var R = F.rem || {};
      if (!R.nome || dg(R.doc).length < 11 || !R.rua || !R.cidade || String(R.uf || '').trim().length !== 2) { toast('Preencha nome, CPF/CNPJ, rua, cidade e UF de quem envia.'); return 'nav'; }
      toast('Conectando…');
      api('/api/painel/melhorenvio', { body: { token: tok || undefined, cep: F.cep, rem: R, pac: { peso: num(F.pac.peso), alt: num(F.pac.alt), larg: num(F.pac.larg), comp: num(F.pac.comp) } } }).then(function (r) {
        var s2 = store(); s2.me = r.me; s2.entrega.brasil.on = true; s2.entrega.brasil.me = true; s2.entrega.brasil.conectado = true; UI.meEdit = 0; UI.meF = null;
        toast('Melhor Envio conectado'); saldo(); render();
      }).catch(function (e) { toast(e.message); });
      return 'nav';
    };
    ACT.meoff = function () {
      if (!confirm('Desconectar o Melhor Envio? O frete volta a ser estimado pela região do CEP.')) return 'nav';
      api('/api/painel/melhorenvio', { method: 'DELETE' }).then(function () { var s = store(); s.me = { ok: false }; s.entrega.brasil.me = false; s.entrega.brasil.conectado = false; UI.meF = null; render(); toast('Melhor Envio desconectado'); }).catch(function (e) { toast(e.message); });
      return 'nav';
    };
    function saldo() { api('/api/painel/melhorenvio').then(function (r) { if (r.saldo != null) { UI.meSaldo = r.saldo; if (UI.tab === 'entregas') render(); } }).catch(function () {}); }
    setTimeout(function () { var s = store(); if (s && s.me && s.me.ok) saldo(); }, 1500);

    /* ---------- pedido: gerar etiqueta, imprimir e rastreio ---------- */
    var _dh = drawerHTML;
    drawerHTML = function () {
      var h = _dh(), o = ST.orders.find(function (x) { return x.id === UI.drawer; }); if (!o || !h) return h;
      var e = o.entrega || {}; if (e.tipo !== 'brasil') return h;
      var s = store(), et = e.etiqueta, D = e.dest || {}, box;
      if (et && et.url) box = '<div class="fnet fndone"><b>' + ic('check', 16, 3) + ' Etiqueta pronta</b>' + (e.rastreio ? '<span>Rastreio: <b>' + esc(e.rastreio) + '</b></span>' : '<span class="mut">O código de rastreio aparece depois da postagem.</span>') + '<div class="row"><a class="btn p sm" href="' + esc(et.url) + '" target="_blank" rel="noopener">' + ic('print', 16) + ' Imprimir etiqueta</a>' + (e.rastreio ? '<button class="btn sm" data-act="fnrastzap" data-id="' + o.id + '">Mandar rastreio no WhatsApp</button>' : '') + '</div></div>';
      else if (s.me && s.me.ok && e.svc) box = '<div class="fnet"><b>' + ic('truck', 16) + ' Envio pelo Melhor Envio · ' + esc(e.transp || '') + '</b><span class="mut">' + esc([o.cliente.n, D.cpf ? 'CPF ' + D.cpf : ''].filter(Boolean).join(' · ')) + '</span>' + (o.pag.status === 'pago' ? '<button class="btn p sm" data-act="fnetq" data-id="' + o.id + '">' + ic('print', 16) + ' Gerar etiqueta (' + brl(o.frete || 0) + ')</button><small class="mut">O valor sai do saldo da sua carteira do Melhor Envio.</small>' : '<small class="mut">Gere a etiqueta quando o pagamento for confirmado.</small>') + '</div>';
      else box = '<div class="fnet"><b>' + ic('truck', 16) + ' Código de rastreio</b><small class="mut">' + (s.me && s.me.ok ? 'Este pedido foi feito antes de conectar o Melhor Envio. ' : 'Conecte o Melhor Envio em Entregas para gerar a etiqueta aqui. ') + 'Ou poste por conta e cole o código:</small><div class="row" style="flex-wrap:nowrap"><input class="inp" id="fnrast" value="' + esc(e.rastreio || '') + '" placeholder="AA123456789BR" autocapitalize="characters"><button class="btn sm" data-act="fnrast" data-id="' + o.id + '" style="flex:none">Salvar</button></div></div>';
      var mk = '<div class="card" style="margin-top:12px"><strong>Histórico</strong>';
      return h.indexOf(mk) >= 0 ? h.replace(mk, '<div class="card" style="margin-top:12px">' + box + '</div>' + mk) : h + box;
    };
    function ord(id) { return ST.orders.find(function (x) { return x.id === id; }); }
    ACT.fnetq = function (d) {
      var o = ord(d.id); if (!o || UI.fnBusy) return 'nav';
      if (!confirm('Gerar a etiqueta de ' + (o.entrega.transp || 'envio') + '? O valor do frete sai do saldo do seu Melhor Envio.')) return 'nav';
      UI.fnBusy = 1; toast('Gerando a etiqueta…');
      api('/api/painel/etiqueta', { body: { id: o.dbId || Number(String(o.id).replace(/\D/g, '')) } }).then(function (r) {
        UI.fnBusy = 0; var i = ST.orders.indexOf(o); if (r.order && i >= 0) { var keep = ST.orders[i]; Object.assign(keep.entrega, r.order.entrega); keep.hist = r.order.hist || keep.hist; }
        toast('Etiqueta pronta'); render(); if (r.order && r.order.entrega && r.order.entrega.etiqueta) window.open(r.order.entrega.etiqueta.url, '_blank');
      }).catch(function (e) { UI.fnBusy = 0; toast(e.message); });
      return 'nav';
    };
    ACT.fnrast = function (d) { var o = ord(d.id), el = document.getElementById('fnrast'); if (!o || !el) return; o.entrega.rastreio = el.value.trim().toUpperCase(); save(); toast('Rastreio salvo. O cliente vê no acompanhamento do pedido.'); };
    ACT.fnrastzap = function (d) {
      var o = ord(d.id), s = store(); if (!o) return 'nav';
      var txt = 'Oi, ' + String(o.cliente.n || '').split(' ')[0] + '! Seu pedido #' + o.num + ' da ' + s.nome + ' foi enviado 📦\nRastreio: ' + o.entrega.rastreio + '\nAcompanhe: https://www.linkcorreios.com.br/?id=' + o.entrega.rastreio;
      var n = typeof waNum === 'function' ? waNum(o.cliente.tel) : dg(o.cliente.tel);
      window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(txt), '_blank'); return 'nav';
    };
    /* nada de código de rastreio inventado ao avançar o pedido */
    if (typeof advance === 'function') {
      var _adv = advance;
      advance = function (o) { var had = o && o.entrega && o.entrega.rastreio; _adv(o); if (o && o.entrega && o.entrega.tipo === 'brasil' && !had && !(o.entrega.etiqueta)) { delete o.entrega.rastreio; save(); } };
    }
  }

  /* ================= LOJA (checkout com frete real) ================= */
  if (M === 'loja') {
    var opt = function (on, act, val, icn, t, sm, right) { return '<button class="opt' + (on ? ' on' : '') + '" data-act="' + act + '" data-v="' + val + '"><span class="ic">' + ic(icn, 22) + '</span><span style="flex:1">' + esc(t) + '<small>' + esc(sm) + '</small></span>' + (right ? '<strong>' + right + '</strong>' : '') + '</button>'; };
    function meOnS(s) { return !!(s && s.entrega && s.entrega.brasil && s.entrega.brasil.me); }
    var _rck = renderCheckout;
    renderCheckout = function (s) {
      var h = _rck(s), c = UI.ck || {};
      if (c.modo !== 'brasil' || !meOnS(s)) return h;
      var inp = function (k, lab, ph, mode, extra) { return '<label class="lbl"' + (extra || '') + '>' + lab + '<input class="inp" data-in="ck.' + k + '" value="' + esc(c[k] || '') + '" placeholder="' + (ph || '') + '"' + (mode ? ' inputmode="' + mode + '"' : '') + '></label>'; };
      var qs = c.qs || [];
      var box = '<div style="display:flex;gap:8px"><input class="inp" data-in="ck.cep" value="' + esc(c.cep || '') + '" placeholder="Seu CEP" inputmode="numeric"><button class="btn" data-act="mecalc" style="flex:none">' + (c.meBusy ? 'Calculando…' : 'Calcular') + '</button></div>' +
        (c.meErr ? '<div class="warnb">' + esc(c.meErr) + '</div>' : '') +
        qs.map(function (q, i) { return opt(c.quote === i, 'quote', i, 'truck', q.t, q.prazo, brl(q.v)); }).join('') +
        (qs.length ? '<div class="fngrid fnck">' + inp('rua', 'Rua', '', '', ' style="grid-column:1/-1"') + inp('num', 'Número', '', 'numeric') + inp('comp', 'Complemento', 'Apto, casa…') + inp('bairroTxt', 'Bairro', '') + inp('cidade', 'Cidade', '') + inp('uf', 'UF', 'BA') + inp('cpf', 'CPF de quem recebe', 'Vai na etiqueta', 'numeric') + '</div>' : '');
      var re = qs.length && h.indexOf('placeholder="Rua, número, bairro"></label>') >= 0 ? /<div style="display:flex;gap:8px"><input class="inp" data-in="ck\.cep"[\s\S]*?placeholder="Rua, número, bairro"><\/label>/ : /<div style="display:flex;gap:8px"><input class="inp" data-in="ck\.cep"[\s\S]*?data-act="calc"[^>]*>Calcular<\/button><\/div>/;
      return h.replace(re, function () { return box; });
    };
    function endOf(c) { return [[c.rua, c.num].filter(Boolean).join(', '), c.comp, c.bairroTxt, [c.cidade, c.uf].filter(Boolean).join('/')].filter(Boolean).join(' · '); }
    ACT.mecalc = function () {
      var s = store(), c = UI.ck, cep = dg(c.cep);
      if (cep.length !== 8) { c.meErr = 'Digite um CEP com 8 números.'; return; }
      c.meErr = ''; c.meBusy = 1; c.qs = null; c.quote = null; c.meq = null;
      var lines = (UI.cart || []).filter(function (i) { return i.sid === s.id; }), qtd = lines.reduce(function (a, i) { return a + (i.qtd || 1); }, 0);
      api('/api/app/frete', { body: { slug: s.slug, cep: cep, qtd: qtd || 1, valor: typeof cartTotal === 'function' ? cartTotal(s) : 0 } }).then(function (r) {
        c.meBusy = 0; c.qs = r.qs; c.quote = 0; c.meq = r.qs[0] && r.qs[0].sig; render();
      }).catch(function (e) { c.meBusy = 0; c.meErr = e.message; render(); });
      fetch('https://viacep.com.br/ws/' + cep + '/json/').then(function (r) { return r.json(); }).then(function (j) {
        if (!j || j.erro) return; if (j.logradouro && !c.rua) c.rua = j.logradouro; if (j.bairro && !c.bairroTxt) c.bairroTxt = j.bairro; if (j.localidade) c.cidade = j.localidade; if (j.uf) c.uf = j.uf; c.end = endOf(c); render();
      }).catch(function () {});
    };
    var _q = ACT.quote;
    ACT.quote = function (d) { var r = _q ? _q(d) : (UI.ck.quote = +d.v); var c = UI.ck; if (c.qs && c.qs[+d.v]) c.meq = c.qs[+d.v].sig; return r; };
    var _si2 = setIn;
    setIn = function (k, v, ch) {
      var s = store();
      if (meOnS(s) && (k === 'ck.cpf' || k === 'ck.cidade' || k === 'ck.uf')) { UI.ck[k.slice(3)] = k === 'ck.uf' ? String(v).toUpperCase().slice(0, 2) : v; UI.ck.end = endOf(UI.ck); if (ch) render(); return; }
      var r = _si2(k, v, ch);
      if (meOnS(s) && UI.ck && UI.ck.modo === 'brasil' && /^ck\.(rua|num|comp|bairroTxt)$/.test(k)) UI.ck.end = endOf(UI.ck);
      return r;
    };
    live(['ck.cpf', 'ck.cidade', 'ck.uf', 'ck.rua', 'ck.num', 'ck.comp', 'ck.bairroTxt', 'ck.cep']);
    var _po = placeOrder;
    placeOrder = function () {
      var s = store(), c = UI.ck || {};
      if (c.modo === 'brasil' && meOnS(s)) {
        var miss = [];
        if (!c.meq) miss.push('frete (toque em Calcular)');
        if (!c.rua) miss.push('rua'); if (!c.num) miss.push('número'); if (!c.cidade) miss.push('cidade'); if (String(c.uf || '').length !== 2) miss.push('UF');
        var cpf = dg(c.cpf); if (cpf.length !== 11 && cpf.length !== 14) miss.push('CPF de quem recebe');
        if (miss.length) { c.err = 'Falta preencher: ' + miss.join(', ') + '.'; toast(c.err); render(); return; }
        c.end = endOf(c);
      }
      return _po.apply(this, arguments);
    };
  }
})();
