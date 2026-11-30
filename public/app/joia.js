/* MINHAVIT · modelo Ateliê: loja com cara de site próprio de marca (semijoias, joias, beleza, acessórios) */
(function () {
  var NEW = {
    'acess-lp6': { nome: 'Ateliê Dourado', base: 'atelie', cat: 'acess', tipo: 'produtos', desc: 'Site de marca: capa com foto grande, selos de garantia, categorias em círculos, mais desejados, história da marca e cuidados com a peça.', fh: 'pf', fb: 'man', r: 'p', cs: '', pal: { n: 'Dourado', p: '#8A6A2F', a: '#D9BF8C', bg: '#FBF8F2', tx: '#1E1A14' }, img: 'img/lu-solitario.jpg', icn: 'diamante' },
    'acess-lp7': { nome: 'Ateliê Prata', base: 'atelie', cat: 'acess', tipo: 'produtos', desc: 'Site de marca em preto e prata: capa grande, selos, categorias em círculos e cuidados com a peça.', fh: 'pf', fb: 'man', r: 'p', cs: '', pal: { n: 'Prata', p: '#2B2B2E', a: '#B9BCC4', bg: '#F6F6F7', tx: '#151517' }, img: 'img/lu-alianca.jpg', icn: 'diamante' },
    'beleza-lp6': { nome: 'Ateliê Rosé', base: 'atelie', cat: 'beleza', tipo: 'produtos', desc: 'Site de marca em rosé: capa grande, selos, categorias em círculos e a história da marca.', fh: 'pf', fb: 'man', r: 'p', cs: '', pal: { n: 'Rosé', p: '#A0556B', a: '#E8C3CC', bg: '#FCF7F7', tx: '#2A1A1F' }, img: 'img/lu-argola.jpg', icn: 'diamante' }
  };
  var out = {}, seen = {};
  Object.keys(TPL).forEach(function (k) { var c = TPL[k].cat; if (!seen[c]) { seen[c] = 1; Object.keys(NEW).forEach(function (n) { if (NEW[n].cat === c) out[n] = NEW[n]; }); } out[k] = TPL[k]; });
  Object.keys(NEW).forEach(function (n) { if (!out[n]) out[n] = NEW[n]; });
  TPL = out;
  if (typeof LPB !== 'undefined' && LPB.indexOf('atelie') < 0) LPB.push('atelie');
})();
IC.gift = IC.gift || 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0';
IC.medal = IC.medal || 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13l-2 8 5-3 5 3-2-8';

function jaTrust(s) {
  var L = (s.entrega && s.entrega.local) || {}, it = [['medal', 'Garantia de 1 ano', 'Em todas as peças']];
  if (L.gratisAcima) it.push(['truck', 'Frete grátis', 'Acima de ' + brl(L.gratisAcima)]); else if (s.entrega && s.entrega.brasil && s.entrega.brasil.on) it.push(['truck', 'Enviamos para todo o Brasil', 'Com código de rastreio']);
  it.push(['gift', 'Embalagem para presente', 'Sem custo a mais']);
  it.push(s.lp && +s.lp.parc > 1 && s.pag && s.pag.mp ? ['card', 'Parcele em até ' + s.lp.parc + 'x', 'No cartão de crédito'] : ['shield', 'Compra segura', 'Pix ou cartão']);
  return '<div class="jatr">' + it.map(function (x) { return '<div><span>' + ic(x[0], 22) + '</span><p><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></p></div>'; }).join('') + '</div>';
}
function jaCats(s) {
  var cs = lpCats(s); if (cs.length < 2) return '';
  return '<div class="wrap jasec"><span class="jak">Coleções</span><h2 class="sec">Compre por categoria</h2><div class="jacc">' + cs.slice(0, 8).map(function (c) { var p = s.prods.find(function (x) { return x.cat === c.id && x.ativo !== false; }); return '<button data-act="lpcat" data-v="' + esc(c.id) + '"><span>' + (p ? galImg(pImgs(p)[0], c.n) : '') + '</span><b>' + esc(c.n) + '</b></button>'; }).join('') + '</div></div>';
}
function jaStory(s) {
  var ps = s.prods.filter(function (p) { return p.ativo !== false && p.img && String(p.img).indexOf('svg:') !== 0; }), p = ps[1] || ps[0];
  if (!p) return '';
  return '<div class="wrap jasec"><div class="jast"><div class="jasti">' + galImg(pImgs(p)[0], p.n) + '</div><div class="jastt"><span class="jak">Nossa história</span><h2 class="sec">Feitas para brilhar todos os dias</h2><p>' + esc(s.bio || 'Peças escolhidas uma a uma, com acabamento de qualidade e atendimento de perto.') + '</p><button class="jabt" data-act="lpgo">Conhecer as peças</button></div></div></div>';
}
function jaCare(s) {
  var q = [['Como limpar a minha peça?', 'Use um pano macio e seco depois de usar. Evite perfume, cloro e água do mar direto na peça.'], ['Qual é a garantia?', 'Todas as peças têm garantia contra defeitos de fabricação. Fale com a gente no WhatsApp com a foto do pedido.'], ['Posso trocar?', 'Sim. Você tem 7 dias depois de receber para pedir a troca, com a peça sem uso e na embalagem.']];
  if (s.tipo !== 'produtos') return '';
  return '<div class="wrap jasec"><span class="jak">Cuidados</span><h2 class="sec">Dúvidas frequentes</h2><div class="jafq">' + q.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join('') + '</div></div>';
}
HERO.atelie = function (s) {
  return '<div class="jah"><div class="jahi">' + lpHeroImg(s) + '</div><div class="jaht"><span class="jak">' + esc(s.segmento || 'Nova coleção') + (s.cidade ? ' · ' + esc(String(s.cidade).split('/')[0]) : '') + '</span><h1 class="ttl">' + esc(s.nome) + '</h1>' + (s.bio ? '<p>' + esc(s.bio) + '</p>' : '') + '<div class="jab"><button class="jabt" data-act="lpgo">Ver a coleção</button>' + (s.whatsapp ? '<button class="jabt o" data-act="wa">' + waIcon(18) + ' Atendimento</button>' : '') + '</div></div></div>' + jaTrust(s);
};
BODY.atelie = function (s) {
  var all = UI.cat === 'todos' && !UI.q;
  return (all ? jaCats(s) + lpRow('Os mais desejados', lpBest(s), s) + jaStory(s) : '') + '<div id="lplist"></div>' + searchBar(s) + bySections(s, lpGrid('two')) + (all ? jaCare(s) + lpWa(s) : '');
};
(function () {
  var _tc = tplCard;
  tplCard = function (t, on, act) { var d = TPL[t]; if (!d || d.base !== 'atelie') return _tc(t, on, act); d.base = 'editorial'; try { return _tc(t, on, act); } finally { d.base = 'atelie'; } };
})();
