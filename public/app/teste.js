/* MINHAVIT · teste grátis de 18 dias + plano Essencial
   - no teste: o básico liberado e os recursos do Essencial com cadeado
   - teste acabou sem assinar: a loja sai do ar e o painel mostra só a assinatura */
var TESTE_DIAS = 18;
function essOn(s) { return !!s && s.plano === 'Essencial' && (!s.assin || (s.assin.status !== 'expirado' && s.assin.status !== 'suspenso')); }
function testeInfo(s) {
  var A = s.assin || (s.assin = {}); if (!A.testeFim) A.testeFim = Date.now() + TESTE_DIAS * 864e5;
  var ms = A.testeFim - Date.now(); return { fim: A.testeFim, dias: Math.max(0, Math.ceil(ms / 864e5)), acabou: ms <= 0 };
}
function lojaExpirada(s) { if (!s || essOn(s)) return false; var A = s.assin || {}; return A.status === 'expirado' || A.status === 'suspenso' || testeInfo(s).acabou; }
/* o que é só do Essencial (aparece com cadeado no teste) */
var ESS = {
  msgs: ['Mensagens prontas por status', 'Avisa o cliente no WhatsApp a cada etapa do pedido com um toque.'],
  pix: ['Desconto no Pix', 'Quem paga no Pix ganha desconto, mostrado em todos os produtos.'],
  promo: ['Promoção com contador', 'Capa com contagem regressiva da promoção.'],
  cupons: ['Cupons de desconto', 'Crie cupons como PRIMEIRA10 e divulgue no Instagram.'],
  fid: ['Cartão fidelidade', 'A cada X pedidos o cliente ganha um prêmio.'],
  mesa: ['Pedido na mesa (QR Code)', 'Um QR por mesa: o cliente pede sentado e o pedido chega com o número da mesa.'],
  comanda: ['Comanda impressa', 'Imprime o pedido na impressora térmica, até sozinho ao aceitar.'],
  relat: ['Relatórios', 'Faturamento, ticket médio, mais vendidos e melhores horários.'],
  caixa: ['Caixa do dia e extrato', 'Abrir e fechar caixa, sangria, suprimento e planilha.'],
  drv: ['App do entregador com a sua cara', '11 modelos de tela para o app do entregador.'],
  prods: ['Produtos ilimitados', 'No teste são até 15 produtos.']
};
var ESS_LIST = ['Produtos ilimitados', 'Pedido na mesa com QR Code', 'Mensagens prontas no WhatsApp', 'Cupons e cartão fidelidade', 'Desconto no Pix e promoção com contador', 'Comanda impressa (impressora térmica)', 'Relatórios, caixa e extrato', 'App do entregador com 11 modelos'];
var TESTE_LIST = ['Cardápio ou vitrine completa', 'Pedidos ilimitados', 'Pix direto na sua conta', 'Pedido pelo WhatsApp', 'Todos os modelos de loja', 'Entregas, retirada e app do entregador (modelo padrão)', 'Até 15 produtos'];

