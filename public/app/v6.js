/* MINHAVIT v6 — pagamentos claros e automáticos para todo lojista:
   Mercado Pago, conta automática (sem Mercado Pago) ou Pix na chave com comprovante conferido;
   Pix com contador, expirar, gerar de novo, desistir, pago depois do prazo; e "Meu plano" (mensalidade) */

IC.bank = IC.bank || 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18';
IC.card = IC.card || 'M3 6h18v12H3zM3 10h18';
var PIX_MIN = 15;

/* ---------- como a loja recebe ---------- */
function recebOf(s) {
  if (!s.receb) s.receb = s.pag && s.pag.mp ? { modo: 'mp', mpOk: true, mpEmail: 'financeiro@' + s.slug + '.com.br', auto: {}, chave: { tipo: 'Celular', v: '', nome: '' } } : { modo: 'chave', mpOk: false, auto: {}, chave: { tipo: 'Celular', v: '', nome: '' } };
  return s.receb;
}
function autoOk(s) { var R = recebOf(s); return R.modo === 'mp' && !!R.mpOk; }
function syncPag(s) { var R = recebOf(s), ok = autoOk(s); s.pag.mp = ok; s.pag.pixManual = R.modo === 'chave' && !!String(R.chave && R.chave.v || '').trim(); }
ST.stores.forEach(function (s) { recebOf(s); syncPag(s); });
pagNome = function (m) { return { pix: 'Pix (confirmação automática)', cartao: 'Cartão de crédito online', pixmanual: 'Pix na chave da loja', dinheiro: 'Dinheiro na entrega', cartaoentrega: 'Cartão na entrega' }[m] || m; };
function pixCode(s, o) { var R = recebOf(s); return '00020126' + (R.modo === 'chave' ? '360014br.gov.bcb.pix01' + String(R.chave.v).replace(/\D/g, '').slice(0, 14) : '580014br.gov.bcb.pix0136' + o.id + '-mvit') + '5204000053039865406' + (o.total / 100).toFixed(2) + '5802BR59' + String(R.chave.nome || s.nome).slice(0, 20).toUpperCase() + '6009' + s.cidade.split('/')[0].toUpperCase().slice(0, 15) + '6304A1F3'; }

