/* MINHAVIT — roteador, eventos e menu de demonstração */
var VIEWS = { inicio: renderInicio, cadastro: renderCadastro, painel: renderPainel, loja: function () { return renderLoja(store()); }, pedido: renderPedido, entregador: renderEntregador, admin: renderAdmin };
var curView = '';
function view() { var h = (location.hash || '').slice(1); return VIEWS[h] ? h : 'inicio'; }
function go(v) { if (location.hash === '#' + v) render(); else location.hash = v; }
function demoMenu() {
  var hide = (UI.sheet && view() === 'loja') || UI.drawer || UI.edit || (view() === 'loja' && UI.ckStep);
  return '<div class="demo' + (hide ? ' hide' : '') + '">' + (UI.demoOpen ? '<div class="menu" role="menu"><strong style="padding:6px 12px;font-size:12px;color:var(--mut)">ENTRADA RÁPIDA</strong><a href="#inicio">' + ic('home', 18) + ' Início da demonstração</a><a href="#painel">' + ic('receipt', 18) + ' Painel do lojista</a><a href="#loja">' + ic('bag', 18) + ' Loja como cliente</a><a href="#pedido">' + ic('clock', 18) + ' Último pedido feito</a><a href="#entregador">' + ic('moto', 18) + ' App do entregador</a><a href="#cadastro">' + ic('plus', 18) + ' Cadastro guiado</a><a href="#admin">' + ic('chart', 18) + ' Admin Mypeddi</a><button data-act="reset">' + ic('trash', 18) + ' Reiniciar demonstração</button></div>' : '') + '<button data-act="demotoggle" aria-expanded="' + !!UI.demoOpen + '">' + (UI.demoOpen ? 'Fechar' : '⚡ Entrada rápida') + '</button></div>';
}
function overlay() {
  if (!UI.sheet) return '';
  if (UI.sheet.kind === 'cart') return cartHTML();
  if (UI.sheet.kind === 'info') return infoHTML();
  return sheetHTML();
}
function render() {
  var v = view(), a = document.activeElement, key = a && a.getAttribute && a.getAttribute('data-in'), pos = null;
  try { pos = a && a.selectionStart; } catch (e) {}
  if (v !== curView) { UI.sheet = null; UI.drawer = null; UI.edit = UI.edit && v === 'painel' ? UI.edit : null; UI.demoOpen = false; }
  var app = document.getElementById('app'), sc = document.querySelector('.sheet') ? document.querySelector('.sheet').scrollTop : 0, dsc = document.querySelector('.drawer') ? document.querySelector('.drawer').scrollTop : 0;
  app.innerHTML = VIEWS[v]();
  document.getElementById('ov').innerHTML = (v === 'loja' ? overlay() : '') + demoMenu();
  var sh = document.querySelector('.sheet'); if (sh && sc) sh.scrollTop = sc; var dr = document.querySelector('.drawer'); if (dr && dsc) dr.scrollTop = dsc;
  if (v !== curView) { window.scrollTo(0, 0); curView = v; }
  if (key) { var el = document.querySelector('[data-in="' + key + '"]'); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) {} } }
  document.body.style.overflow = (UI.sheet && v === 'loja') ? 'hidden' : '';
}
window.addEventListener('hashchange', render);