(function () {
  if (window.MV_MODE !== 'painel' && !window.MV_DEMO) return;
  /* lojas de exemplo antigas no plano "Grátis" viram teste */
  try { (ST.stores || []).forEach(function (s) { if (s.plano === 'Grátis') s.plano = 'Teste grátis'; }); } catch (e) {}

  function lockSheet() {
    var k = UI.essLock; if (!k) return ''; var F = ESS[k] || ['Recurso do Essencial', ''], s = store(), T = testeInfo(s);
    return '<div class="scrim" data-act="essx"><div class="ups esssh" data-stop="1" role="dialog" aria-label="Recurso do plano Essencial"><button class="x" data-act="essx" aria-label="Fechar">' + ic('x', 20) + '</button><div class="esslk">' + ic('lock', 26) + '</div><small class="mut">Só no plano Essencial</small><h2>' + esc(F[0]) + '</h2><p class="mut" style="margin:0">' + esc(F[1]) + '</p>' +
      '<ul class="essul">' + ESS_LIST.map(function (x) { return '<li>' + ic('check', 15, 3) + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<button class="btn p" data-act="essgo" style="width:100%">Assinar o Essencial · R$ 39/mês</button><small class="mut" style="text-align:center">' + (T.acabou ? 'Seu teste grátis acabou.' : 'Seu teste grátis acaba em ' + T.dias + ' dia' + (T.dias === 1 ? '' : 's') + '.') + ' Sem fidelidade, sem comissão por venda.</small></div></div>';
  }
  function banner(s) {
    if (essOn(s) || UI.tab === 'plano') return ''; var T = testeInfo(s);
    return '<div class="tsban' + (T.dias <= 3 ? ' warn' : '') + '"><span>' + ic('clock', 18) + '<span><b>Teste grátis: ' + (T.dias ? 'falta' + (T.dias === 1 ? '' : 'm') + ' ' + T.dias + ' dia' + (T.dias === 1 ? '' : 's') : 'último dia') + '</b><small>Depois, a loja sai do ar até você assinar.</small></span></span><button class="btn sm p" data-act="tab" data-v="plano">Assinar</button></div>';
  }
  function expirada(s) {
    return '<div class="pn"><main class="main tsexp"><div class="card tsexpc"><div class="esslk bad">' + ic('lock', 28) + '</div><h1>Seu teste grátis acabou</h1><p>A loja <b>' + esc(s.nome) + '</b> está fora do ar e não recebe pedidos. <b>Nada foi apagado:</b> produtos, pedidos e configurações continuam aqui. Assinou, volta tudo na hora.</p><button class="btn p" data-act="planpay" data-v="Essencial" style="width:100%">' + ic('pix', 18) + ' Assinar o Essencial e voltar ao ar · R$ 39/mês</button></div>' + pPlano(s) + '</main></div>' + planModal() + lockSheet();
  }

  /* página Meu plano (sem simulação) */
  pPlano = function (s) {
    var A = s.assin || {}, an = !!UI.anual, ess = essOn(s), T = testeInfo(s), v = an ? 39000 : 3900;
    var head;
    if (ess) {
      var dias = Math.ceil(((A.venc || Date.now()) - Date.now()) / 864e5);
      head = '<div class="card plh6"><div class="row" style="justify-content:space-between"><div><small class="mut">Seu plano</small><h2 style="font-size:26px">Essencial</h2></div>' + (A.status === 'atrasado' ? '<span class="pill warn">Vencido · pague em até 3 dias</span>' : '<span class="pill ok">Em dia</span>') + '</div><div class="pli6"><div><span>Válido até</span><b>' + dmy(A.venc || Date.now()) + (dias > 0 ? ' · ' + dias + ' dias' : '') + '</b></div><div><span>Forma</span><b>Pix</b></div></div><button class="btn p" data-act="planpay" data-v="Essencial">' + ic('pix', 18) + ' ' + (A.status === 'atrasado' ? 'Pagar agora com Pix' : 'Renovar com Pix') + '</button></div>';
    } else {
      head = '<div class="card plh6 tshead' + (T.acabou ? ' bad' : '') + '"><div class="row" style="justify-content:space-between"><div><small class="mut">Seu plano</small><h2 style="font-size:26px">Teste grátis</h2></div>' + (T.acabou ? '<span class="pill" style="background:#FDECEA;color:#B42318">Acabou</span>' : '<span class="pill warn">' + T.dias + ' dia' + (T.dias === 1 ? '' : 's') + ' restante' + (T.dias === 1 ? '' : 's') + '</span>') + '</div>' +
        '<div class="tsbar"><i style="width:' + Math.min(100, Math.max(4, Math.round((TESTE_DIAS - T.dias) / TESTE_DIAS * 100))) + '%"></i></div><p class="mut" style="margin:6px 0 0;font-size:14px">' + (T.acabou ? 'A loja está fora do ar.' : 'O teste vai até ' + dmy(T.fim) + '. Depois disso a loja sai do ar até você assinar.') + '</p></div>';
    }
    var rows = TESTE_LIST.slice(0, 6).map(function (x) { return [x, 1, 1]; }).concat([['Produtos', 'até 15', 'ilimitados']]).concat(ESS_LIST.slice(1).map(function (x) { return [x, 0, 1]; }));
    var cell = function (v) { return v === 1 ? '<span class="tsy">' + ic('check', 15, 3) + '</span>' : v === 0 ? '<span class="tsn">' + ic('lock', 13) + '</span>' : '<span class="tst">' + esc(v) + '</span>'; };
    var cmp = '<div class="card tscard"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h3>Teste grátis × Essencial</h3><div class="seg"><button class="' + (an ? '' : 'on') + '" data-act="anual" data-v="0">Mensal</button><button class="' + (an ? 'on' : '') + '" data-act="anual" data-v="1">Anual</button></div></div>' +
      '<div class="tstab"><div class="tsth"><span></span><b>Teste<small>R$ 0 · 18 dias</small></b><b class="pro">Essencial<small>' + (an ? 'R$ 32,50/mês' : 'R$ 39/mês') + '</small></b></div>' + rows.map(function (r) { return '<div class="tstr"><span>' + esc(r[0]) + '</span>' + cell(r[1]) + cell(r[2]) + '</div>'; }).join('') + '</div>' +
      '<p class="tsan">' + (an ? 'R$ 390 por ano (2 meses grátis)' : 'R$ 1,30 por dia · sem fidelidade · sem comissão por venda') + '</p>' +
      (ess && A.status !== 'atrasado' ? '<div class="pill ok" style="align-self:flex-start">Seu plano atual: Essencial</div>' : '<button class="btn p" data-act="planpay" data-v="Essencial" style="width:100%">' + ic('pix', 18) + ' Assinar o Essencial · ' + brl(v) + (an ? '/ano' : '/mês') + '</button>') + '</div>';
    var how = '<div class="card"><h3>Como funciona</h3><div class="d4how" style="margin-top:8px">' + [['18 dias grátis', 'Tudo o que é básico liberado para você montar a loja e vender.'], ['Pagou no Pix, liberou', 'O Essencial ativa na hora, sozinho, quando o Pix cai.'], ['Se não pagar', 'Quando o teste ou a mensalidade acaba (com 3 dias de tolerância), a loja sai do ar. Nada é apagado.'], ['Sem fidelidade', 'Cancele quando quiser. Sem comissão por venda.']].map(function (x, i) { return '<div><i>' + (i + 1) + '</i><span><b>' + x[0] + '</b>' + x[1] + '</span></div>'; }).join('') + '</div></div>';
    var hist = (A.hist || []).length ? '<div class="card"><h3>Pagamentos</h3>' + A.hist.slice().reverse().map(function (x) { return '<div class="row" style="justify-content:space-between;padding:8px 0;border-top:1px solid var(--line)"><span>' + dmy(x.t) + ' · ' + esc(x.m) + '</span><b>' + brl(x.v) + ' ✓</b></div>'; }).join('') + '</div>' : '';
    return '<h2 style="font-size:22px">Meu plano</h2>' + head + cmp + how + hist;
  };
  XT.plano = function (s) { return pPlano(s); };

  /* ações bloqueadas no teste */
  function guard(name, key, test) {
    var f = ACT[name]; if (!f) return;
    ACT[name] = function (d) { var s = store(); if (!essOn(s) && (!test || test(d))) { UI.essLock = key; return; } return f.apply(this, arguments); };
  }
  guard('msgsw', 'msgs');
  guard('vjpix', 'pix', function (d) { return +d.v > 0; }); guard('vjpromo', 'promo', function () { var s = store(); return !(s.lp && s.lp.promo && s.lp.promo.on); }); guard('vjrapido', 'promo');
  var _rs = ACT.recsw;
  ACT.recsw = function (d) { var s = store(); if (!essOn(s) && ['cupons', 'fid', 'mesa', 'comanda'].indexOf(d.v) >= 0) { var R = recOf(s)[d.v]; if (!(R && R.on)) { UI.essLock = d.v; return; } } return _rs.apply(this, arguments); };
  ['mesadd', 'mesprint1', 'mesprintall', 'impcon', 'impteste', 'cpnew', 'cpadd'].forEach(function (n) { guard(n, n.indexOf('mes') === 0 ? 'mesa' : n.indexOf('imp') === 0 ? 'comanda' : 'cupons'); });
  var _tab = ACT.tab;
  ACT.tab = function (d) { var s = store(); if (!essOn(s) && (d.v === 'relat' || d.v === 'mesas')) { UI.essLock = d.v === 'relat' ? 'relat' : 'mesa'; return; } return _tab.apply(this, arguments); };
  ACT.essx = function () { UI.essLock = null; };
  ACT.essgo = function () { UI.essLock = null; UI.tab = 'plano'; window.scrollTo(0, 0); };
  /* atalhos para o caixa e o extrato (são páginas separadas) */
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="/caixa"],a[href="/extrato"]'); if (!a) return; var s = store(); if (s && !essOn(s)) { e.preventDefault(); UI.essLock = 'caixa'; render(); } }, true);

  /* cadeado nos cartões do Essencial */
  var MARK = [['[data-act="msgsw"]', 'msgs'], ['[data-act="vjpix"]', 'pix'], ['[data-act="recsw"][data-v="cupons"]', 'cupons'], ['[data-act="recsw"][data-v="fid"]', 'fid'], ['[data-act="recsw"][data-v="mesa"]', 'mesa'], ['[data-act="recsw"][data-v="comanda"]', 'comanda'], ['[data-act="tab"][data-v="mesas"]', 'mesa']];
  function decorate() {
    var s = store(); if (!s || essOn(s)) return;
    MARK.forEach(function (m) {
      document.querySelectorAll('.main ' + m[0]).forEach(function (el) {
        var c = el.closest('.card,section'); if (!c || c.classList.contains('essc')) return; c.classList.add('essc');
        if (!c.querySelector('.essnote')) c.insertAdjacentHTML('beforeend', '<button class="essnote" data-act="esslk" data-v="' + m[1] + '">' + ic('lock', 15) + '<span>Disponível no plano <b>Essencial</b>. Toque para ver.</span></button>');
        var h = c.querySelector('h3'); if (h && !h.querySelector('.essb')) h.insertAdjacentHTML('beforeend', ' <button class="essb" data-act="esslk" data-v="' + m[1] + '">' + ic('lock', 12) + ' Essencial</button>');
      });
    });
    document.querySelectorAll('.bnav [data-v="relat"],.tabs [data-v="relat"],nav [data-v="relat"]').forEach(function (b) { if (!b.querySelector('.essdot')) b.insertAdjacentHTML('beforeend', '<i class="essdot">' + ic('lock', 10) + '</i>'); });
    document.querySelectorAll('.main a[href="/caixa"],.main a[href="/extrato"]').forEach(function (a) { if (!a.querySelector('.essb')) { var b = a.querySelector('b,strong'); (b || a).insertAdjacentHTML('beforeend', ' <span class="essb">' + ic('lock', 12) + ' Essencial</span>'); } });
  }
  ACT.esslk = function (d) { UI.essLock = d.v; };

  var _rp = renderPainel;
  renderPainel = function () {
    var s = store(); if (s && lojaExpirada(s)) return expirada(s);
    var h = _rp(); if (!s) return h;
    h = h.replace(/<div class="pban6 (warn|bad)">[\s\S]*?<\/button><\/div>/, '');
    if (!essOn(s)) h = h.replace('<main class="main">', '<main class="main">' + banner(s));
    return h + lockSheet();
  };
  var _r = render;
  render = function () { _r.apply(this, arguments); try { decorate(); } catch (e) {} };
  try { render(); } catch (e) {}
})();