/* ---------- checkout ---------- */
var _rc6 = renderCheckout;
renderCheckout = function (s) {
  if (['pix', 'pixchave', 'pixexp', 'pixok'].indexOf(UI.ckStep) >= 0) return pay6(s);
  var h = _rc6(s), R = recebOf(s);
  h = h.split('Aprovação na hora · Mercado Pago').join('Aprovação na hora, automática').split('Até 3x · Mercado Pago').join('Até 3x, aprovação na hora').replace("Pix direto para a loja', 'A loja confere e confirma'", '').split('Pix direto para a loja').join('Pix na chave da loja').split('A loja confere e confirma').join('Pague e envie o comprovante');
  if (R.modo === 'auto') h = h.split('Mercado Pago · pagamento seguro').join('Pagamento seguro');
  return h;
};
function steps6(n) { return '<div class="pst">' + ['Pedido feito', 'Pagamento', 'Confirmado'].map(function (t, i) { return '<span class="' + (i < n ? 'ok' : i === n ? 'cur' : '') + '"><i>' + (i < n ? '✓' : i + 1) + '</i>' + t + '</span>'; }).join('<b></b>') + '</div>'; }
function left6(o) { return Math.max(0, (o.pixExp || 0) - Date.now()); }
function mmss(ms) { var t = Math.ceil(ms / 1000), m = Math.floor(t / 60), x = t % 60; return m + ':' + (x < 10 ? '0' : '') + x; }
function pay6(s) {
  var o = ST.orders.find(function (x) { return x.id === UI.orderId; }), R = recebOf(s); if (!o) { UI.ckStep = null; return ''; }
  var head = '<span class="pill" style="background:#E6F4FB;color:#0B6E99;margin-top:20px">' + ic('lock', 14) + ' ' + (R.modo === 'mp' ? 'Mercado Pago · pagamento seguro' : 'Pagamento seguro') + '</span>';
  var total = '<p class="pt6">Pedido #' + o.num + ' · <strong>' + brl(o.total) + '</strong></p>';
  var demo = function (b) { return '<div class="pdemo"><span>Demonstração</span>' + b + '</div>'; };
  if (UI.ckStep === 'pixok') return '<div class="ck c6"><div class="pok6">' + ic('check', 54, 3) + '</div><h1>Pagamento confirmado!</h1><p class="pt6">O Pix de ' + brl(o.total) + ' foi recebido. A loja já está com o seu pedido.</p>' + steps6(3) + '<p class="mut6">Abrindo o acompanhamento…</p></div>';
  if (UI.ckStep === 'pixexp') return '<div class="ck c6">' + head + '<div class="pexp6">' + ic('clock', 46, 2) + '</div><h1>O tempo do Pix acabou</h1><p class="pt6">O prazo do pedido #' + o.num + ' terminou. Confira no seu banco se o pagamento foi concluído.</p><button class="go6" data-act="pxnew">Fazer novo pedido</button><button class="btn6" data-act="pxswap">Trocar forma de pagamento</button><p class="mut6">Pagou após o prazo? Fale com a loja para confirmar o estoque ou combinar o reembolso.</p></div>';
  if (UI.ckStep === 'pixchave') {
    var c = o.comp || {};
    return '<div class="ck c6">' + head + '<h1>Pague com Pix</h1>' + total + steps6(1) + '<div class="pbox6">' + qrSVG(o.num + 3) + '<div class="pk6"><span>Chave Pix (' + esc(R.chave.tipo) + ')</span><b>' + esc(R.chave.v) + '</b><span>Recebedor</span><b>' + esc(R.chave.nome) + '</b></div><button class="btn6" data-act="pxcopy">' + ic('copy', 18) + ' Copiar Pix copia e cola</button><small class="mut6">O valor já vai preenchido. Confira se o recebedor é <b>' + esc(R.chave.nome) + '</b>.</small></div>' +
      '<div class="bx6"><h3><i>2</i> Envie o comprovante</h3>' + (c.checking ? '<div class="pchk6"><span class="spin6"></span> Lendo comprovante…</div>' : c.verdict ? '<div class="pcok6"><span><b>Comprovante enviado</b>A loja precisa confirmar o dinheiro no banco antes de preparar o pedido.</span></div><button class="go6" data-act="pxdone">Ver meu pedido</button>' : '<label class="go6" style="cursor:pointer">' + ic('img', 18) + ' Enviar print do comprovante<input type="file" accept="image/*" data-files="comp" style="display:none"></label><p class="mut6">A leitura ajuda a loja a conferir. O pagamento só é confirmado após a conferência no banco.</p>' + demo('<button data-act="pxfake">Simular: enviar comprovante</button>')) + '</div>' +
      (c.ok ? '' : '<p class="mut6">Reservamos seu pedido por ' + mmss(left6(o)) + ' · <span id="pxcd"></span></p><button class="btn6" data-act="pxswap">Trocar forma de pagamento</button><button class="lnk6" data-act="pxquit">Cancelar pedido</button>') + '</div>';
  }
  var l = left6(o), pct = Math.round(l / (PIX_MIN * 60000) * 100);
  return '<div class="ck c6">' + head + '<h1>Pague com Pix</h1>' + total + steps6(1) + '<div class="pbox6">' + qrSVG(o.num) + '<button class="go6" data-act="pxcopy">' + ic('copy', 18) + ' Copiar código Pix</button><div class="pcd6"><div><span>Expira em</span><b id="pxcd">' + mmss(l) + '</b></div><i><em id="pxbar" style="width:' + pct + '%"></em></i></div><div class="pwait6"><span class="dot6"></span> Aguardando pagamento… esta tela muda sozinha quando o banco confirmar.</div></div><ol class="how6"><li>Abra o app do seu banco</li><li>Escolha Pix › Copia e cola (ou leia o QR Code)</li><li>Cole o código e confirme. Pronto!</li></ol><button class="btn6" data-act="pxswap">Trocar forma de pagamento</button><button class="lnk6" data-act="pxquit">Cancelar pedido</button>' + demo('<button data-act="approve">Simular: cliente pagou</button><button data-act="pxexpire">Simular: deixar expirar</button>') + '</div>';
}
var _place6 = placeOrder;
placeOrder = function () {
  var before = UI.orderId, pag = UI.ck && UI.ck.pag; _place6();
  if (UI.orderId === before) return;
  var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (!o) return;
  if (o.pag.metodo === 'pix' || o.pag.metodo === 'pixmanual') { o.pixExp = Date.now() + (o.pag.metodo === 'pixmanual' ? 30 : PIX_MIN) * 60000; save(); }
  if (pag === 'pixmanual') { UI.ckStep = 'pixchave'; setTimeout(function () { go('loja'); render(); }, 0); }
};
startPixTimer = function (o) { clearTimeout(pixT); };
approve = function (id) { var o = ST.orders.find(function (x) { return x.id === id; }); clearTimeout(pixT); if (o && o.etapa === 0) { o.pag.status = 'pago'; advance(o); save(); } if (UI.ckStep === 'cartao') { UI.ckStep = null; UI.ck = {}; go('pedido'); toast('Pagamento aprovado'); return; } UI.ckStep = 'pixok'; render(); setTimeout(function () { if (UI.ckStep === 'pixok') { UI.ckStep = null; UI.ck = {}; go('pedido'); } }, 2200); };
function expire6(o, why) { o.cancelado = true; o.naoPago = why || 'expirado'; o.pag.status = why === 'desistiu' ? 'cancelado' : 'expirado'; o.hist.push({ t: Date.now(), s: why === 'desistiu' ? 'Cliente desistiu do pagamento' : 'Pix expirou sem pagamento' }); delete UI.fresh[o.id]; save(); }
function late6(o) { o.tarde = true; o.pag.status = 'pago'; o.hist.push({ t: Date.now(), s: 'Pix recebido depois do prazo · conferir estoque e atender ou reembolsar' }); UI.fresh[o.id] = 1; var s = store(o.storeId); if (recOf(s).som.on) beep(recOf(s).som.tipo); save(); }
/* relógio do Pix */
setInterval(function () {
  ST.orders.forEach(function (o) { if (o.etapa === 0 && !o.cancelado && o.pixExp && Date.now() > o.pixExp && !(o.comp && o.comp.ok)) { expire6(o, 'expirado'); if (UI.orderId === o.id && (UI.ckStep === 'pix' || UI.ckStep === 'pixchave')) { UI.ckStep = 'pixexp'; render(); } } });
  var el = document.getElementById('pxcd'), o2 = ST.orders.find(function (x) { return x.id === UI.orderId; });
  if (el && o2 && UI.ckStep === 'pix') { el.textContent = mmss(left6(o2)); var b = document.getElementById('pxbar'); if (b) b.style.width = Math.round(left6(o2) / (PIX_MIN * 60000) * 100) + '%'; }
}, 1000);

