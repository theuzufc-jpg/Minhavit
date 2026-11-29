/* MINHAVIT v7 — modelos "Estilo App" (3 por categoria), barra de navegação, promoções, calcular frete,
   categorias em bolinhas e em grade, banner que passa sozinho, mais pedidos, monte seu pedido com fotos,
   e biblioteca de fotos prontas. Cada parte liga e desliga em Recursos › Vitrine estilo app. */
var APT = {"comida-app1":{"nome":"Estilo App","base":"app","cat":"comida","tipo":"comida","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#EA1D2C","a":"#98131D","bg":"#FFFFFF","tx":"#16161A"},"img":"img/bb-duplo.jpg","icn":"panela"},"comida-app2":{"nome":"Estilo App Noite","base":"app","cat":"comida","tipo":"comida","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#ED3845","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/bb-duplo.jpg","icn":"panela"},"comida-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"comida","tipo":"comida","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#63C445","bg":"#750F16","tx":"#FFFFFF"},"img":"img/bb-duplo.jpg","icn":"panela"},"doces-app1":{"nome":"Estilo App","base":"app","cat":"doces","tipo":"comida","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#E0407B","a":"#922A50","bg":"#FFFFFF","tx":"#16161A"},"img":"img/de-charlotte.jpg","icn":"bolo"},"doces-app2":{"nome":"Estilo App Noite","base":"app","cat":"doces","tipo":"comida","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#E4578B","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/de-charlotte.jpg","icn":"bolo"},"doces-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"doces","tipo":"comida","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#89C445","bg":"#70203E","tx":"#FFFFFF"},"img":"img/de-charlotte.jpg","icn":"bolo"},"bebidas-app1":{"nome":"Estilo App","base":"app","cat":"bebidas","tipo":"comida","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#7B2CBF","a":"#501D7C","bg":"#FFFFFF","tx":"#16161A"},"img":"img/ge-sundae.jpg","icn":"taca"},"bebidas-app2":{"nome":"Estilo App Noite","base":"app","cat":"bebidas","tipo":"comida","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#8B45C7","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/ge-sundae.jpg","icn":"taca"},"bebidas-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"bebidas","tipo":"comida","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#C47445","bg":"#3E1660","tx":"#FFFFFF"},"img":"img/ge-sundae.jpg","icn":"taca"},"saudavel-app1":{"nome":"Estilo App","base":"app","cat":"saudavel","tipo":"comida","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#2E9E4F","a":"#1E6733","bg":"#FFFFFF","tx":"#16161A"},"img":"img/wo-legumes.jpg","icn":"folha"},"saudavel-app2":{"nome":"Estilo App Noite","base":"app","cat":"saudavel","tipo":"comida","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#47AA64","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/wo-legumes.jpg","icn":"folha"},"saudavel-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"saudavel","tipo":"comida","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#5545C4","bg":"#174F28","tx":"#FFFFFF"},"img":"img/wo-legumes.jpg","icn":"folha"},"moda-app1":{"nome":"Estilo App","base":"app","cat":"moda","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#1F2937","a":"#141B24","bg":"#FFFFFF","tx":"#16161A"},"img":"img/am-trench.jpg","icn":"camisa"},"moda-app2":{"nome":"Estilo App Noite","base":"app","cat":"moda","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#3A434F","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/am-trench.jpg","icn":"camisa"},"moda-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"moda","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#C4458F","bg":"#10151C","tx":"#FFFFFF"},"img":"img/am-trench.jpg","icn":"camisa"},"beleza-app1":{"nome":"Estilo App","base":"app","cat":"beleza","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#D6336C","a":"#8B2146","bg":"#FFFFFF","tx":"#16161A"},"img":"img/lu-argola.jpg","icn":"batom"},"beleza-app2":{"nome":"Estilo App Noite","base":"app","cat":"beleza","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#DB4B7E","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/lu-argola.jpg","icn":"batom"},"beleza-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"beleza","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#87C445","bg":"#6B1A36","tx":"#FFFFFF"},"img":"img/lu-argola.jpg","icn":"batom"},"acess-app1":{"nome":"Estilo App","base":"app","cat":"acess","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#A67C45","a":"#6C512D","bg":"#FFFFFF","tx":"#16161A"},"img":"img/lu-solitario.jpg","icn":"diamante"},"acess-app2":{"nome":"Estilo App Noite","base":"app","cat":"acess","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#B18C5B","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/lu-solitario.jpg","icn":"diamante"},"acess-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"acess","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#45C478","bg":"#533E23","tx":"#FFFFFF"},"img":"img/lu-solitario.jpg","icn":"diamante"},"infantil-app1":{"nome":"Estilo App","base":"app","cat":"infantil","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#F59F00","a":"#9F6700","bg":"#FFFFFF","tx":"#16161A"},"img":"img/de-macarons.jpg","icn":"estrela"},"infantil-app2":{"nome":"Estilo App Noite","base":"app","cat":"infantil","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#F6AB1F","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/de-macarons.jpg","icn":"estrela"},"infantil-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"infantil","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#45C482","bg":"#7B5000","tx":"#FFFFFF"},"img":"img/de-macarons.jpg","icn":"estrela"},"fitness-app1":{"nome":"Estilo App","base":"app","cat":"fitness","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#16A34A","a":"#0E6A30","bg":"#FFFFFF","tx":"#16161A"},"img":"img/am-dry.jpg","icn":"haltere"},"fitness-app2":{"nome":"Estilo App Noite","base":"app","cat":"fitness","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#32AE60","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/am-dry.jpg","icn":"haltere"},"fitness-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"fitness","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#5F45C4","bg":"#0B5225","tx":"#FFFFFF"},"img":"img/am-dry.jpg","icn":"haltere"},"pet-app1":{"nome":"Estilo App","base":"app","cat":"pet","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#F97316","a":"#A24B0E","bg":"#FFFFFF","tx":"#16161A"},"img":"","icn":"pata"},"pet-app2":{"nome":"Estilo App Noite","base":"app","cat":"pet","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#FA8432","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"","icn":"pata"},"pet-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"pet","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#45C464","bg":"#7D3A0B","tx":"#FFFFFF"},"img":"","icn":"pata"},"tech-app1":{"nome":"Estilo App","base":"app","cat":"tech","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#2563EB","a":"#184099","bg":"#FFFFFF","tx":"#16161A"},"img":"","icn":"celular"},"tech-app2":{"nome":"Estilo App Noite","base":"app","cat":"tech","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#3F76ED","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"","icn":"celular"},"tech-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"tech","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#C44582","bg":"#133276","tx":"#FFFFFF"},"img":"","icn":"celular"},"festa-app1":{"nome":"Estilo App","base":"app","cat":"festa","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#DB2777","a":"#8E194D","bg":"#FFFFFF","tx":"#16161A"},"img":"img/de-macarons.jpg","icn":"presente"},"festa-app2":{"nome":"Estilo App Noite","base":"app","cat":"festa","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#DF4187","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/de-macarons.jpg","icn":"presente"},"festa-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"festa","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#93C445","bg":"#6E143C","tx":"#FFFFFF"},"img":"img/de-macarons.jpg","icn":"presente"},"artesanato-app1":{"nome":"Estilo App","base":"app","cat":"artesanato","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#B45309","a":"#753606","bg":"#FFFFFF","tx":"#16161A"},"img":"img/am-couro.jpg","icn":"agulha"},"artesanato-app2":{"nome":"Estilo App Noite","base":"app","cat":"artesanato","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#BD6827","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/am-couro.jpg","icn":"agulha"},"artesanato-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"artesanato","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#45C467","bg":"#5A2A05","tx":"#FFFFFF"},"img":"img/am-couro.jpg","icn":"agulha"},"casa-app1":{"nome":"Estilo App","base":"app","cat":"casa","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#0F766E","a":"#0A4D48","bg":"#FFFFFF","tx":"#16161A"},"img":"img/am-sarja.jpg","icn":"casa"},"casa-app2":{"nome":"Estilo App Noite","base":"app","cat":"casa","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#2C867F","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/am-sarja.jpg","icn":"casa"},"casa-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"casa","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#A545C4","bg":"#083B37","tx":"#FFFFFF"},"img":"img/am-sarja.jpg","icn":"casa"},"fe-app1":{"nome":"Estilo App","base":"app","cat":"fe","tipo":"produtos","desc":"Igual aos apps de delivery: banner, categorias em bolinhas, promoções e barra embaixo. Fundo branco.","fh":"ou","fb":"man","r":"p","cs":"apclaro","pal":{"n":"Estilo App","p":"#1E3A8A","a":"#14265A","bg":"#FFFFFF","tx":"#16161A"},"img":"img/lu-alianca.jpg","icn":"cruz"},"fe-app2":{"nome":"Estilo App Noite","base":"app","cat":"fe","tipo":"produtos","desc":"Igual aos apps de delivery, no modo escuro. Foto em destaque e preço em evidência.","fh":"ou","fb":"man","r":"p","cs":"apnoite","pal":{"n":"Estilo App Noite","p":"#395298","a":"#FFD23F","bg":"#111114","tx":"#F4F4F6"},"img":"img/lu-alianca.jpg","icn":"cruz"},"fe-app3":{"nome":"Estilo App Vibrante","base":"app","cat":"fe","tipo":"produtos","desc":"Cores fortes da sua marca, cartões coloridos e preço em selo, como os cardápios de açaí e lanchonete.","fh":"ou","fb":"ou","r":"p","cs":"apvivo","pal":{"n":"Estilo App Vibrante","p":"#FFC81F","a":"#C4457B","bg":"#0F1D45","tx":"#FFFFFF"},"img":"img/lu-alianca.jpg","icn":"cruz"}};
(function () { /* os novos aparecem primeiro dentro de cada categoria */
  var out = {}, cats = (typeof TCAT !== 'undefined' ? TCAT.map(function (c) { return c[0]; }) : []).filter(function (c) { return c !== 'todos'; });
  cats.forEach(function (c) { Object.keys(APT).forEach(function (k) { if (APT[k].cat === c) out[k] = APT[k]; }); Object.keys(TPL).forEach(function (k) { if (TPL[k].cat === c && !out[k]) out[k] = TPL[k]; }); });
  Object.keys(APT).concat(Object.keys(TPL)).forEach(function (k) { if (!out[k]) out[k] = APT[k] || TPL[k]; });
  TPL = out;
})();
IC.pct = IC.pct || 'M19 5L5 19M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z';
IC.chev = IC.chev || 'M9 6l6 6-6 6';