function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function simOrder(s) {
  var nomes = ['Ana Paula', 'Carlos Eduardo', 'Fernanda Lima', 'João Pedro', 'Bianca Rocha', 'Lucas Andrade', 'Mariana Costa', 'Pedro Henrique', 'Sônia Matos', 'Tiago Nunes'];
  var ps = s.prods.filter(function (p) { return p.ativo !== false && p.img.indexOf('svg:') !== 0; }); if (!ps.length) { toast('Cadastre um produto primeiro'); return; }
  var p = rnd(ps), q = s.tipo === 'comida' ? 1 + Math.floor(Math.random() * 2) : 1, ops = [], extra = 0;
  (p.grupos || []).forEach(function (g) { if (g.obrig) ops.push(g.ops[0].n); });
  if (p.vars && p.vars.length) { var v = p.vars.find(function (x) { return x.est > 0; }) || p.vars[0]; ops.unshift('Tamanho ' + v.n); }
  var e = s.entrega, modos = [e.local.on ? 'local' : '', e.brasil.on ? 'brasil' : '', e.retirada.on ? 'retirada' : ''].filter(Boolean), m = rnd(modos), fr = 0, ent;
  if (m === 'local') { var b = rnd(e.local.bairros); fr = b.taxa; ent = { tipo: 'local', bairro: b.n, end: rnd(['Rua do Sol, 14', 'Av. Brasil, 320', 'Travessa São José, 7']), ref: rnd(['Portão verde', 'Ao lado da padaria', 'Casa de esquina']), tempo: b.tempo }; }
  else if (m === 'brasil') { fr = 2190; ent = { tipo: 'brasil', cep: '40000-000', cidade: rnd(['Salvador/BA', 'Recife/PE', 'Aracaju/SE']), end: 'Rua das Acácias, 51', transp: rnd(e.brasil.transp.length ? e.brasil.transp : ['PAC']), prazo: '3 dias úteis' }; }
  else ent = { tipo: 'retirada' };
  var o = newOrderFrom(s, [{ pid: p.id, n: p.n, img: p.img, qtd: q, preco: p.promo || p.preco, extra: extra, ops: ops, obs: '' }], { nome: rnd(nomes), tel: '(75) 9' + (8000 + Math.floor(Math.random() * 1999)) + '-' + (1000 + Math.floor(Math.random() * 8999)), entrega: ent, frete: fr, pag: rnd(['pix', 'cartao']) });
  advance(o); toast('Novo pedido #' + o.num + ' · ' + brl(o.total)); setTimeout(function () { delete UI.fresh[o.id]; }, 4000);
}
function resizeFile(f, cb) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, 700 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', .8)); }; im.src = r.result; }; r.readAsDataURL(f); }
function copyTxt(t, msg) { try { navigator.clipboard.writeText(t).then(function () { toast(msg || 'Copiado'); }, function () { toast(msg || 'Copiado'); }); } catch (e) { toast(msg || 'Copiado'); } }