/* comprovante (Pix na chave) */
function fakeComp(o, s) { var R = recebOf(s); return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420"><rect width="300" height="420" fill="#fff"/><rect width="300" height="70" fill="#820AD1"/><text x="20" y="44" font-family="Arial" font-size="20" fill="#fff" font-weight="700">Comprovante Pix</text><text x="20" y="110" font-family="Arial" font-size="13" fill="#666">Valor</text><text x="20" y="140" font-family="Arial" font-size="28" font-weight="700" fill="#111">' + brl(o.total) + '</text><text x="20" y="190" font-family="Arial" font-size="13" fill="#666">Para</text><text x="20" y="212" font-family="Arial" font-size="16" fill="#111">' + esc(R.chave.nome) + '</text><text x="20" y="260" font-family="Arial" font-size="13" fill="#666">Data</text><text x="20" y="282" font-family="Arial" font-size="16" fill="#111">Hoje, ' + hhmm(Date.now()) + '</text><text x="20" y="330" font-family="Arial" font-size="13" fill="#666">ID da transação</text><text x="20" y="352" font-family="Arial" font-size="12" fill="#111">E1823' + o.id.toUpperCase() + '2026</text></svg>'); }
function checkComp(o, img) { o.comp = { img: img, checking: true }; save(); render(); setTimeout(function () { o.comp.checking = false; o.comp.ok = true; o.comp.t = Date.now(); o.hist.push({ t: Date.now(), s: 'Comprovante enviado e conferido' }); UI.fresh[o.id] = 1; var s = store(o.storeId); if (recOf(s).som.on) beep(recOf(s).som.tipo); save(); render(); toast('Comprovante conferido ✓'); }, 1600); }
document.addEventListener('change', function (e) {
  var f = e.target.getAttribute && e.target.getAttribute('data-files'); if (f !== 'comp' || !e.target.files[0]) return;
  var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (!o) return;
  resizeFile(e.target.files[0], function (url) { checkComp(o, url); });
});

/* acompanhamento: comprovante e pedido não pago */
var _rp6 = renderPedido;
renderPedido = function () {
  var h = _rp6(), o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (!o) return h;
  var s = store(o.storeId), ex = '';
  if (o.naoPago && !o.tarde) ex = '<div class="bx" style="text-align:center;gap:10px"><b style="font-size:18px">' + (o.naoPago === 'desistiu' ? 'Pedido cancelado' : 'Prazo do pedido encerrado') + '</b><span style="color:var(--mt);font-size:14px">' + (o.comp && o.comp.verdict ? 'Seu comprovante foi enviado. A loja vai conferir se o Pix entrou e falar com você.' : 'Se você pagou, fale com a loja e envie o comprovante. Se não pagou, faça um novo pedido.') + '</span><button class="go6" data-act="pxagain" data-id="' + o.id + '">Fazer o pedido de novo</button></div>';
  else if (o.pag.metodo === 'pixmanual' && o.etapa === 0) ex = '<div class="bx" style="gap:10px">' + (o.comp && o.comp.verdict ? '<b>Comprovante recebido</b><span style="color:var(--mt);font-size:14px">A loja vai confirmar o recebimento no banco. O comprovante sozinho não confirma o pagamento.</span>' : '<b>Aguardando pagamento</b><span style="color:var(--mt);font-size:14px">Após pagar, envie o comprovante para a loja conferir.</span><button class="go6" data-act="pxreopen">Ver Pix e enviar comprovante</button>') + '</div>';
  if (o.tarde) ex += '<div class="bx" style="flex-direction:row;gap:10px;align-items:center"><span class="pill warn">Pago depois do prazo</span><span style="font-size:14px;color:var(--mt)">A loja vai conferir o estoque e falar com você sobre o atendimento ou reembolso.</span></div>';
  return ex ? h.replace('<a class="btn" href="#" data-act="wa"', ex + '<a class="btn" href="#" data-act="wa"') : h;
};
VIEWS.pedido = function () { return renderPedido(); };

/* ---------- painel: aba Não pagos e Pix na chave ---------- */
PF.splice(5, 0, ['np', 'Não pagos', []]);
PF.find(function (x) { return x[0] === 'canc'; })[2] = [6];
STC.splice(5, 0, '#8A93A8');
pfList = function (os, k) { var f = PF.find(function (x) { return x[0] === k; }); return os.filter(function (o) { return k === 'np' ? !!o.naoPago : k === 'canc' ? o.cancelado && !o.naoPago : !o.cancelado && f[2].indexOf(o.etapa) >= 0; }); };
var _oc6 = orderCard;
orderCard = function (o, s) {
  var h = _oc6(o, s);
  if (o.naoPago) {
    var msg = 'Oi, ' + o.cliente.n.split(' ')[0] + '! Vi que seu pedido #' + o.num + ' na ' + s.nome + ' ficou sem pagamento. Quer que eu reabra para você?';
    h = h.replace('>Cancelado<', '>' + (o.naoPago === 'desistiu' ? 'Cliente desistiu' : 'Pix expirou') + '<');
    h = h.replace(/<\/div><\/article>$/, '<button class="btn sm" data-act="copy" data-v="' + esc(msg) + '">' + waIcon(16) + ' Chamar</button>' + (o.pag.metodo === 'pixmanual' ? '<button class="btn sm p" data-act="pxlate" data-id="' + o.id + '">Recebi o Pix</button>' : '<button class="btn sm" data-act="pxlate" data-id="' + o.id + '" title="Demonstração">Simular: Pix caiu depois</button>') + '</div></article>');
  }
  if (o.entrega?.tipo === 'local' && o.pag.metodo === 'pixzap' && o.pag.status !== 'pago' && !o.cancelado) h = h.replace(/<button[^>]*data-act="adv"[^>]*>[\s\S]*?<\/button>/g, '<button class="btn p oc-go" data-act="adv" data-id="' + esc(o.id) + '">Conferir Pix no banco</button>');
  if (o.pag.metodo === 'pixmanual' && o.etapa === 0 && !o.cancelado) h = h.replace('<span class="oc-tags">', '<span class="oc-tags">' + (o.comp && o.comp.verdict ? '<span class="pill warn">Comprovante recebido · conferir no banco</span>' : '<span class="pill warn">Sem comprovante ainda</span>')).replace('Confirmar Pix recebido', 'Pix recebido ✓');
  if (o.tarde) h = h.replace('<span class="oc-tags">', '<span class="oc-tags"><span class="pill" style="background:#EDE7FF;color:#5B21B6">Pago depois do prazo</span>');
  if (o.pag.metodo === 'pix' && o.etapa === 0 && !o.cancelado && o.pixExp) h = h.replace('Simular pagamento aprovado', 'Aguardando Pix · ' + mmss(left6(o)));
  return h;
};
var _dr6 = drawerHTML;
drawerHTML = function () { var h = _dr6(), o = ST.orders.find(function (x) { return x.id === UI.drawer; }); if (o && o.comp && o.comp.img) h = h.replace('<button class="btn" data-act="comanda"', '<div class="cmpv"><img src="' + o.comp.img + '" alt="Comprovante do Pix"><span>Confira o recebimento no banco antes de confirmar</span></div><button class="btn" data-act="comanda"'); return h; };

/* ---------- Ajustes: como você recebe ---------- */
function rcv(k, R, icn, t, d, tag, body) { var on = R.modo === k; return '<div class="rcv' + (on ? ' on' : '') + '"><button class="rcvh" data-act="rcvmodo" data-v="' + k + '"><span class="rr"></span><span class="eic" style="background:' + (on ? 'var(--b)' : 'var(--soft)') + ';color:' + (on ? '#fff' : 'var(--b)') + '">' + ic(icn, 22) + '</span><span class="rt"><b>' + t + ' ' + tag + '</b><small>' + d + '</small></span></button>' + (on && body ? '<div class="rcvb">' + body + '</div>' : '') + '</div>'; }
function recebCard(s) {
  var R = recebOf(s), A = '<span class="pill ok" style="font-size:11px">Automático</span>', SA = '<span class="pill warn" style="font-size:11px">Confirma com 1 toque</span>';
  var mp = R.mpOk ? '<div class="pcok6">' + ic('check', 18, 3) + '<span><b>Mercado Pago conectado</b>' + esc(R.mpEmail || '') + ' · Pix e cartão confirmam sozinhos</span></div><button class="btn sm" data-act="mpoff">Desconectar</button>' : '<button class="btn p" data-act="mpcon">Conectar Mercado Pago</button><button class="btn" data-act="mpcreate">Não tenho conta: criar grátis</button><small class="mut">Leva 2 minutos e não muda o seu banco: você transfere para ele quando quiser.</small>';
  var au = R.auto.ok ? '<div class="pcok6">' + ic('check', 18, 3) + '<span><b>Conta de recebimento ativa</b>Pix e cartão confirmam sozinhos · saque automático todo dia às 18h para a chave ' + esc(R.auto.saque) + '</span></div>' : '<div class="cpg"><label class="lbl">CPF ou CNPJ<input class="inp" data-in="rc.doc" value="' + esc(R.auto.doc || '') + '" inputmode="numeric" placeholder="000.000.000-00"></label><label class="lbl">Data de nascimento<input class="inp" data-in="rc.nasc" value="' + esc(R.auto.nasc || '') + '" placeholder="dd/mm/aaaa"></label><label class="lbl">Sua chave Pix (qualquer banco)<input class="inp" data-in="rc.saque" value="' + esc(R.auto.saque || '') + '" placeholder="Para onde vai o dinheiro"></label></div><button class="btn p" data-act="autocreate">Criar minha conta de recebimento</button><small class="mut">A Mypeddi abre a conta para você na hora, em parceria com uma instituição de pagamento autorizada.</small>';
  var ch = '<div class="cpg"><label class="lbl">Tipo de chave<select class="inp" data-in="rc.tipo">' + ['Celular', 'CPF', 'CNPJ', 'E-mail', 'Aleatória'].map(function (x) { return '<option' + (R.chave.tipo === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label><label class="lbl">Chave Pix<input class="inp" data-in="rc.v" value="' + esc(R.chave.v || '') + '" placeholder="' + ({ Celular: '(75) 9 9999-0000', CPF: '000.000.000-00', CNPJ: '00.000.000/0001-00', 'E-mail': 'voce@email.com', 'Aleatória': 'Cole a chave aleatória' }[R.chave.tipo] || '') + '" autocomplete="off"></label><label class="lbl">Nome que aparece no banco<input class="inp" data-in="rc.nome" value="' + esc(R.chave.nome || '') + '" placeholder="Ex.: Maria da Silva" autocomplete="off"></label></div>' + (!String(R.chave.v || '').trim() ? '<div class="rcwarn">Coloque sua chave Pix. Sem ela, o Pix não aparece para o cliente.</div>' : '') + '<button class="btn p" data-act="rcsave" style="margin:12px 0;width:100%">Salvar dados do Pix</button><small class="mut">O cliente paga com o valor já preenchido e envia o comprovante. Confirme o recebimento no banco antes de tocar em "Pix recebido".</small>';
  return '<div class="card rcard6"><h3>Como você recebe</h3><p class="mut" style="margin:2px 0 10px;font-size:14px">Todo pedido é registrado, com qualquer opção. Aqui você só escolhe como o pagamento online é confirmado.</p>' +
    rcv('mp', R, 'card', 'Mercado Pago', 'Pix e cartão confirmados sozinhos. O dinheiro cai na sua conta Mercado Pago.', A, mp) +
    rcv('auto', R, 'bank', 'Conta automática (sem Mercado Pago)', 'A Mypeddi cria sua conta de recebimento. Tudo automático e o dinheiro vai para o seu banco.', A, au) +
    rcv('chave', R, 'pix', 'Pix na minha chave (qualquer banco)', 'Nubank, Caixa, Inter… O cliente envia o comprovante e você confere no banco.', SA, ch) +
    '<h3 style="margin-top:14px;font-size:15px">Pagamento no delivery</h3><p class="mut" style="font-size:13px">Por padrão, o pedido só entra no preparo após a confirmação do pagamento. Se habilitar a opção abaixo, o cliente pode pagar no momento em que recebe o pedido, nunca depois de consumir.</p>' +
    '<div class="row" style="justify-content:space-between;padding:10px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><span><strong>Permitir pagar na hora da entrega</strong><br><span class="mut" style="font-size:13px">Libera as formas presenciais marcadas abaixo para o delivery.</span></span><button type="button" class="sw' + (s.pag.entregaNaPorta === true ? ' on' : '') + '" data-act="pagsw" data-v="entregaNaPorta" aria-label="Permitir pagar na hora da entrega" aria-pressed="' + String(s.pag.entregaNaPorta === true) + '"></button></div>' +
    '<h3 style="margin-top:14px;font-size:15px">Formas presenciais</h3>' + [['dinheiro', 'Dinheiro', 'Na retirada ou na hora da entrega, se habilitada'], ['cartaoEntrega', 'Cartão (maquininha)', 'Na retirada ou na hora da entrega, se habilitada']].map(function (x) { return '<div class="row" style="justify-content:space-between;padding:10px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><span><strong>' + x[1] + '</strong><br><span class="mut" style="font-size:13px">' + x[2] + '</span></span><button type="button" class="sw' + (s.pag[x[0]] ? ' on' : '') + '" data-act="pagsw" data-v="' + x[0] + '" aria-label="' + x[1] + '" aria-pressed="' + String(!!s.pag[x[0]]) + '"></button></div>'; }).join('') + '</div>';
}
var _pc6 = pConfig;
pConfig = function (s) {
  var h = _pc6(s), A = assinOf(s);
  h = h.replace(/<div class="card"><h3 style="margin-bottom:10px">Formas de pagamento<\/h3>[\s\S]*?(?=<div class="card"><h3>Plano<\/h3>)/, recebCard(s));
  return h.replace(/<div class="card"><h3>Plano<\/h3>[\s\S]*$/, '<button class="card plink6" data-act="tab" data-v="plano"><span class="eic" style="background:var(--soft);color:var(--b)">' + ic('star', 22) + '</span><span style="flex:1;text-align:left"><b>Meu plano: ' + esc(s.plano) + '</b><small class="mut" style="display:block">' + ((s.plano === 'Grátis' || s.plano === 'Teste grátis') ? 'Sem mensalidade' : A.status === 'ok' ? 'Em dia · próxima cobrança ' + dmy(A.venc) : 'Mensalidade pendente') + '</small></span>' + ic('back', 18) + '</button>');
};

/* ---------- Meu plano (mensalidade da MINHAVIT) ---------- */
var PLANS = [
  { n: 'Teste grátis', m: 0, a: 0, f: ['18 dias para testar', 'Até 15 produtos', 'Cupons, QR de mesa, caixa e relatórios', 'Pedidos e Pix direto na sua conta', 'Sem cartão de crédito'] },
  { n: 'Essencial', m: 4990, a: 49900, f: ['Produtos ilimitados', 'Montadores Simples e Essencial', '10 modelos por categoria de cardápio', '2 solicitações de ingredientes por mês', 'Mypeddi 3D · Em breve', 'Pedidos por QR Code na mesa', 'Comanda impressa e WhatsApp', 'Cupons, desconto no Pix e fidelidade', 'Relatórios, caixa e extrato'] },
  { n: 'Max', m: 9790, a: 97900, f: ['Tudo do Essencial', 'Montador Max e catálogo completo de modelos', '6 solicitações de ingredientes por mês', 'Fila prioritária de ingredientes', 'Cadastro de ingredientes próprios', 'Mypeddi 3D · Em breve'] }
];
function paidPlan(name) {
  return PLANS.find(function (p) { return p.m && p.n.toLowerCase() === String(name).toLowerCase(); });
}
function planPaymentAllowed(s, p) {
  var A = s.assin || {};
  if (!p || A.metodo === 'cartao' || A.subStatus === 'pending' || A.subStatus === 'authorized') return false;
  var current = s.max ? 'Max' : s.plano;
  return !(paidPlan(current) && current !== p.n && A.venc > Date.now());
}
function dmy(t) { var d = new Date(t); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
function assinOf(s) { if (!s.assin) s.assin = { status: 'ok', venc: Date.now() + 12 * 864e5, metodo: 'pix', cartao: '', periodo: 'mensal', hist: s.plano === 'Grátis' ? [] : [{ t: Date.now() - 18 * 864e5, v: (PLANS.find(function (p) { return p.n === s.plano; }) || PLANS[1]).m, m: 'Pix' }, { t: Date.now() - 48 * 864e5, v: (PLANS.find(function (p) { return p.n === s.plano; }) || PLANS[1]).m, m: 'Pix' }] }; return s.assin; }
function pPlano(s) {
  var A = assinOf(s), P = PLANS.find(function (p) { return p.n === s.plano; }) || PLANS[0], an = !!UI.anual, dias = Math.ceil((A.venc - Date.now()) / 864e5);
  var st = s.plano === 'Grátis' && A.status !== 'suspenso' ? '<span class="pill gray">Sem mensalidade</span>' : A.status === 'ok' ? '<span class="pill ok">Em dia</span>' : A.status === 'atrasado' ? '<span class="pill warn">Vencida · ' + Math.max(0, 3 + dias) + ' dia(s) de tolerância</span>' : '<span class="pill" style="background:#FDECEA;color:#B42318">Recursos pausados</span>';
  var head = '<div class="card plh6"><div class="row" style="justify-content:space-between"><div><small class="mut">Seu plano</small><h2 style="font-size:26px">' + esc(s.plano) + (P.m ? ' · ' + brl(A.periodo === 'anual' ? P.a : P.m) + '<small class="mut" style="font-size:14px">/' + (A.periodo === 'anual' ? 'ano' : 'mês') + '</small>' : '') + '</h2></div>' + st + '</div>' +
    (A.status === 'suspenso' ? '<p style="margin:8px 0 0">A loja continua no ar, mas os recursos do ' + esc(A.anterior || 'plano pago') + ' estão pausados. <b>Pagou, volta tudo na hora.</b> Nada foi apagado.</p><button class="btn p" data-act="planpay" data-v="' + esc(A.anterior || 'Essencial') + '">Pagar e reativar o ' + esc(A.anterior || 'Essencial') + '</button>'
      : P.m ? '<div class="pli6"><div><span>Próxima cobrança</span><b>' + dmy(A.venc) + (A.status === 'ok' ? ' · em ' + dias + ' dias' : '') + '</b></div><div><span>Forma</span><b>' + (A.metodo === 'cartao' ? 'Cartão final ' + A.cartao + ' (automático)' : 'Pix todo mês') + '</b></div></div><div class="row"><button class="btn p" data-act="planpay" data-v="' + esc(s.plano) + '">' + ic('pix', 18) + ' Pagar agora com Pix</button><button class="btn" data-act="cardopen">' + ic('card', 18) + (A.metodo === 'cartao' ? ' Trocar cartão' : ' Cobrar no cartão todo mês') + '</button></div>' : '<p class="mut" style="margin:8px 0 0">Você usa a Mypeddi sem pagar nada. Mude de plano quando quiser.</p>') + '</div>';
  var how = '<div class="card"><h3>Como funciona a cobrança</h3><div class="d4how" style="margin-top:8px">' + [['Cartão de crédito', 'Cobra sozinho todo mês. Você não precisa lembrar.'], ['Pix todo mês', '3 dias antes, chega o Pix pelo WhatsApp. Pagou, renova na hora.'], ['Se atrasar', '3 dias de tolerância com aviso. Depois a loja vai para o Grátis, continua no ar e nada é apagado.'], ['Sem fidelidade', 'Cancele quando quiser. Sem comissão por venda em nenhum plano.']].map(function (x, i) { return '<div><i>' + (i + 1) + '</i><span><b>' + x[0] + '</b>' + x[1] + '</span></div>'; }).join('') + '</div></div>';
  var plans = '<div class="row" style="justify-content:space-between;margin-top:4px"><h3>Planos</h3><div class="seg"><button class="' + (an ? '' : 'on') + '" data-act="anual" data-v="0">Mensal</button><button class="' + (an ? 'on' : '') + '" data-act="anual" data-v="1">Anual · 2 meses grátis</button></div></div><div class="plg6">' + PLANS.map(function (p) { var cur = p.n === s.plano; return '<div class="plc6' + (cur ? ' on' : '') + (p.n === 'Max' ? ' pro' : '') + '">' + (p.n === 'Max' ? '<span class="plb6">Prioridade</span>' : '') + '<b>' + p.n + '</b><div class="plp6">' + (p.m ? brl(an ? Math.round(p.a / 12) : p.m) + '<small>/mês</small>' : 'R$ 0') + '</div>' + (an && p.a ? '<small class="mut">' + brl(p.a) + ' por ano</small>' : '<small class="mut">&nbsp;</small>') + '<ul>' + p.f.map(function (x) { return '<li>' + ic('check', 14, 3) + x + '</li>'; }).join('') + '</ul>' + (cur ? '<span class="btn" style="justify-content:center;opacity:.7">Plano atual</span>' : p.m ? '<button class="btn p" data-act="planpay" data-v="' + p.n + '">Assinar ' + p.n + '</button>' : '<button class="btn" data-act="planfree">Mudar para o Grátis</button>') + '</div>'; }).join('') + '</div>';
  var hist = A.hist.length ? '<div class="card"><h3>Pagamentos</h3>' + A.hist.slice().reverse().map(function (x) { return '<div class="row" style="justify-content:space-between;padding:8px 0;border-top:1px solid var(--line)"><span>' + dmy(x.t) + ' · ' + esc(x.m) + '</span><b>' + brl(x.v) + ' ✓</b></div>'; }).join('') + '</div>' : '';
  var demo = '<div class="card" style="border-style:dashed"><h3>Demonstração</h3><p class="mut" style="margin:4px 0 8px;font-size:14px">Veja o que acontece quando a mensalidade atrasa.</p><div class="row"><button class="btn sm" data-act="plsim" data-v="atrasado">Simular: mensalidade venceu</button><button class="btn sm" data-act="plsim" data-v="suspenso">Simular: passaram 3 dias</button><button class="btn sm" data-act="plsim" data-v="ok">Voltar ao normal</button></div></div>';
  return '<h2 style="font-size:22px">Meu plano</h2>' + head + plans + how + hist + demo;
}
function planModal() {
  var M = UI.payPlan, s = store(); if (!M) return '';
  if (M.card) return '<div class="scrim" data-act="pmclose"><div class="ups" data-stop="1"><button class="x" data-act="pmclose" aria-label="Fechar">' + ic('x', 20) + '</button><h2>Cobrar no cartão todo mês</h2><label class="lbl">Número do cartão<input class="inp" value="4235 6477 2802 4242" inputmode="numeric"></label><div class="cpg"><label class="lbl">Validade<input class="inp" value="08/31"></label><label class="lbl">CVV<input class="inp" value="123"></label></div><label class="lbl">Nome no cartão<input class="inp" value="' + esc(s.nome.toUpperCase()) + '"></label><button class="btn p" data-act="cardsave">Salvar cartão</button><small class="mut" style="text-align:center">Demonstração. O cartão fica guardado com a empresa de pagamento, não na Mypeddi.</small></div></div>';
  var P = PLANS.find(function (p) { return p.n === M.plano; }), v = UI.anual ? P.a : P.m;
  return '<div class="scrim" data-act="pmclose"><div class="ups" data-stop="1" style="text-align:center;align-items:center"><button class="x" data-act="pmclose" aria-label="Fechar">' + ic('x', 20) + '</button><small class="mut">Mypeddi · plano ' + esc(P.n) + ' ' + (UI.anual ? 'anual' : 'mensal') + '</small><h2>Pague ' + brl(v) + ' com Pix</h2>' + qrSVG(v % 97 + 11) + '<button class="btn" data-act="copy" data-v="00020126580014br.gov.bcb.pix0136minhavit-plano-' + s.id + '">' + ic('copy', 18) + ' Copiar código Pix</button><p class="mut" style="font-size:13px;margin:0">Quando o banco confirmar, o plano ativa sozinho.</p><button class="btn p" data-act="plpaid" style="width:100%">Simular: paguei</button></div></div>';
}
TABS.push(['plano', 'Meu plano', 'star']);
XT.plano = function (s) { return pPlano(s); };
var _rp6p = renderPainel;
renderPainel = function () {
  var s = store(), A = assinOf(s), h = _rp6p();
  if (A.status !== 'ok' && UI.tab !== 'plano') { var b = A.status === 'atrasado' ? '<div class="pban6 warn">' + ic('clock', 20) + '<span><b>Sua mensalidade venceu.</b> Pague em até 3 dias para não pausar os recursos do ' + esc(s.plano) + '.</span><button class="btn sm p" data-act="tab" data-v="plano">Pagar</button></div>' : '<div class="pban6 bad">' + ic('lock', 20) + '<span><b>Recursos pagos pausados.</b> Sua loja continua no ar no plano Grátis.</span><button class="btn sm p" data-act="tab" data-v="plano">Reativar</button></div>'; h = h.replace('<main class="main">', '<main class="main">' + b); }
  return h + planModal();
};
VIEWS.painel = function () { return renderPainel(); };
var _pm6 = pMenu;
pMenu = function (s) { return _pm6(s).replace('<button data-act="openstore"', '<button data-act="tab" data-v="plano"><span class="eic" style="background:#FFF7E0;color:#8A5200">' + ic('star', 22) + '</span><span><b>Meu plano</b><small>' + esc(s.plano) + ' · mensalidade e formas de pagamento</small></span>' + ic('back', 18) + '</button><button data-act="openstore"'); };
XT.menu = function (s) { return pMenu(s); };

/* ---------- ações ---------- */
Object.assign(ACT, {
  pxcopy: function () { var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); copyTxt(pixCode(store(o.storeId), o), 'Código Pix copiado. Cole no app do seu banco.'); },
  pxexpire: function () { var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); o.pixExp = Date.now() - 1; expire6(o, 'expirado'); UI.ckStep = 'pixexp'; },
  pxnew: function () { var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); o.cancelado = false; o.naoPago = null; o.pag.status = 'aguardando'; o.pixExp = Date.now() + PIX_MIN * 60000; o.hist.push({ t: Date.now(), s: 'Novo Pix gerado' }); save(); UI.ckStep = o.pag.metodo === 'pixmanual' ? 'pixchave' : 'pix'; },
  pxquit: function () { var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (o && !o.naoPago) expire6(o, 'desistiu'); UI.ckStep = null; UI.ck = {}; toast('Pedido cancelado. Nada foi cobrado.'); },
  pxswap: function () { var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); if (!o) return; if (!o.naoPago) expire6(o, 'desistiu'); o.naoPago = 'trocou'; o.itens.forEach(function (i) { UI.cart.push({ key: uid(), sid: o.storeId, pid: i.pid, n: i.n, img: i.img, qtd: i.qtd, preco: i.preco, extra: i.extra || 0, ops: i.ops || [], obs: i.obs || '' }); }); UI.ck = { nome: o.cliente.n, tel: o.cliente.tel }; UI.ckStep = 'form'; save(); toast('Escolha outra forma de pagamento'); },
  pxfake: function () { var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); checkComp(o, fakeComp(o, store(o.storeId))); },
  pxdone: function () { UI.ckStep = null; UI.ck = {}; go('pedido'); return 'nav'; },
  pxreopen: function () { var o = ST.orders.find(function (x) { return x.id === UI.orderId; }); UI.storeId = o.storeId; UI.ckStep = 'pixchave'; go('loja'); return 'nav'; },
  pxagain: function (d) { var o = ST.orders.find(function (x) { return x.id === d.id; }); o.itens.forEach(function (i) { UI.cart.push({ key: uid(), sid: o.storeId, pid: i.pid, n: i.n, img: i.img, qtd: i.qtd, preco: i.preco, extra: i.extra || 0, ops: i.ops || [], obs: i.obs || '' }); }); if (o.naoPago !== 'trocou') o.naoPago = o.naoPago; UI.storeId = o.storeId; UI.ck = { nome: o.cliente.n, tel: o.cliente.tel }; UI.ckStep = 'form'; go('loja'); return 'nav'; },
  pxlate: function (d) { var o = ST.orders.find(function (x) { return x.id === d.id; }); late6(o); toast('Pagamento após o prazo: confira o estoque e avise o cliente.'); UI.pf = 'np'; },
  rcvmodo: function (d) { var s = store(); recebOf(s).modo = d.v; syncPag(s); save(); },
  mpcon: function () { var s = store(), R = recebOf(s); R.mpOk = true; R.mpEmail = 'financeiro@' + s.slug + '.com.br'; syncPag(s); save(); toast('Mercado Pago conectado (simulação). No app real abre a tela de autorização do Mercado Pago.'); },
  mpoff: function () { var s = store(); recebOf(s).mpOk = false; syncPag(s); save(); toast('Mercado Pago desconectado. Pix na chave ligado para você não parar de vender.'); },
  mpcreate: function () { toast('No app real abre o cadastro grátis do Mercado Pago e volta conectado.'); },
  autocreate: function () { var s = store(), R = recebOf(s); if (!R.auto.doc || !R.auto.saque) { toast('Preencha o CPF/CNPJ e a chave Pix de saque'); return; } R.auto.ok = true; syncPag(s); save(); toast('Conta de recebimento criada (simulação)'); },
  anual: function (d) { UI.anual = d.v === '1'; UI.fnCard = null; },
  planpay: function (d) { UI.payPlan = { plano: d.v }; },
  cardopen: function () { UI.payPlan = { card: 1 }; },
  cardsave: function () { var A = assinOf(store()); A.metodo = 'cartao'; A.cartao = '4242'; UI.payPlan = null; save(); toast('Cartão salvo. A mensalidade cobra sozinha.'); },
  pmclose: function () { UI.payPlan = null; },
  plpaid: function () { var s = store(), A = assinOf(s), M = UI.payPlan, P = PLANS.find(function (p) { return p.n === M.plano; }); s.plano = P.n; A.status = 'ok'; A.anterior = null; A.periodo = UI.anual ? 'anual' : 'mensal'; A.venc = Date.now() + (UI.anual ? 365 : 30) * 864e5; A.hist.push({ t: Date.now(), v: UI.anual ? P.a : P.m, m: 'Pix' }); UI.payPlan = null; save(); toast('Pagamento confirmado · plano ' + P.n + ' ativo'); },
  planfree: function () { var s = store(); s.plano = 'Grátis'; assinOf(s).status = 'ok'; save(); toast('Você está no plano Grátis'); },
  plsim: function (d) { var s = store(), A = assinOf(s); if (d.v === 'atrasado') { if (s.plano === 'Grátis') s.plano = A.anterior || 'Essencial'; A.status = 'atrasado'; A.venc = Date.now() - 864e5; } else if (d.v === 'suspenso') { A.anterior = s.plano === 'Grátis' ? (A.anterior || 'Essencial') : s.plano; s.plano = 'Grátis'; A.status = 'suspenso'; A.venc = Date.now() - 4 * 864e5; } else { if (A.anterior) s.plano = A.anterior; A.status = 'ok'; A.anterior = null; A.venc = Date.now() + 12 * 864e5; } save(); }
});
var _setIn6 = setIn;
setIn = function (k, v, c) { var a = k.split('.'); if (a[0] === 'rc') { var s = store(), R = recebOf(s); if (['doc', 'nasc', 'saque'].indexOf(a[1]) >= 0) R.auto[a[1]] = v; else R.chave[a[1]] = v; syncPag(s); save(); return; } return _setIn6(k, v, c); };
var _pagsw6 = ACT.pagsw;
ACT.pagsw = function (d) { _pagsw6(d); syncPag(store()); };
/* Ao confirmar uma entrega real, use uma ação explícita, sem avançar a tela antes da resposta do servidor. */
(function () {
  var originalAdvance = ACT.adv, originalLate = ACT.pxlate, pending = {};
  function realLocal(d) {
    return ST.orders.find(function (o) { return o.id === d.id && o.dbId && o.entrega?.tipo === 'local' && window.MV_MODE === 'painel'; });
  }
  function confirmDelivery(o, next, evidence, text) {
    if (pending[o.id] || !window.mvApi) return 'nav';
    pending[o.id] = true;
    if (!window.confirm(text)) { delete pending[o.id]; return 'nav'; }
    window.mvApi('/api/app/order', { method: 'PATCH', body: Object.assign({ id: o.id, doc: next }, evidence) }).then(function (r) {
      var i = ST.orders.findIndex(function (x) { return x.id === o.id; });
      if (i >= 0 && r.order) ST.orders[i] = r.order;
      render(); toast(r.order?.tarde ? 'Pix anotado. O pedido segue encerrado: confira estoque ou reembolso.' : next.etapa === 4 ? 'Entrega concluída com pagamento confirmado.' : 'Pagamento confirmado. Pedido liberado para preparo.');
    }).catch(function (e) { toast(e.message); }).finally(function () { delete pending[o.id]; });
    return 'nav';
  }
  function paidDoc(o, stage, label) {
    return Object.assign({}, o, { etapa: stage, pag: Object.assign({}, o.pag, { status: 'pago' }), hist: (o.hist || []).concat([{ t: Date.now(), s: label }]) });
  }
  ACT.adv = function (d) {
    var o = realLocal(d), m = o?.pag?.metodo;
    if (!o || o.cancelado || o.pag?.status === 'pago') return originalAdvance(d);
    if ((m === 'pixmanual' || m === 'pixzap') && (o.etapa || 0) <= 1) return confirmDelivery(o, paidDoc(o, 1, 'Pix conferido no banco'), { bankVerified: true }, 'Você conferiu no banco que o Pix deste pedido caiu com o valor certo? Uma imagem do comprovante não confirma o crédito.');
    if ((m === 'dinheiro' || m === 'cartaoentrega') && o.etapa === 3) return confirmDelivery(o, paidDoc(o, 4, 'Pagamento recebido na hora da entrega'), { receivedAtHandover: true }, 'O pagamento foi recebido no momento da entrega? Confirme só depois de receber o valor.');
    if (m !== 'dinheiro' && m !== 'cartaoentrega') { toast('Este delivery precisa de pagamento confirmado antes de avançar.'); return 'nav'; }
    return originalAdvance(d);
  };
  ACT.pxlate = function (d) {
    var o = realLocal(d), m = o?.pag?.metodo;
    if (o && o.cancelado && (m === 'pixmanual' || m === 'pixzap')) return confirmDelivery(o, paidDoc(o, o.etapa, 'Pix recebido após o prazo · conferir estoque ou reembolso'), { bankVerified: true }, 'O Pix caiu no banco depois do prazo? O pedido não vai voltar para o preparo.');
    return originalLate(d);
  };
})();
render();