/* ---------- o que liga e desliga (Recursos › Vitrine estilo app) ---------- */
var APK = ['nav', 'promo', 'frete', 'stories', 'grade', 'banner', 'mais'];
var APL = {
  nav: ['Barra de navegação embaixo', 'Início, Promoções, Pedidos e Carrinho fixos no rodapé, como nos apps de delivery.'],
  promo: ['Aba Promoções', 'Junta tudo que está com preço promocional, com o desconto em %, e os cupons públicos.'],
  frete: ['Calcular taxa e tempo de entrega', 'Logo na entrada o cliente vê quanto custa e quanto demora para o bairro dele.'],
  stories: ['Categorias em bolinhas', 'Fotos redondas no topo, estilo stories do Instagram.'],
  grade: ['Grade de categorias', 'Cartões com foto e quantos itens tem em cada categoria.'],
  banner: ['Banner de promoção que passa sozinho', 'Suas promoções e destaques girando no topo da loja.'],
  mais: ['Faixa "Mais pedidos"', 'Os itens que mais saem, numa faixa para arrastar com o dedo.']
};
function apDef(s, k) { var d = TPL[s.template]; if (!d || d.base !== 'app') return false; return k === 'grade' ? d.cs === 'apvivo' : true; }
function apOn(s, k) { var A = s.rec && s.rec.app; if (A && typeof A[k] === 'boolean') return A[k]; return apDef(s, k); }
function apPct(p) { return Math.round((1 - p.promo / p.preco) * 100); }
function apPromos(s) { return s.prods.filter(function (p) { return p.ativo !== false && p.promo && p.promo < p.preco; }).sort(function (a, b) { return apPct(b) - apPct(a); }); }
function apFrom(p) { return (p.grupos || []).some(function (g) { return g.obrig && (g.ops || []).some(function (o) { return o.p > 0; }); }); }
function apNorm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function apMais(s) {
  var cnt = {}; ordersOf(s.id).forEach(function (o) { (o.itens || []).forEach(function (i) { cnt[i.pid] = (cnt[i.pid] || 0) + (i.qtd || 1); }); });
  return s.prods.filter(function (p) { return p.ativo !== false && p.img; }).map(function (p, i) { return [p, (cnt[p.id] || 0) * 10 + (p.dest ? 5 : 0) - i * .01]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8).map(function (x) { return x[0]; });
}
function apCatImg(s, id) { var p = s.prods.find(function (x) { return x.ativo !== false && x.img && (id === DEST ? x.dest : x.cat === id); }); return p ? p.img : ''; }
function apImg(src, alt) { return src ? prodImg(src, alt) : ''; }

/* ---------- pedaços da vitrine ---------- */
function apFreteBtn(s) {
  var e = s.entrega; if (!apOn(s, 'frete') || !(e.local.on || e.retirada.on || e.brasil.on)) return '';
  return '<div class="wrap"><button class="apfr" data-act="apfrete"><span class="apfri">' + ic('moto', 20) + '</span><span class="apfrt"><b>Calcular taxa e tempo de entrega</b><small>' + (e.local.on ? 'Veja quanto custa e quanto demora para o seu bairro' : e.retirada.on ? 'Retirada na loja e prazos' : 'Envio para todo o Brasil') + '</small></span><span class="apchev">' + ic('chev', 18) + '</span></button></div>';
}
function apStories(s) {
  if (!apOn(s, 'stories')) return '';
  var it = (s.prods.some(function (p) { return p.dest && p.ativo !== false; }) ? [{ id: DEST, n: 'Destaques' }] : []).concat(s.cats.filter(function (c) { return s.prods.some(function (p) { return p.cat === c.id && p.ativo !== false; }); }));
  if (!it.length) return '';
  return '<div class="wrap"><div class="apst" role="list">' + it.map(function (c) { var im = apCatImg(s, c.id); return '<button class="apsti' + (UI.cat === c.id ? ' on' : '') + '" data-act="apcat" data-id="' + esc(c.id) + '" role="listitem"><span class="apstr"><span>' + (im ? apImg(im, c.n) : logoSVG(s, 64)) + '</span></span><span class="apstn">' + esc(c.n) + '</span></button>'; }).join('') + '</div></div>';
}
function apBanner(s) {
  if (!apOn(s, 'banner')) return '';
  var sl = [], pr = apPromos(s).filter(function (p) { return p.img; }).slice(0, 4);
  if (s.banner && s.banner.tipo !== 'padrao' && s.banner.img) sl.push('<div class="apsl apslf"><img src="' + esc(String(s.banner.img).split('#')[0]) + '" alt=""></div>');
  (pr.length ? pr : s.prods.filter(function (p) { return p.dest && p.img && p.ativo !== false; }).slice(0, 3)).forEach(function (p) {
    sl.push('<button class="apsl apslp" data-act="prod" data-id="' + p.id + '"><span class="apslt"><span class="apkick">' + (p.promo ? apPct(p) + '% OFF' : 'Destaque da casa') + '</span><b>' + esc(p.n) + '</b><span class="apslpr">' + (p.promo ? '<s>' + brl(p.preco) + '</s> ' + brl(p.promo) : brl(p.preco)) + '</span><span class="apcta">Peça agora ' + ic('chev', 14) + '</span></span><span class="apsli">' + apImg(p.img, p.n) + '</span></button>');
  });
  if (!sl.length) return '';
  return '<div class="wrap"><div class="apbn" data-n="' + sl.length + '">' + sl.join('') + '</div>' + (sl.length > 1 ? '<div class="apdots">' + sl.map(function (_, i) { return '<i' + (i === (UI.apbi || 0) % sl.length ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' : '') + '</div>';
}
function apMaisHTML(s) {
  if (!apOn(s, 'mais')) return '';
  var l = apMais(s); if (l.length < 2) return '';
  return '<div class="wrap"><h2 class="sec aph2">Mais pedidos</h2><div class="apmp">' + l.map(function (p, i) { return '<button class="apmpi" data-act="prod" data-id="' + p.id + '"><span class="apmpim">' + apImg(p.img, p.n) + (i === 0 ? '<em>O favorito!</em>' : p.promo ? '<em class="g">-' + apPct(p) + '%</em>' : '') + '</span><b>' + esc(p.n) + '</b><span class="apmpp">' + (apFrom(p) ? '<small>A partir de</small>' : '') + '<strong>' + brl(p.promo || p.preco) + '</strong></span></button>'; }).join('') + '</div></div>';
}
function apGrade(s) {
  if (!apOn(s, 'grade')) return '';
  var cs = s.cats.map(function (c) { return { c: c, n: s.prods.filter(function (p) { return p.cat === c.id && p.ativo !== false; }).length }; }).filter(function (x) { return x.n; });
  if (!cs.length) return '';
  return '<div class="wrap"><h2 class="sec aph2">Categorias</h2><div class="apgr">' + cs.map(function (x) { var im = apCatImg(s, x.c.id); return '<button class="apgri' + (UI.cat === x.c.id ? ' on' : '') + '" data-act="apcat" data-id="' + esc(x.c.id) + '"><span class="apgim">' + (im ? apImg(im, x.c.n) : '') + '<em>' + x.n + '</em></span><b>' + esc(x.c.n) + '</b></button>'; }).join('') + '</div></div>';
}
function apExtras(s) { return apFreteBtn(s) + apStories(s) + apBanner(s) + apMaisHTML(s) + apGrade(s); }
function apRow(p, s) {
  var im = p.img || (p.imgs && p.imgs[0]);
  return '<button class="aprow' + (im ? '' : ' noim') + '" data-act="prod" data-id="' + p.id + '"><span class="aptx">' + (p.dest ? '<i class="apbadge">Destaque</i>' : '') + '<b class="apnm">' + esc(p.n) + '</b>' + (p.d ? '<span class="apds">' + esc(p.d) + '</span>' : '') + (p.serve ? '<span class="apsv">' + ic('user', 13) + ' Serve ' + p.serve + (p.serve > 1 ? ' pessoas' : ' pessoa') + '</span>' : '') + '<span class="appr">' + (apFrom(p) ? '<small>A partir de</small> ' : '') + price(p) + (p.promo && p.promo < p.preco ? ' <i class="appct">-' + apPct(p) + '%</i>' : '') + '</span></span>' + (im ? '<span class="apim">' + apImg(im, p.n) + '<i class="apadd">+</i></span>' : '<i class="apadd solo">+</i>') + '</button>';
}
function apFilterChip(s) {
  if (UI.cat === 'todos' || UI.q) return '';
  var n = UI.cat === DEST ? 'Destaques' : (s.cats.find(function (c) { return c.id === UI.cat; }) || {}).n || '';
  return '<div class="wrap"><button class="apfc" data-act="apcat" data-id="todos">Mostrando: <b>' + esc(n) + '</b> <span aria-hidden="true">×</span><span class="sr">Mostrar tudo</span></button></div>';
}
function apList(s) { return '<div id="aplist"></div>' + apFilterChip(s) + bySections(s, function (l, s, t) { return '<h2 class="sec aph2">' + esc(t) + '</h2><div class="aprows">' + l.map(function (p) { return apRow(p, s); }).join('') + '</div>'; }); }

/* ---------- modelo base "app" ---------- */
HERO.app = function (s) {
  var im = heroImg(s), e = s.entrega, b0 = (e.local.bairros || [])[0], tempo = (e.local.on && b0 && b0.tempo) || s.preparo || (e.retirada.on ? e.retirada.tempo : '');
  var st = (tempo ? '<div><small>' + (e.local.on ? 'Entrega' : 'Retirada') + '</small><b>' + esc(tempo) + '</b></div>' : '') + (e.local.on ? '<div><small>Pedido mínimo</small><b>' + (e.local.minimo ? brl(e.local.minimo) : 'Sem mínimo') + '</b></div>' : '') + (e.brasil.on ? '<div><small>Envio</small><b>Todo o Brasil</b></div>' : '') + (!tempo && !e.local.on && !e.brasil.on ? '<div><small>Pedidos</small><b>Online</b></div>' : '');
  return '<div class="aph"><div class="apbg">' + (im ? '<img src="' + esc(im.split('#')[0]) + '" alt="">' : bannerHTML(s, 220)) + '</div><div class="wrap"><div class="apcard"><div class="aplogo">' + logoSVG(s, 84) + '</div><h1 class="ttl">' + esc(s.nome) + '</h1><div class="apsub">' + (s.cidade ? ic('pin', 15) + ' ' + esc(s.cidade) + ' <span aria-hidden="true">•</span> ' : '') + '<button data-act="info">Mais informações</button></div>' + (s.tipo === 'comida' ? '<div class="apopen ' + (isOpen(s) ? 'on' : 'off') + '">' + esc(openTxt(s)) + '</div>' : '') + (st ? '<div class="apstats">' + st + '</div>' : '') + '</div></div></div>' + apExtras(s);
};
BODY.app = function (s) { return searchBar(s) + apList(s); };

/* ---------- abas Promoções e Pedidos ---------- */
function apPromoTab(s) {
  var l = apPromos(s), R = s.rec && s.rec.cupons, cup = R && R.on ? (R.list || []).filter(function (c) { return c.on && c.pub; }) : [];
  return '<div class="wrap aptab"><h1 class="ttl aptt">Promoções</h1>' + (cup.length ? '<div class="apcups">' + cup.map(function (c) { return '<div class="apcup"><span class="apcupi">' + ic('pct', 20) + '</span><span><b>' + esc(c.cod) + '</b><small>' + esc(typeof cupDesc === 'function' ? cupDesc(c) : '') + (c.min ? ' · acima de ' + brl(c.min) : '') + '</small></span></div>'; }).join('') + '</div><p class="apnote">Use o cupom no fechamento do pedido.</p>' : '') + (l.length ? '<div class="aprows">' + l.map(function (p) { return apRow(p, s); }).join('') + '</div>' : '<div class="apempty">' + ic('pct', 34) + '<b>Nenhuma promoção agora</b><span>Volte mais tarde ou veja o cardápio completo.</span><button class="btn" data-act="aptab" data-v="inicio">Ver cardápio</button></div>') + '</div>';
}
function apOrdersTab(s) {
  var l = ordersOf(s.id);
  return '<div class="wrap aptab"><h1 class="ttl aptt">Meus pedidos</h1>' + (l.length ? '<div class="apords">' + l.slice(0, 30).map(function (o) { var et = o.cancelado ? 'Cancelado' : (etapas(o, s)[o.etapa || 0] || ''), dt = new Date(o.criado || Date.now()); return '<button class="apord" data-act="apord" data-id="' + esc(o.id) + '"><span class="apordi">' + ic('receipt', 20) + '</span><span class="apordt"><b>Pedido #' + esc(String(o.num || '')) + '</b><small>' + dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + brl(o.total || 0) + '</small></span><em class="' + (o.cancelado ? 'x' : (o.etapa || 0) >= 4 ? 'ok' : '') + '">' + esc(et) + '</em></button>'; }).join('') + '</div>' : '<div class="apempty">' + ic('receipt', 34) + '<b>Você ainda não pediu aqui</b><span>Seus pedidos desta loja aparecem nesta aba.</span><button class="btn" data-act="aptab" data-v="inicio">Fazer meu pedido</button></div>') + '</div>';
}
function apNav(s) {
  var n = cartCount(s), t = UI.apTab || 'inicio', it = [['inicio', 'home', 'Início']].concat(apOn(s, 'promo') ? [['promo', 'pct', 'Promoções']] : []).concat([['pedidos', 'receipt', 'Pedidos'], ['cart', 'bag', 'Carrinho']]);
  return '<nav class="apnav" aria-label="Navegação da loja">' + it.map(function (x) { return '<button class="' + (t === x[0] ? 'on' : '') + '" ' + (x[0] === 'cart' ? 'data-act="cart"' : 'data-act="aptab" data-v="' + x[0] + '"') + (t === x[0] ? ' aria-current="page"' : '') + '>' + ic(x[1], 22) + (x[0] === 'cart' && n ? '<i class="apnb">' + n + '</i>' : '') + '<span>' + x[2] + '</span></button>'; }).join('') + '</nav>';
}

/* ---------- monta a vitrine ---------- */
var _rl7 = renderLoja;
renderLoja = function (s, preview) {
  if (!preview && UI.ckStep) return _rl7(s, preview);
  var t = tplBase(s.template), nav = apOn(s, 'nav'), tab = nav ? (UI.apTab || 'inicio') : 'inicio';
  if (tab === 'promo' && !apOn(s, 'promo')) tab = 'inicio';
  if (tab !== 'inicio') return '<div class="sf apn ' + sfCls(s) + '" style="' + vars(s) + (preview ? '' : ';min-height:100vh') + '">' + topBar(s) + (tab === 'promo' ? apPromoTab(s) : apOrdersTab(s)) + cartBar(s) + apNav(s) + '</div>';
  var h = _rl7(s, preview);
  if (t !== 'app') { var x = apExtras(s); if (x) { var hero = HERO[t](s), i = h.indexOf(hero); if (i >= 0) h = h.slice(0, i + hero.length) + x + h.slice(i + hero.length); } }
  if (nav) { h = h.replace('class="sf ', 'class="sf apn '); var j = h.lastIndexOf('</div>'); h = h.slice(0, j) + apNav(s) + h.slice(j); }
  return h;
};
/* banner que passa sozinho */
setInterval(function () {
  var el = document.querySelector('.apbn'); if (!el || document.hidden) return;
  var n = el.children.length; if (n < 2) return;
  if (el.matches(':hover') || Date.now() - (UI.apbt || 0) < 5000) return;
  UI.apbi = ((UI.apbi || 0) + 1) % n;
  el.scrollTo({ left: UI.apbi * el.clientWidth, behavior: 'smooth' });
  document.querySelectorAll('.apdots i').forEach(function (d, k) { d.classList.toggle('on', k === UI.apbi); });
}, 3800);
document.addEventListener('scroll', function (e) {
  var t = e.target; if (!t || !t.classList || !t.classList.contains('apbn')) return;
  var i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); if (i !== UI.apbi) { UI.apbi = i; document.querySelectorAll('.apdots i').forEach(function (d, k) { d.classList.toggle('on', k === i); }); }
}, true);
document.addEventListener('touchstart', function (e) { if (e.target.closest && e.target.closest('.apbn')) UI.apbt = Date.now(); }, { passive: true });

/* ---------- calcular taxa e tempo de entrega ---------- */
function apFreteHTML() {
  var s = store(), e = s.entrega, q = apNorm(UI.apfq), bs = (e.local.bairros || []).filter(function (b) { return !q || apNorm(b.n).indexOf(q) >= 0; });
  var loc = e.local.on ? '<label class="srch apfs">' + ic('search', 18) + '<input data-in="apfq" value="' + esc(UI.apfq || '') + '" placeholder="Digite seu bairro" aria-label="Buscar bairro"></label><div class="apfl">' + (bs.length ? bs.map(function (b) { var free = e.local.gratisAcima ? ' <small>grátis acima de ' + brl(e.local.gratisAcima) + '</small>' : ''; return '<div class="apfi"><span><b>' + esc(b.n) + '</b>' + (b.tempo ? '<small>' + ic('clock', 13) + ' ' + esc(b.tempo) + '</small>' : '') + '</span><strong>' + (b.taxa ? brl(b.taxa) : 'Grátis') + free + '</strong></div>'; }).join('') : '<div class="apempty sm">Não achamos esse bairro. Chame a loja no WhatsApp para confirmar.</div>') + '</div>' + (e.local.minimo ? '<p class="apnote">Pedido mínimo para entrega: <b>' + brl(e.local.minimo) + '</b></p>' : '') : '';
  var ret = e.retirada.on ? '<div class="apfi apret"><span><b>' + ic('store', 15) + ' Retirar na loja</b><small>' + esc(e.retirada.endereco || s.cidade || '') + (e.retirada.tempo ? ' · fica pronto em ' + esc(e.retirada.tempo) : '') + '</small></span><strong>Grátis</strong></div>' : '';
  var br = e.brasil.on ? '<div class="apfi"><span><b>' + ic('truck', 15) + ' Envio para todo o Brasil</b><small>O frete é calculado pelo CEP no fechamento.</small></span></div>' : '';
  return '<div class="scrim" data-act="closesheet"><div class="sheet ps apfsh ' + sfCls(s) + '" style="' + vars(s) + '" data-stop="1" role="dialog" aria-label="Taxa e tempo de entrega"><button class="x" data-act="closesheet" aria-label="Fechar">×</button><h2>Taxa e tempo de entrega</h2>' + (e.local.on ? '<p class="apnote" style="margin-top:0">Entregamos nestes bairros' + (e.local.bairros[0] && /toda a cidade/.test(e.local.bairros[0].n) ? '' : ':') + '</p>' : '') + loc + ret + br + '</div></div>';
}
var _ov7 = overlay;
overlay = function () { if (UI.sheet && UI.sheet.kind === 'frete') return apFreteHTML(); return _ov7(); };

/* ---------- monte seu pedido: foto em cada opção, busca, contador 0/3 e botão que diz o que falta ---------- */
function apGroupMin(g) { return g.obrig ? Math.max(1, g.min || 1) : (g.min || 0); }
function apFaltaTxt(g, tot) {
  if (g === 'tam') return 'Escolha o tamanho';
  if (g.cta) return g.cta;
  var n = String(g.n || '').trim(); n = n === n.toUpperCase() ? n.toLowerCase() : n.charAt(0).toLowerCase() + n.slice(1);
  var mn = apGroupMin(g); return mn - tot > 1 || tot > 0 ? 'Escolha mais ' + (mn - tot) + ' em ' + n : 'Escolha ' + n;
}
_sheet = function () {
  var sh = UI.sheet, s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }); if (!p) return '';
  var base = p.promo || p.preco, extra = 0, falta = null, ftot = 0, fg = null, gs = p.grupos || [], gq = sh.gq || {};
  var groups = gs.map(function (g, gi) {
    var sel = sh.sel[gi] || {}, tot = Object.keys(sel).reduce(function (a, k) { return a + sel[k]; }, 0), mn = apGroupMin(g), rep = g.max > g.ops.length, q = apNorm(gq[gi]);
    Object.keys(sel).forEach(function (k) { if (g.ops[k]) extra += (g.ops[k].p || 0) * sel[k]; });
    if (tot < mn && falta == null) { falta = g; ftot = tot; fg = gi; }
    var hasImg = g.ops.some(function (o) { return o.img; }), full = tot >= g.max;
    var ops = g.ops.map(function (o, oi) { return [o, oi]; }).filter(function (x) { return !q || apNorm(x[0].n).indexOf(q) >= 0; });
    return '<div class="gr apg' + (tot >= mn && mn ? ' apdone' : '') + '" id="apg-' + gi + '"><div class="apgh"><div><strong>' + esc(g.n) + '</strong><small>' + (g.max === 1 ? 'Escolha 1' : mn > 1 ? 'Escolha de ' + mn + ' a ' + g.max : 'Escolha até ' + g.max) + '</small></div><div class="apgc">' + (g.obrig ? (tot >= mn ? '<span class="apok">' + ic('check', 14) + '</span>' : '<span class="apob">Obrigatório</span>') : '') + '<span class="apcnt">' + tot + '/' + g.max + '</span></div></div>' +
      (g.ops.length > 7 ? '<label class="srch apgs">' + ic('search', 18) + '<input data-in="gq.' + gi + '" value="' + esc(gq[gi] || '') + '" placeholder="Pesquise pela opção..." aria-label="Pesquisar em ' + esc(g.n) + '"></label>' : '') +
      (ops.length ? ops.map(function (x) {
        var o = x[0], oi = x[1], n = sel[oi] || 0, dis = !n && full && g.max > 1;
        var ctl = rep ? (n ? '<span class="stp"><button data-act="optm" data-g="' + gi + '" data-o="' + oi + '" aria-label="Menos ' + esc(o.n) + '">−</button><b>' + n + '</b><button data-act="opt" data-g="' + gi + '" data-o="' + oi + '" aria-label="Mais ' + esc(o.n) + '">+</button></span>' : '<button class="applus" data-act="opt" data-g="' + gi + '" data-o="' + oi + '" aria-label="Adicionar ' + esc(o.n) + '"' + (full ? ' disabled' : '') + '>+</button>') : '<span class="' + (g.max === 1 ? 'aprad' : 'apchk') + (n ? ' on' : '') + '" aria-hidden="true">' + (n && g.max > 1 ? ic('check', 14) : '') + '</span>';
        return '<div class="apop' + (n ? ' on' : '') + (dis ? ' dis' : '') + '"' + (rep ? '' : ' data-act="apopt" data-g="' + gi + '" data-o="' + oi + '" role="' + (g.max === 1 ? 'radio' : 'checkbox') + '" aria-checked="' + (n ? 'true' : 'false') + '" tabindex="0"') + '>' + (hasImg ? '<span class="apoim">' + (o.img ? prodImg(o.img, o.n) : '') + '</span>' : '') + '<span class="apon"><b>' + esc(o.n) + '</b>' + (o.d ? '<small>' + esc(o.d) + '</small>' : '') + (o.p ? '<span class="apop2">+ ' + brl(o.p) + '</span>' : '') + '</span>' + ctl + '</div>';
      }).join('') : '<div class="apempty sm">Nada com esse nome.</div>') + '</div>';
  }).join('');
  var vars0 = p.vars || [], vsel = vars0[sh.v], vb = '';
  if (vars0.length) { if (!vsel && falta == null) { falta = 'tam'; fg = 'v'; } vb = '<div class="gr apg" id="apg-v"><div class="apgh"><div><strong>' + (vars0[0].n.match(/^\d/) ? 'Aro' : 'Tamanho') + '</strong><small>Escolha 1</small></div><div class="apgc">' + (vsel ? '<span class="apok">' + ic('check', 14) + '</span>' : '<span class="apob">Obrigatório</span>') + '</div></div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' + vars0.map(function (v, i) { return '<button class="vch' + (sh.v === i ? ' on' : '') + '" data-act="var" data-i="' + i + '"' + (v.est ? '' : ' disabled') + '>' + esc(v.n) + '</button>'; }).join('') + '</div><div style="font-size:13px;margin-top:8px;color:var(--mt)">' + (vsel ? (vsel.est === 1 ? 'Última unidade!' : vsel.est + ' em estoque') : 'Os riscados estão esgotados.') + '</div></div>'; }
  sh.extra = extra; var tot = (base + extra) * sh.qtd, closed = s.tipo === 'comida' && !isOpen(s);
  var btn = falta != null ? '<button class="go apmiss" data-act="apfalta" data-g="' + fg + '">' + esc(apFaltaTxt(falta, ftot)) + '</button>' : '<button class="go" data-act="addcart">Adicionar <span>' + brl(tot) + '</span></button>';
  return '<div class="scrim" data-act="closesheet"><div class="sheet ps t-' + s.template + '" style="' + vars(s) + '" data-stop="1" role="dialog" aria-label="' + esc(p.n) + '"><button class="x" data-act="closesheet" aria-label="Fechar">×</button><div style="aspect-ratio:4/3;overflow:hidden;background:#fff">' + prodImg(p.img, p.n) + '</div><div style="padding:18px 18px 8px"><span class="pill" style="background:var(--sfc)">' + esc((s.cats.find(function (c) { return c.id === p.cat; }) || {}).n || '') + '</span><h2 style="font-size:26px;margin:10px 0 6px">' + esc(p.n) + '</h2><p style="margin:0;color:var(--mt)">' + esc(p.d) + '</p>' + (p.serve ? '<div style="font-size:14px;font-weight:700;color:var(--mt);margin-top:10px">Serve ' + p.serve + (p.serve > 1 ? ' pessoas' : ' pessoa') + '</div>' : '') + '<div style="margin:16px 0 4px;padding-top:14px;border-top:1px solid var(--ln)">' + (apFrom(p) ? '<small style="color:var(--mt)">A partir de </small>' : '') + price(p) + (p.promo && p.promo < p.preco ? ' <i class="appct">-' + apPct(p) + '%</i>' : '') + '</div>' + groups + vb + (s.tipo === 'comida' ? '<label class="lbl" style="margin-top:16px;color:var(--mt)">Alguma observação?<textarea class="inp" data-in="obs" rows="2" placeholder="Ex.: sem cebola, molho à parte" style="background:transparent;color:var(--tx);border-color:var(--ln)">' + esc(sh.obs || '') + '</textarea></label>' : '') + '</div><div class="bar">' + (closed ? '<div class="warnb">' + ic('clock', 18) + ' ' + esc(openTxt(s)) + (s.agendamento ? '. Você já pode agendar seu pedido.' : '') + '</div>' : '') + '<div style="display:flex;gap:10px"><div class="stp"><button data-act="qm" aria-label="Menos">−</button><b style="width:26px;text-align:center">' + sh.qtd + '</b><button data-act="qp" aria-label="Mais">+</button></div>' + btn + '</div></div></div></div>';
};

/* ---------- ações ---------- */
Object.assign(ACT, {
  apcat: function (d) { UI.cat = UI.cat === d.id && d.id !== 'todos' ? 'todos' : d.id; UI.q = ''; UI.apTab = 'inicio'; setTimeout(function () { var el = document.getElementById('aplist') || document.querySelector('.sf h2.sec'); if (el && d.id !== 'todos') el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40); },
  aptab: function (d) { UI.apTab = d.v; UI.sheet = null; var ph = document.querySelector('.phone>div'); if (ph) ph.scrollTop = 0; else window.scrollTo(0, 0); },
  apfrete: function () { UI.sheet = { kind: 'frete' }; UI.apfq = ''; },
  apord: function (d) { var o = ST.orders.find(function (x) { return String(x.id) === String(d.id); }); if (!o) return; if (o.token && window.MV_MODE) { location.href = '/pedido/' + o.token; return 'nav'; } UI.orderId = o.id; go('pedido'); return 'nav'; },
  apopt: function (d) {
    var sh = UI.sheet, p = store(sh.sid).prods.find(function (x) { return x.id === sh.pid; }), g = p.grupos[+d.g], o = +d.o, sel = sh.sel[d.g] || (sh.sel[d.g] = {});
    if (g.max === 1) { var had = sel[o]; sh.sel[d.g] = {}; if (!had || g.obrig) sh.sel[d.g][o] = 1; }
    else if (sel[o]) delete sel[o];
    else { var tot = Object.keys(sel).reduce(function (a, k) { return a + sel[k]; }, 0); if (tot >= g.max) { toast('Você já escolheu ' + g.max + ' em ' + g.n + '. Tire um para trocar.'); return 'nav'; } sel[o] = 1; }
    var nt = Object.keys(sh.sel[d.g]).reduce(function (a, k) { return a + sh.sel[d.g][k]; }, 0);
    if (nt >= g.max && g.max >= 1) setTimeout(function () { var nx = document.querySelector('.apg:not(.apdone)'), cur = document.getElementById('apg-' + d.g); if (nx && cur && nx !== cur && nx.compareDocumentPosition(cur) & 2) nx.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  },
  apfalta: function (d) { var el = document.getElementById('apg-' + d.g); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } return 'nav'; },
  aptog: function (d) { var s = store(); if (typeof recOf === 'function') recOf(s); s.rec = s.rec || {}; s.rec.app = s.rec.app || {}; s.rec.app[d.v] = !apOn(s, d.v); save(); toast(APL[d.v][0] + (s.rec.app[d.v] ? ' ligado' : ' desligado')); },
  ingopen: function (d) { UI.ingp = { t: d.t, g: d.g, o: d.o }; UI.ingq = ''; UI.ingc = d.t === 'op' ? 'todos' : 'todos'; },
  ingclose: function () { UI.ingp = null; },
  ingcat: function (d) { UI.ingc = d.v; },
  ingpick: function (d) {
    var P = UI.ingp, e = UI.edit; if (!P || !e) return;
    if (P.t === 'op') { var op = e.grupos[+P.g].ops[+P.o]; op.img = d.v ? 'ing:' + d.v : ''; if (d.v && /^(Opção|Nova opção)/.test(op.n)) op.n = ING[d.v].n; }
    else if (d.v) ACT.pickimg({ v: 'ing:' + d.v });
    UI.ingp = null;
  },
  ingauto: function (d) {
    var g = UI.edit && UI.edit.grupos[+d.v]; if (!g) return; var n = 0;
    g.ops.forEach(function (o) { if (!o.img) { var k = ingGuess(o.n); if (k) { o.img = 'ing:' + k; n++; } } });
    toast(n ? n + (n > 1 ? ' fotos colocadas' : ' foto colocada') + '. Toque numa foto para trocar.' : 'Não achei fotos pelos nomes. Toque no quadradinho para escolher.');
  }
});
var ING_SYN = [['creme de ninho', 'creme-leite-po'], ['ninho trufado', 'creme-ninho-trufado'], ['ninho', 'leite-em-po'], ['leite em po', 'leite-em-po'], ['nutella', 'creme-avela-calda'], ['avela', 'creme-avela-calda'], ['ovomaltine', 'flocos-malte'], ['sucrilhos', 'cereal-milho'], ['disket', 'confeitos-coloridos'], ['m&m', 'confeitos-coloridos'], ['confete', 'confeitos-coloridos'], ['coloretti', 'confeitos-coloridos'], ['bis', 'wafer-chocolate'], ['kit kat', 'wafer-chocolate'], ['negresco', 'biscoito-recheado'], ['oreo', 'biscoito-recheado'], ['sonho de valsa', 'bombom'], ['ouro branco', 'bombom'], ['leite moca', 'leite-condensado'], ['condensado', 'leite-condensado'], ['catupiry', 'requeijao'], ['coca zero', 'lata-cola-zero'], ['coca', 'lata-cola'], ['cola', 'lata-cola'], ['guarana', 'lata-guarana'], ['fanta uva', 'lata-uva'], ['fanta', 'lata-laranja'], ['sprite', 'lata-limao'], ['schweppes', 'lata-tonica'], ['tonica', 'lata-tonica'], ['h2oh', 'agua-saborizada'], ['agua com gas', 'agua-com-gas'], ['agua de coco', 'agua-coco'], ['agua', 'agua-sem-gas'], ['heineken', 'cerveja-long-neck'], ['cerveja', 'lata-cerveja'], ['red bull', 'energetico'], ['monster', 'energetico-preto'], ['energetico', 'energetico'], ['acai', 'acai'], ['cupuacu', 'cupuacu'], ['granulado', 'granulado'], ['pacoca', 'pacoca-farofa'], ['amendoim', 'amendoim'], ['castanha', 'castanha'], ['chantilly', 'chantilly'], ['calda', 'calda-chocolate'], ['batata', 'batata-frita'], ['fritas', 'batata-frita'], ['cheddar', 'cheddar-cremoso'], ['bacon', 'bacon'], ['ovo', 'ovo'], ['salada', 'alface'], ['mussarela', 'mussarela'], ['queijo', 'queijo']];
function ingGuess(name) {
  var n = apNorm(name).replace(/[^a-z0-9&]+/g, ' ').trim(); if (!n) return '';
  var ks = Object.keys(ING), nm = function (k) { return apNorm(ING[k].n).replace(/[^a-z0-9&]+/g, ' ').trim(); }, ex = ks.find(function (k) { return nm(k) === n; }); if (ex) return ex;
  var st = ks.find(function (k) { var m = nm(k); return m.indexOf(n) === 0 && n.length >= 4; }); if (st) return st;
  var ct = ks.filter(function (k) { var m = nm(k); return m.length >= 4 && n.indexOf(m) >= 0; }).sort(function (a, b) { return ING[b].n.length - ING[a].n.length; })[0]; if (ct) return ct;
  var sy = ING_SYN.find(function (x) { return (' ' + n + ' ').indexOf(' ' + x[0] + ' ') >= 0 || (x[0].length > 4 && n.indexOf(x[0]) >= 0); });
  return sy && ING[sy[1]] ? sy[1] : '';
}
document.addEventListener('keydown', function (e) { var el = e.target.closest && e.target.closest('.apop[data-act]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); } });

var _setIn7 = setIn;
setIn = function (k, v, c) {
  if (k === 'apfq') { UI.apfq = v; render(); return; }
  if (k.indexOf('gq.') === 0) { if (UI.sheet) { UI.sheet.gq = UI.sheet.gq || {}; UI.sheet.gq[k.slice(3)] = v; } render(); return; }
  if (k === 'ingq') { UI.ingq = v; render(); return; }
  if (k.indexOf('gcta.') === 0 && UI.edit) { var g = UI.edit.grupos[+k.slice(5)]; if (g) g.cta = v; return; }
  return _setIn7(k, v, c);
};

/* ---------- painel: Recursos, editor com fotos nas opções e biblioteca ---------- */
if (typeof pRecursos === 'function') {
  var _pRec7 = pRecursos;
  pRecursos = function (s) {
    var tpl = TPL[s.template] && TPL[s.template].base === 'app';
    return _pRec7(s) + '<div class="card aprec"><div><h3>Vitrine estilo app de delivery</h3><p class="mut">Liga e desliga cada parte da sua loja. ' + (tpl ? 'Seu modelo “' + esc(TPL[s.template].nome) + '” já vem com quase tudo ligado.' : 'Funciona em qualquer modelo. Os modelos “Estilo App” (em Aparência) já vêm prontos.') + '</p></div>' + APK.map(function (k) { return '<div class="aprecr"><span><strong>' + APL[k][0] + '</strong><span class="mut">' + APL[k][1] + '</span></span><button class="sw' + (apOn(s, k) ? ' on' : '') + '" data-act="aptog" data-v="' + k + '" aria-label="' + APL[k][0] + '" aria-pressed="' + apOn(s, k) + '"></button></div>'; }).join('') + '<div class="aprecr"><span><strong>Fotos prontas nas opções do “monte seu”</strong><span class="mut">Em Cardápio, abra um item e toque no quadradinho ao lado de cada opção (granola, morango, caldas, bebidas…). São ' + Object.keys(ING).length + ' fotos com fundo branco. A busca e o contador “0/3” aparecem sozinhos.</span></span></div></div>';
  };
}
function ingPickerHTML() {
  var P = UI.ingp; if (!P) return '';
  var c = UI.ingc || 'todos', l = ingFind(UI.ingq, c), cur = P.t === 'op' && UI.edit ? ((UI.edit.grupos[+P.g] || {}).ops || [])[+P.o] : null;
  return '<div class="scrim ingsc" data-act="ingclose"><div class="sheet ingp" data-stop="1" role="dialog" aria-label="Biblioteca de fotos"><button class="x" data-act="ingclose" aria-label="Fechar">×</button><h2>Biblioteca de fotos</h2><p class="mut">' + (P.t === 'op' ? 'Foto para “' + esc(cur ? cur.n : '') + '”.' : 'Adicionar foto ao item.') + ' Toque para escolher.</p><label class="srchw">' + ic('search', 18) + '<input class="inp" data-in="ingq" value="' + esc(UI.ingq || '') + '" placeholder="Ex.: morango, granola, guaraná, bacon" aria-label="Buscar foto"></label><div class="ingcs">' + [['todos', 'Todas']].concat(ING_CATS).map(function (x) { return '<button class="chip' + (c === x[0] ? ' on' : '') + '" data-act="ingcat" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="ingg">' + (cur && cur.img ? '<button class="ingi rm" data-act="ingpick" data-v=""><span>×</span><b>Sem foto</b></button>' : '') + l.map(function (k) { return '<button class="ingi' + (cur && cur.img === 'ing:' + k ? ' on' : '') + '" data-act="ingpick" data-v="' + k + '"><span>' + ingSVG(k) + '</span><b>' + esc(ING[k].n) + '</b></button>'; }).join('') + (l.length ? '' : '<p class="mut">Nada com esse nome. Tente outra palavra.</p>') + '</div></div></div>';
}
if (typeof editHTML === 'function') {
  var _edit7 = editHTML;
  editHTML = function () {
    var p = UI.edit, h = _edit7(); if (!p) return h;
    h = h.replace(/<input class="inp" data-in="o\.(\d+)\.(\d+)\.n"/g, function (m, g, o) { var op = ((p.grupos || [])[+g] || {}).ops; op = op && op[+o]; return '<button class="opimg" data-act="ingopen" data-t="op" data-g="' + g + '" data-o="' + o + '" aria-label="Escolher foto da opção" title="Escolher foto">' + (op && op.img ? prodImg(op.img, op.n) : '<span>' + ic('plus', 14) + 'foto</span>') + '</button>' + m; });
    h = h.replace(/(<button class="btn sm" data-act="addo" data-v="(\d+)"[^>]*>[^<]*<\/button>)/g, function (m, a, g) { return '<div class="row" style="gap:8px">' + a + '<button class="btn sm" data-act="ingauto" data-v="' + g + '">' + ic('bolt', 14) + ' Fotos automáticas</button></div>'; });
    h = h.replace(/(<div class="row" style="gap:8px"><button class="btn sm" data-act="addo" data-v="(\d+)")/g, function (m, a, g) { var gr = (p.grupos || [])[+g] || {}; return '<label class="lbl apctal">Texto do botão quando faltar escolher <span class="mut">(opcional)</span><input class="inp" data-in="gcta.' + g + '" value="' + esc(gr.cta || '') + '" placeholder="' + esc(apFaltaTxt(gr, 0)) + '"></label>' + a; });
    var lib = '<button class="btn sm inglib" data-act="ingopen" data-t="prod">' + ic('search', 15) + ' Fotos prontas</button>';
    if (h.indexOf('<div class="eig">') >= 0) h = h.replace('<div class="eig">', '<div class="inglibw">' + lib + '<span class="mut">Bebidas, frutas, caldas, lanche… com fundo branco</span></div><div class="eig">');
    return h + ingPickerHTML();
  };
}
if (typeof tplCard === 'function') {
  var _tpl7 = tplCard;
  tplCard = function (t, on, act) { var d = TPL[t]; if (!d || d.base !== 'app') return _tpl7(t, on, act); d.base = 'mercado'; var h = _tpl7(t, on, act); d.base = 'app'; return h; };
}
render();