var ACT = {
  demotoggle: function () { UI.demoOpen = !UI.demoOpen; },
  reset: function () { resetDemo(); },
  openstore: function (d) { UI.storeId = d.id || UI.storeId; UI.cat = 'todos'; UI.q = ''; UI.ckStep = null; UI.sheet = null; save(); if (view() === 'loja') window.scrollTo(0, 0); go('loja'); return 'nav'; },
  gopainel: function (d) { if (d.id) UI.storeId = d.id; if (view() !== 'painel') UI.tab = 'inicio'; UI.drawer = null; save(); go('painel'); return 'nav'; },
  tab: function (d) { UI.tab = d.v; UI.drawer = null; save(); window.scrollTo(0, 0); },
  cat: function (d) { UI.cat = d.id; },
  prod: function (d) { var s = store(), p = s.prods.find(function (x) { return x.id === d.id; }); var v = null; if (p.vars) { var i = p.vars.findIndex(function (x) { return x.est > 0; }); if (p.vars.length === 1 && i >= 0) v = i; } UI.sheet = { sid: s.id, pid: d.id, sel: {}, qtd: 1, obs: '', v: v }; },
  opt: function (d) { var p = store(UI.sheet.sid).prods.find(function (x) { return x.id === UI.sheet.pid; }), g = p.grupos[d.g], sel = UI.sheet.sel[d.g] || (UI.sheet.sel[d.g] = {}); if (g.max === 1) { var had = sel[d.o]; UI.sheet.sel[d.g] = had ? {} : {}; if (!had) UI.sheet.sel[d.g][d.o] = 1; return; } var tot = Object.keys(sel).reduce(function (a, k) { return a + sel[k]; }, 0); if (tot >= g.max) { toast('Máximo de ' + g.max + ' neste grupo'); return; } sel[d.o] = (sel[d.o] || 0) + 1; },
  optm: function (d) { var sel = UI.sheet.sel[d.g]; if (sel && sel[d.o]) { sel[d.o]--; if (!sel[d.o]) delete sel[d.o]; } },
  'var': function (d) { UI.sheet.v = +d.i; UI.sheet.qtd = 1; },
  qm: function () { UI.sheet.qtd = Math.max(1, UI.sheet.qtd - 1); },
  qp: function () { var sh = UI.sheet, p = store(sh.sid).prods.find(function (x) { return x.id === sh.pid; }); var mx = p.vars && p.vars[sh.v] ? p.vars[sh.v].est : 99; if (sh.qtd < mx) sh.qtd++; else toast('Só temos ' + mx + ' em estoque'); },
  addcart: function () { addToCart(); },
  closesheet: function () { UI.sheet = null; },
  cart: function () { UI.sheet = { kind: 'cart' }; },
  info: function () { UI.sheet = { kind: 'info' }; },
  cm: function (d) { var i = UI.cart.find(function (x) { return x.key === d.k; }); if (i) { i.qtd--; if (!i.qtd) UI.cart = UI.cart.filter(function (x) { return x !== i; }); } },
  cp: function (d) { var i = UI.cart.find(function (x) { return x.key === d.k; }); if (i) i.qtd++; },
  checkout: function () { UI.sheet = null; UI.ckStep = 'form'; UI.ck = UI.ck && UI.ck.nome ? UI.ck : { nome: '', tel: '' }; window.scrollTo(0, 0); },
  ckback: function () { UI.ckStep = null; },
  modo: function (d) { UI.ck.modo = d.v; UI.ck.err = ''; },
  pag: function (d) { UI.ck.pag = d.v; },
  gps: function () { UI.ck.gps = true; toast('Localização simulada: precisão de 8 m'); },
  calc: function () { var c = UI.ck; if (String(c.cep || '').replace(/\D/g, '').length < 8) { c.err = 'Digite um CEP com 8 números.'; return; } c.err = ''; c.qs = quotes(store(), c.cep); c.quote = 0; },
  quote: function (d) { UI.ck.quote = +d.v; },
  agora: function () { UI.ck.agendar = ''; },
  slot: function (d) { UI.ck.agendar = d.v; },
  place: function () { placeOrder(); window.scrollTo(0, 0); },
  approve: function () { approve(UI.orderId); return 'nav'; },
  paycard: function () { UI.ck.proc = true; setTimeout(function () { UI.ck.proc = false; approve(UI.orderId); }, 1500); },
  copypix: function () { copyTxt('00020126580014br.gov.bcb.pix0136minhavit-demo-' + UI.orderId, 'Código Pix copiado'); },
  wa: function () { toast('No app real, abre o WhatsApp da loja: ' + store().whatsapp); },
  share: function () { copyTxt('https://minhavit.com.br/' + store().slug, 'Link da loja copiado'); },
  copylink: function () { copyTxt('https://minhavit.com.br/' + store().slug, 'Link da loja copiado'); },
  copy: function (d) { copyTxt(d.v); },
  adv: function (d) { var o = ST.orders.find(function (x) { return x.id === d.id; }); advance(o); toast('#' + o.num + ': ' + etapas(o, store(o.storeId))[o.etapa]); },
  seeorder: function (d) { UI.orderId = d.id; UI.drawer = null; save(); go('pedido'); return 'nav'; },
  odet: function (d) { UI.drawer = d.id; delete UI.fresh[d.id]; },
  closedrawer: function () { UI.drawer = null; },
  cancel: function (d) { var o = ST.orders.find(function (x) { return x.id === d.id; }); o.cancelado = true; o.hist.push({ t: Date.now(), s: 'Cancelado pela loja' + (o.pag.status === 'pago' ? ' · valor devolvido' : '') }); UI.drawer = null; save(); toast('Pedido cancelado'); },
  simorder: function () { simOrder(store()); },
  star: function (d) { var p = store().prods.find(function (x) { return x.id === d.id; }); p.dest = !p.dest; save(); },
  toggleprod: function (d) { var p = store().prods.find(function (x) { return x.id === d.id; }); p.ativo = p.ativo === false; save(); },
  editprod: function (d) { UI.edit = JSON.parse(JSON.stringify(store().prods.find(function (x) { return x.id === d.id; }))); },
  newprod: function () { var s = store(); UI.edit = { isNew: true, id: 'p' + uid(), n: '', d: '', preco: 0, img: '', cat: (s.cats[0] || {}).id, grupos: [], vars: s.tipo === 'comida' ? undefined : [{ n: 'Único', est: 10 }] }; },
  closeedit: function () { UI.edit = null; },
  pickimg: function (d) { UI.edit.img = d.v; },
  addg: function () { UI.edit.grupos = UI.edit.grupos || []; UI.edit.grupos.push({ n: 'Novo grupo', obrig: false, min: 0, max: 1, ops: [{ n: 'Opção 1', p: 0 }] }); },
  delg: function (d) { UI.edit.grupos.splice(+d.v, 1); },
  gobrig: function (d) { var g = UI.edit.grupos[+d.v]; g.obrig = !g.obrig; g.min = g.obrig ? 1 : 0; },
  addo: function (d) { UI.edit.grupos[+d.v].ops.push({ n: 'Nova opção', p: 0 }); },
  delo: function (d) { UI.edit.grupos[+d.g].ops.splice(+d.o, 1); },
  addv: function () { UI.edit.vars = UI.edit.vars || []; UI.edit.vars.push({ n: 'Novo', est: 0 }); },
  delv: function (d) { UI.edit.vars.splice(+d.v, 1); },
  saveprod: function () { var s = store(), p = UI.edit; if (!p.n.trim()) { toast('Dê um nome ao item'); return; } if (!p.img) p.img = s.tipo === 'comida' ? 'svg:copo:' + s.pal.p : 'svg:garrafa:' + s.pal.p; var isNew = p.isNew; delete p.isNew; if (isNew) s.prods.push(p); else s.prods[s.prods.findIndex(function (x) { return x.id === p.id; })] = p; UI.edit = null; save(); toast(isNew ? 'Item criado' : 'Alterações salvas'); },
  delprod: function () { var s = store(); s.prods = s.prods.filter(function (x) { return x.id !== UI.edit.id; }); UI.edit = null; save(); toast('Item excluído'); },
  newcat: function () { var s = store(); s.cats.push({ id: 'c' + uid(), n: 'Nova categoria ' + (s.cats.length + 1) }); save(); toast('Categoria criada. Toque no nome para renomear.'); },
  delcat: function (d) { var s = store(); if (s.prods.some(function (p) { return p.cat === d.id; })) { toast('Mova ou exclua os itens antes'); return; } s.cats = s.cats.filter(function (c) { return c.id !== d.id; }); save(); },
  entsw: function (d) { var e = store().entrega[d.v]; e.on = !e.on; save(); },
  addbai: function () { store().entrega.local.bairros.push({ n: 'Novo bairro', taxa: 500, tempo: '30–45 min' }); save(); },
  delbai: function (d) { store().entrega.local.bairros.splice(+d.v, 1); save(); },
  mecon: function () { store().entrega.brasil.conectado = true; save(); toast('Melhor Envio conectado (simulação)'); },
  transp: function (d) { var t = store().entrega.brasil.transp, i = t.indexOf(d.v); if (i >= 0) t.splice(i, 1); else t.push(d.v); save(); },
  settpl: function (d) { store().template = d.v; save(); },
  setpal: function (d) { var q = PALS[+d.v]; store().pal = { p: q.p, a: q.a, bg: q.bg, tx: q.tx }; save(); },
  setlogo: function (d) { var s = store(); s.logo.estilo = d.v; delete s.logo.img; save(); },
  setbanner: function (d) { var b = store().banner; if (d.v === 'padrao') { if (b.img) b.oldimg = b.img; b.tipo = 'padrao'; } else { b.tipo = 'foto'; if (!b.img && b.oldimg) b.img = b.oldimg; } save(); },
  pausa: function () { var s = store(); s.pausada = !s.pausada; save(); },
  dia: function (d) { var h = store().horarios.dias, i = h.indexOf(+d.v); if (i >= 0) h.splice(i, 1); else h.push(+d.v); save(); },
  agenda: function () { var s = store(); s.agendamento = !s.agendamento; save(); },
  pagsw: function (d) { var s = store(); s.pag[d.v] = !s.pag[d.v]; save(); },
  plano: function (d) { store().plano = d.v; save(); toast('Plano alterado para ' + d.v + ' (simulação)'); },
  wseg: function (d) { UI.wiz.seg = d.v; UI.wiz.tpl = ''; },
  wsub: function (d) { UI.wiz.sub = d.v; UI.wiz.tpl = { lanche: 'noturno', pizza: 'bistro', acai: 'noturno' }[d.v] || 'cardapio'; UI.wiz.pal = { lanche: 1, pizza: 2, acai: 5, doces: 8 }[d.v] || 0; },
  went: function (d) { UI.wiz.ent[d.v] = !UI.wiz.ent[d.v]; },
  wtaxa: function (d) { UI.wiz.taxa = d.v; },
  wme: function (d) { UI.wiz.me = d.v; },
  whor: function (d) { UI.wiz.hor = d.v; },
  wagenda: function () { UI.wiz.agenda = !UI.wiz.agenda; },
  wpag: function (d) { UI.wiz.pag[d.v] = !UI.wiz.pag[d.v]; },
  wtpl: function (d) { UI.wiz.tpl = d.v; },
  wpal: function (d) { UI.wiz.pal = +d.v; },
  wex: function () { UI.wiz.exemplo = !UI.wiz.exemplo; },
  wnext: function () { var w = UI.wiz; if (w.i === 1 && w.seg && !w.tpl) { w.tpl = SEGS.find(function (s) { return s.id === w.seg; }).tipo === 'comida' ? 'cardapio' : w.seg === 'joias' ? 'luxo' : w.seg === 'moda' ? 'boutique' : 'vitrine'; w.pal = w.seg === 'joias' ? 4 : w.seg === 'moda' ? 3 : w.seg === 'beleza' ? 8 : w.seg === 'outros' ? 6 : w.pal; } w.i = Math.min(w.i + 1, wizSteps(w).length - 1); window.scrollTo(0, 0); },
  wback: function () { UI.wiz.i = Math.max(0, UI.wiz.i - 1); },
  wcreate: function () { var s = previewStore(UI.wiz); s.id = 's' + uid(); s.slug = slugify(s.nome); ST.stores.push(s); UI.storeId = s.id; UI.tab = 'inicio'; UI.wiz = null; save(); toast('Loja criada! Confira o painel.'); go('painel'); return 'nav'; },
  drvgo: function (d) { UI.drv = { id: d.id, step: 'code', code: '' }; },
  drvback: function () { UI.drv = null; },
  key: function (d) { var dv = UI.drv, o = ST.orders.find(function (x) { return x.id === dv.id; }); if (d.v === '⌫') { dv.code = dv.code.slice(0, -1); return; } if (dv.code.length >= 4) dv.code = ''; dv.code += d.v; if (dv.code === o.codigo) { if (o.pag.status !== 'pago') o.pag.status = 'pago'; advance(o); dv.step = 'ok'; } }
};
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'); if (!el) { if (UI.demoOpen && !e.target.closest('.demo')) { UI.demoOpen = false; render(); } return; }
  if (el.classList.contains('scrim') && e.target !== el) return;
  var fn = ACT[el.dataset.act]; if (!fn) return;
  e.preventDefault(); if (el.dataset.act !== 'demotoggle' && el.closest('.demo') == null) UI.demoOpen = false;
  var r = fn(el.dataset, e); if (r !== 'nav') render();
});
document.addEventListener('click', function (e) { var a = e.target.closest('.demo a'); if (a) { UI.demoOpen = false; } });
document.addEventListener('keydown', function (e) { var el = e.target.closest && e.target.closest('[role=button][data-act]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); } if (e.key === 'Escape' && (UI.sheet || UI.drawer || UI.edit)) { UI.sheet = null; UI.drawer = null; UI.edit = null; render(); } });

var LIVE = { q: 1, 'st.nome': 1, 'st.bio': 1, logoicon: 1, storesel: 1, 'ck.bairro': 1, 'wiz.nome': 1, 'br.prazo': 1 };
function setIn(k, v, isChange) {
  var s = store(), a = k.split('.');
  if (k === 'q') UI.q = v;
  else if (k === 'obs') UI.sheet.obs = v;
  else if (a[0] === 'ck') UI.ck[a[1]] = v;
  else if (a[0] === 'wiz') UI.wiz[a[1]] = v;
  else if (k === 'storesel') { UI.storeId = v; UI.drawer = null; save(); }
  else if (a[0] === 'edit') UI.edit[a[1]] = a[1] === 'preco' || a[1] === 'promo' ? cents(v) : a[1] === 'serve' ? (parseInt(v, 10) || 0) : v;
  else if (a[0] === 'g') { var g = UI.edit.grupos[+a[1]]; if (a[2] === 'max') g.max = Math.max(1, parseInt(v, 10) || 1); else g.n = v; }
  else if (a[0] === 'o') { var op = UI.edit.grupos[+a[1]].ops[+a[2]]; if (a[3] === 'p') op.p = cents(v); else op.n = v; }
  else if (a[0] === 'v') { var vr = UI.edit.vars[+a[1]]; if (a[2] === 'est') vr.est = parseInt(v, 10) || 0; else vr.n = v; }
  else if (a[0] === 'bai') { var b = s.entrega.local.bairros[+a[1]]; b[a[2]] = a[2] === 'taxa' ? cents(v) : v; save(); }
  else if (a[0] === 'loc') { s.entrega.local[a[1]] = cents(v); save(); }
  else if (a[0] === 'br') { s.entrega.brasil.prazo = +v; save(); }
  else if (a[0] === 'ret') { s.entrega.retirada[a[1]] = v; save(); }
  else if (a[0] === 'pal') { s.pal[a[1]] = v; save(); }
  else if (a[0] === 'st') { s[a[1]] = v; save(); }
  else if (k === 'logoicon') { s.logo.icone = v; save(); }
  else if (a[0] === 'hor') { s.horarios[a[1]] = v; save(); }
  else if (a[0] === 'cat') { var c = s.cats.find(function (x) { return x.id === a[1]; }); if (c) c.n = v; save(); }
  if (LIVE[k] || isChange) render();
}
document.addEventListener('input', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (!k || e.target.tagName === 'SELECT') return; if (k.indexOf('pal.') === 0) { var s = store(); s.pal[k.slice(4)] = e.target.value; document.querySelectorAll('.phone .sf').forEach(function (el) { el.setAttribute('style', vars(s)); }); return; } setIn(k, e.target.value, false); });
document.addEventListener('change', function (e) {
  var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (k && (e.target.tagName === 'SELECT' || e.target.type === 'time' || e.target.type === 'color')) setIn(k, e.target.value, true);
  var f = e.target.getAttribute && e.target.getAttribute('data-file');
  if (f && e.target.files[0]) {
    var opened = store(), draft = UI.edit, started = opened && opened.id;
    resizeFile(e.target.files[0], function (url) {
      var s = store();
      if (!s || s.id !== started || (f === 'prod' && (!draft || UI.edit !== draft))) { toast('A tela mudou antes de salvar. Envie a foto de novo.'); return; }
      if (f === 'prod') draft.img = url;
      else if (f === 'logo') s.logo.img = url;
      else { s.banner.img = url; s.banner.tipo = 'foto'; }
      save(); render(); toast('Imagem enviada');
    }, f);
  }
});
setInterval(function () { var v = view(), a = document.activeElement; if ((v === 'pedido') && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) render(); }, 1500);
/* o primeiro desenho acontece no fim de v2.js */
