/* MINHAVIT · nichos prontos: tipo de loja (cardápio ou vitrine), nichos com emoji, categorias e grupos prontos,
   montador de pizza (meio a meio + borda) e desconto no Pix */

/* ---------- tipo de loja ---------- */
var RAMOS = [
  { id: 'cardapio', e: '🍔', t: 'Cardápio de comida e bebida', d: 'Delivery, retirada e pedido na mesa. Hamburgueria, pizzaria, açaí, japonês, marmita, salgados…', tipo: 'comida' },
  { id: 'vitrine', e: '🛍️', t: 'Vitrine de produtos', d: 'Roupas, joias, maquiagem, perfumes, presentes e decoração. Com tamanhos, cores e estoque.', tipo: 'produtos' },
  { id: 'outros', e: '📦', t: 'Outros produtos', d: 'Pet shop, eletrônicos, celular, suplementos, água e gás, peças e variedades.', tipo: 'produtos' }
];
function ramoDe(sg) { if (!sg) return ''; if (sg.tipo === 'comida') return 'cardapio'; return sg.grp === 'Outros' ? 'outros' : 'vitrine'; }

var EMO = {
  'moda-fem': '👗', semijoias: '💍', bolos: '🎂', hamburguer: '🍔', acai: '🍧', make: '💄', infantil: '🧸', marmitas: '🍱', salgados: '🥟', fitness: '🏋️',
  personalizados: '🎁', perfumes: '🌸', pizza: '🍕', skincare: '🧴', calcados: '👟', praia: '👙', masculina: '👕', plus: '💃', lingerie: '🩱', evangelica: '👚',
  bolsas: '👜', relogios: '⌚', oculos: '🕶️', prata: '💎', cabelo: '💇', unhas: '💅', barbearia: '💈', cosmeticos: '🧴', massas: '🍝', japones: '🍣',
  lanches: '🌭', churrasco: '🍢', cafeteria: '☕', padaria: '🥖', docinhos: '🍫', fit: '🥗', adega: '🍺', hortifruti: '🍎', acougue: '🥩', cestas: '🧺',
  casa: '🛋️', cama: '🛏️', croche: '🧶', velas: '🕯️', flores: '💐', festas: '🎈', papelaria: '✏️', religiosos: '📿', livros: '📚', pet: '🐶',
  celular: '📱', eletronicos: '🎮', suplementos: '💪', naturais: '🌿', brinquedos: '🪀', bebe: '🍼', variedades: '🛒', atacado: '📦', gestante: '🤰', country: '🤠',
  bones: '🧢', chocolates: '🍬', pastelaria: '🥟', tapioca: '🫓', gas: '🔥', moveis: '🪑', construcao: '🔨', autopecas: '🏍️', outros: '✨'
};
var NNOME = { japones: 'Japonês e sushi', acai: 'Açaí e sorveteria', salgados: 'Salgados e empadinhas' };
function nchNome(s) { return NNOME[s.id] || s.n; }

/* categorias que já vêm prontas na loja nova */
var NCATS = {
  hamburguer: ['🍔 Hambúrgueres', '🍟 Porções', '🥤 Combos', '🥤 Bebidas', '🍰 Sobremesas'],
  pizza: ['🍕 Pizzas tradicionais', '⭐ Pizzas especiais', '🍫 Pizzas doces', '🥤 Bebidas'],
  japones: ['🍱 Combinados', '🍣 Sushis e sashimis', '🌯 Temakis', '🔥 Hot rolls', '🥟 Entradas', '🥤 Bebidas'],
  acai: ['🍧 Açaí no copo', '🥣 Açaí na tigela', '🍦 Sorvetes e milkshakes', '🥤 Bebidas'],
  salgados: ['🥟 Salgados fritos', '🥧 Empadinhas', '🎉 Kits para festa (cento)', '🥤 Bebidas'],
  pastelaria: ['🥟 Pastéis salgados', '🍫 Pastéis doces', '🥤 Bebidas'],
  marmitas: ['🍛 Marmitas do dia', '🍗 Pratos executivos', '🥗 Saladas', '🥤 Bebidas'],
  lanches: ['🌭 Cachorro-quente', '🍔 Lanches', '🍟 Porções', '🥤 Bebidas'],
  churrasco: ['🍢 Espetinhos', '🥩 Carnes', '🍚 Acompanhamentos', '🥤 Bebidas'],
  massas: ['🍝 Massas', '🍕 Pizzas', '🥗 Entradas', '🍷 Bebidas'],
  bolos: ['🎂 Bolos inteiros', '🍰 Fatias', '🧁 Cupcakes e doces', '📦 Encomendas'],
  docinhos: ['🍫 Brigadeiros', '🍬 Docinhos finos', '🎁 Caixas e kits'],
  chocolates: ['🍫 Trufas e bombons', '🎁 Caixas de presente', '🥚 Ovos de Páscoa'],
  cafeteria: ['☕ Cafés', '🥐 Salgados e pães', '🍰 Doces', '🧋 Bebidas geladas'],
  padaria: ['🍞 Pães', '🥐 Salgados', '🍰 Bolos e doces', '☕ Café da manhã'],
  fit: ['🥗 Saladas', '🍱 Marmitas fit', '🥤 Sucos e shakes'],
  adega: ['🍺 Cervejas', '🥃 Destilados', '🍷 Vinhos', '🧊 Gelo e carvão', '🥤 Refrigerantes e energéticos'],
  hortifruti: ['🍎 Frutas', '🥬 Verduras', '🥕 Legumes', '🛒 Mercearia'],
  acougue: ['🥩 Carne bovina', '🍗 Frango', '🥓 Suínos', '🧀 Frios'],
  tapioca: ['🫓 Tapiocas', '🌽 Cuscuz', '☕ Bebidas'],
  cestas: ['🧺 Cestas de café', '🎁 Kits presente'],
  'moda-fem': ['✨ Novidades', '👗 Vestidos', '👚 Blusas', '👖 Calças e saias', '🧥 Conjuntos'],
  semijoias: ['✨ Novidades', '💍 Anéis', '📿 Colares', '💫 Brincos', '⭕ Pulseiras', '🎁 Conjuntos'],
  prata: ['✨ Novidades', '💍 Anéis', '📿 Colares', '💫 Brincos', '⭕ Pulseiras'],
  make: ['💄 Boca', '👁️ Olhos', '✨ Pele', '🖌️ Pincéis'],
  perfumes: ['🌸 Femininos', '🌲 Masculinos', '🎁 Kits'],
  calcados: ['👟 Tênis', '👡 Sandálias', '👢 Botas', '🩴 Chinelos'],
  pet: ['🦴 Rações', '🧸 Brinquedos', '🛁 Higiene', '🐾 Acessórios']
};
function nchCats(segId, tipo) {
  var l = NCATS[segId] || (tipo === 'comida' ? ['🍽️ Pratos', '🥤 Bebidas', '🍰 Sobremesas'] : ['✨ Novidades', '🔥 Mais vendidos', '🏷️ Promoções']);
  return l.map(function (n) { return { id: 'c' + uid(), n: n }; });
}

/* grupos de opções prontos (aparecem ao cadastrar um item) */
var GO = function (n, l, p) { return l.map(function (x) { return { n: x, p: p || 0 }; }); };
var GPR = {
  talher: { t: '🍴 Talheres', g: { n: 'Precisa de talheres?', obrig: true, min: 1, max: 1, ops: [{ n: 'Não, obrigado', p: 0 }, { n: 'Sim (garfo e faca)', p: 0 }, { n: 'Sim + talheres extras', p: 100 }] } },
  zero: { t: '🥤 Zero ou tradicional', g: { n: 'Zero ou tradicional', obrig: true, min: 1, max: 1, ops: GO('', ['Tradicional', 'Zero']) } },
  ponto: { t: '🥩 Ponto da carne', g: { n: 'Ponto da carne', obrig: true, min: 1, max: 1, ops: GO('', ['Mal passada', 'Ao ponto', 'Bem passada']) } },
  turbine: { t: '🥓 Adicionais', g: { n: 'Turbine seu lanche', obrig: false, min: 0, max: 5, ops: [{ n: 'Bacon', p: 500 }, { n: 'Cheddar', p: 400 }, { n: 'Ovo', p: 250 }, { n: 'Carne extra', p: 900 }, { n: 'Cebola caramelizada', p: 300 }] } },
  bebida: { t: '🥤 Bebida', g: { n: 'Vai uma bebida?', obrig: false, min: 0, max: 3, ops: [{ n: 'Refrigerante lata', p: 700 }, { n: 'Suco natural', p: 900 }, { n: 'Água sem gás', p: 400 }] } },
  acomp: { t: '🍌 Acompanhamentos grátis', g: { n: 'Acompanhamentos', obrig: true, min: 1, max: 5, ops: GO('', ['Eu quero só o açaí (sem acompanhamentos)', 'Granola', 'Leite em pó', 'Paçoca', 'Banana', 'Leite condensado', 'Amendoim', 'Confete', 'Cereal de chocolate', 'Farinha láctea']) } },
  adicacai: { t: '🍓 Adicionais pagos', g: { n: 'Adicionais', obrig: false, min: 0, max: 5, ops: [{ n: 'Nutella', p: 500 }, { n: 'Morango', p: 300 }, { n: 'Kiwi', p: 300 }, { n: 'Ovomaltine', p: 300 }, { n: 'Bis', p: 300 }] } },
  calda: { t: '🍫 Calda', g: { n: 'Calda', obrig: false, min: 0, max: 1, ops: GO('', ['Chocolate', 'Morango', 'Caramelo', 'Leite condensado']) } },
  molho: { t: '🥢 Molhos do japonês', g: { n: 'Molhos', obrig: false, min: 0, max: 3, ops: GO('', ['Shoyu', 'Tarê', 'Shoyu light', 'Gengibre', 'Wasabi']) } },
  hashi: { t: '🥢 Hashi', g: { n: 'Precisa de hashi?', obrig: true, min: 1, max: 1, ops: GO('', ['Não, obrigado', 'Sim', 'Sim, com prendedor (criança)']) } },
  sabsalg: { t: '🥟 Sabores (escolha até 4)', g: { n: 'Sabores', obrig: true, min: 1, max: 4, ops: GO('', ['Coxinha', 'Bolinha de queijo', 'Kibe', 'Risole de presunto e queijo', 'Enroladinho de salsicha', 'Empadinha de frango']) } },
  molhosalg: { t: '🌶️ Molho', g: { n: 'Molho', obrig: false, min: 0, max: 2, ops: GO('', ['Pimenta', 'Barbecue', 'Maionese da casa']) } }
};
var GPRN = {
  hamburguer: ['ponto', 'turbine', 'bebida', 'talher', 'zero'], lanches: ['turbine', 'bebida', 'zero', 'talher'], acai: ['acomp', 'adicacai', 'calda', 'zero'],
  japones: ['hashi', 'molho', 'bebida', 'zero'], salgados: ['sabsalg', 'molhosalg', 'zero'], pastelaria: ['molhosalg', 'bebida', 'zero'], pizza: ['bebida', 'zero', 'talher']
};
function segIdOf(s) { return s.segId || ((typeof SEGS !== 'undefined' && SEGS.find(function (x) { return x.n === s.segmento; })) || {}).id || ''; }
function gprList(s) { var l = GPRN[segIdOf(s)] || (s.tipo === 'comida' ? ['talher', 'bebida', 'zero'] : []); return l.map(function (k) { return [k, GPR[k]]; }); }

/* ---------- cadastro: tipo de loja e nichos com emoji ---------- */
function nchRamoBody(w) {
  return '<div class="ramos">' + RAMOS.map(function (r) { var on = w.ramo === r.id; return '<button class="ramo' + (on ? ' on' : '') + '" data-act="wramo" data-v="' + r.id + '" aria-pressed="' + on + '"><span class="re">' + r.e + '</span><span class="rt"><b>' + esc(r.t) + '</b><small>' + esc(r.d) + '</small></span><span class="rk">' + (on ? ic('check', 16, 3) : '') + '</span></button>'; }).join('') + '</div>' +
    '<p class="mut" style="font-size:13.5px;margin:4px 2px 0">Isso muda o painel: cardápio tem adicionais, horário e entregador; vitrine tem tamanhos, cores, estoque e envio para o Brasil.</p>';
}
function nchCard(s, on) { return '<button class="nch' + (on ? ' on' : '') + '" data-act="wseg" data-v="' + s.id + '" aria-pressed="' + on + '"><span class="ne">' + (EMO[s.id] || '✨') + '</span><b>' + esc(nchNome(s)) + '</b>' + (on ? '<i>' + ic('check', 13, 3) + '</i>' : '') + '</button>'; }
function nchSegBody(w) {
  var r = w.ramo || 'cardapio', L = SEGS.filter(function (s) { return ramoDe(s) === r || s.id === 'outros' && r !== 'cardapio'; });
  var q = normTxt(w.sq), hits = q ? L.filter(function (s) { return normTxt(nchNome(s) + ' ' + s.n + ' ' + s.grp).indexOf(q) >= 0; }) : null;
  var srch = '<label class="srchw">' + ic('search', 20) + '<input class="inp" data-in="wiz.sq" value="' + esc(w.sq || '') + '" placeholder="' + (r === 'cardapio' ? 'Buscar: pizza, açaí, sushi, marmita…' : 'Buscar: roupa, joias, perfume, pet…') + '" aria-label="Buscar nicho"></label>';
  if (hits) return srch + (hits.length ? '<div class="nchs">' + hits.map(function (s) { return nchCard(s, w.seg === s.id); }).join('') + '</div>' : '<p class="mut">Nada com esse nome. Escolha a opção mais parecida abaixo.</p><div class="nchs">' + L.filter(function (s) { return s.pop; }).map(function (s) { return nchCard(s, w.seg === s.id); }).join('') + '</div>');
  var pop = L.filter(function (s) { return s.pop; }), rest = L.filter(function (s) { return !s.pop; });
  if (r === 'cardapio') { var top = ['hamburguer', 'pizza', 'japones', 'acai', 'salgados', 'marmitas']; pop = top.map(function (id) { return SEGS.find(function (s) { return s.id === id; }); }).filter(Boolean); rest = L.filter(function (s) { return top.indexOf(s.id) < 0; }); }
  var grp = {}; rest.forEach(function (s) { (grp[s.grp] = grp[s.grp] || []).push(s); });
  return srch + '<h3 class="ngh">🔥 Mais escolhidos</h3><div class="nchs">' + pop.map(function (s) { return nchCard(s, w.seg === s.id); }).join('') + '</div>' +
    Object.keys(grp).map(function (g) { return '<h3 class="ngh">' + (r === 'cardapio' ? 'Outros cardápios' : esc(g)) + '</h3><div class="nchs">' + grp[g].map(function (s) { return nchCard(s, w.seg === s.id); }).join('') + '</div>'; }).join('');
}
/* modelos só do tipo escolhido */
function nchTplOk(w, t) { var r = RAMOS.find(function (x) { return x.id === (w.ramo || 'cardapio'); }); return !r || !TPL[t] || TPL[t].tipo === r.tipo; }

(function () {
  if (typeof ACT === 'undefined') return;
  Object.assign(ACT, {
    wramo: function (d) { var w = UI.wiz; if (w.ramo !== d.v) { w.ramo = d.v; var sg = SEGS.find(function (s) { return s.id === w.seg; }); if (sg && ramoDe(sg) !== d.v) { w.seg = ''; w.tpl = ''; } w.sq = ''; } },
    gpr: function (d) { var e = UI.edit; if (!e || !GPR[d.v]) return; e.grupos = e.grupos || []; e.grupos.push(JSON.parse(JSON.stringify(GPR[d.v].g))); toast('Grupo “' + GPR[d.v].g.n + '” adicionado. Edite os nomes e preços como quiser.'); }
  });
})();

/* ---------- editor do item: grupos prontos + preço por tamanho (pizza) ---------- */
(function () {
  if (window.MV_MODE !== 'painel' && !window.MV_DEMO) return;
  var _eh = editHTML;
  editHTML = function () {
    var h = _eh(), s = store(), p = UI.edit; if (!p) return h;
    if (s.tipo === 'comida') {
      var l = gprList(s);
      if (l.length) h = h.replace(/(<h3 style="margin-top:6px">Complementos e opções<\/h3>)/, '$1<div class="gprw"><span>Grupos prontos para ' + esc(EMO[segIdOf(s)] ? EMO[segIdOf(s)] + ' ' : '') + (s.segmento || 'o seu cardápio') + ' · toque para adicionar</span><div class="gprs">' + l.map(function (x) { return '<button class="gprb" data-act="gpr" data-v="' + x[0] + '">' + esc(x[1].t) + '</button>'; }).join('') + '</div></div>');
      var Z = s.pz;
      if (Z && Z.on) {
        var isP = Array.isArray(p.pz);
        var box = '<div class="pzed"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:10px"><span><b>🍕 Este item é uma pizza</b><br><small class="mut">Preço por tamanho, meio a meio e borda pelo montador.</small></span><button class="sw' + (isP ? ' on' : '') + '" data-act="pzitem" aria-label="É pizza"></button></div>' +
          (isP ? '<div class="pzgrid">' + (Z.tams || []).map(function (t, i) { return '<label class="lbl">' + esc(t.n) + (t.f ? ' <small class="mut">' + t.f + ' fatias</small>' : '') + '<input class="inp" data-in="pzp.' + i + '" value="' + (p.pz[i] ? money(p.pz[i]) : '') + '" placeholder="0,00" inputmode="decimal"></label>'; }).join('') + '</div><small class="mut">Deixe em branco o tamanho que esse sabor não tem.</small>' : '') + '</div>';
        h = h.replace(/(<div class="grid" style="grid-template-columns:1fr 1fr 1fr">)/, box + '$1');
        if (isP) h = h.replace(/<label class="lbl">Preço<input class="inp" data-in="edit\.preco"[^>]*><\/label>/, '').replace(/<label class="lbl">Promoção<input class="inp" data-in="edit\.promo"[^>]*><\/label>/, '');
      }
    }
    return h;
  };
  ACT.pzitem = function () { var p = UI.edit, s = store(); if (Array.isArray(p.pz)) { delete p.pz; } else { p.pz = (s.pz.tams || []).map(function (t, i) { return i === 0 && p.preco ? p.preco : 0; }); } };
  var _si = setIn;
  setIn = function (k, v, ch) {
    var m = /^pzp\.(\d+)$/.exec(k);
    if (m && UI.edit && Array.isArray(UI.edit.pz)) { var c = Math.round(parseFloat(String(v).replace(/\./g, '').replace(',', '.')) * 100) || 0; UI.edit.pz[+m[1]] = c; var pos = UI.edit.pz.filter(function (x) { return x > 0; }); UI.edit.preco = pos.length ? Math.min.apply(null, pos) : 0; return; }
    return _si(k, v, ch);
  };
  var _sp = ACT.saveprod;
  ACT.saveprod = function (d) { var p = UI.edit; if (p && Array.isArray(p.pz)) { var pos = p.pz.filter(function (x) { return x > 0; }); if (!pos.length) { toast('Coloque o preço de pelo menos um tamanho'); return; } p.preco = Math.min.apply(null, pos); p.promo = 0; } return _sp(d); };
})();

/* ---------- montador de pizza: configuração (Recursos) ---------- */
function pzDef() { return { on: true, max: 2, cobra: 'maior', tams: [{ n: 'Broto', f: 4 }, { n: 'Média', f: 6 }, { n: 'Grande', f: 8 }, { n: 'Família', f: 12 }], bordas: [{ n: 'Catupiry', p: 800 }, { n: 'Cheddar', p: 800 }, { n: 'Chocolate', p: 1000 }] }; }
(function () {
  if (window.MV_MODE !== 'painel' && !window.MV_DEMO) return;
  function card(s) {
    var Z = s.pz || { on: false }, n = s.prods.filter(function (p) { return Array.isArray(p.pz); }).length;
    return '<section class="card" id="pzcard"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px"><div><h3>🍕 Montador de pizza</h3><div class="mut" style="font-size:14px">Tamanho, meio a meio (ou mais sabores) e borda recheada. Cobra o sabor mais caro.</div></div><button class="sw' + (Z.on ? ' on' : '') + '" data-act="pzon" aria-label="Montador de pizza"></button></div>' +
      (Z.on ? '<div class="pzcfg"><h4>Tamanhos</h4>' + Z.tams.map(function (t, i) { return '<div class="row" style="flex-wrap:nowrap;gap:8px"><input class="inp" data-in="pzt.' + i + '.n" value="' + esc(t.n) + '" aria-label="Tamanho"><input class="inp" style="width:96px" data-in="pzt.' + i + '.f" value="' + (t.f || '') + '" placeholder="fatias" inputmode="numeric" aria-label="Fatias"><button class="btn sm" data-act="pztdel" data-v="' + i + '" aria-label="Remover tamanho">×</button></div>'; }).join('') + '<button class="btn sm" data-act="pztadd" style="align-self:flex-start">+ Tamanho</button>' +
        '<h4>Quantos sabores numa pizza</h4><div class="xseg">' + [1, 2, 3, 4].map(function (k) { return '<button class="' + (+Z.max === k ? 'on' : '') + '" data-act="pzmax" data-v="' + k + '">' + (k === 1 ? 'Só 1' : k === 2 ? 'Meio a meio' : k + ' sabores') + '</button>'; }).join('') + '</div>' +
        '<h4>Com mais de um sabor, cobrar</h4><div class="xseg"><button class="' + (Z.cobra !== 'media' ? 'on' : '') + '" data-act="pzcobra" data-v="maior">O mais caro</button><button class="' + (Z.cobra === 'media' ? 'on' : '') + '" data-act="pzcobra" data-v="media">A média</button></div>' +
        '<h4>Bordas recheadas</h4>' + Z.bordas.map(function (b, i) { return '<div class="row" style="flex-wrap:nowrap;gap:8px"><input class="inp" data-in="pzb.' + i + '.n" value="' + esc(b.n) + '" aria-label="Borda"><input class="inp" style="width:110px" data-in="pzb.' + i + '.p" value="' + money(b.p || 0) + '" inputmode="decimal" aria-label="Preço da borda"><button class="btn sm" data-act="pzbdel" data-v="' + i + '" aria-label="Remover borda">×</button></div>'; }).join('') + '<button class="btn sm" data-act="pzbadd" style="align-self:flex-start">+ Borda</button>' +
        '<div class="pzhint">' + (n ? '✅ ' + n + ' sabor' + (n > 1 ? 'es' : '') + ' com preço por tamanho.' : 'Agora abra cada pizza em Catálogo e ligue “Este item é uma pizza” para colocar o preço de cada tamanho.') + '</div></div>' : '') + '</section>';
  }
  var _pr = pRecursos;
  pRecursos = function (s) { var h = _pr(s); if (s.tipo !== 'comida') return h; var i = h.indexOf('</div></div>', h.indexOf('Recursos da loja')); return i > 0 ? h.slice(0, i + 12) + card(s) + h.slice(i + 12) : card(s) + h; };
  Object.assign(ACT, {
    pzon: function () { var s = store(); if (!s.pz) s.pz = pzDef(); else s.pz.on = !s.pz.on; save(); },
    pzmax: function (d) { store().pz.max = +d.v; save(); },
    pzcobra: function (d) { store().pz.cobra = d.v; save(); },
    pztadd: function () { var Z = store().pz; Z.tams.push({ n: 'Novo tamanho', f: 0 }); store().prods.forEach(function (p) { if (Array.isArray(p.pz)) p.pz.push(0); }); save(); },
    pztdel: function (d) { var s = store(), i = +d.v; if (s.pz.tams.length < 2) { toast('Deixe pelo menos um tamanho'); return; } if (!confirm('Remover o tamanho ' + s.pz.tams[i].n + '?')) return; s.pz.tams.splice(i, 1); s.prods.forEach(function (p) { if (Array.isArray(p.pz)) p.pz.splice(i, 1); }); save(); },
    pzbadd: function () { store().pz.bordas.push({ n: 'Nova borda', p: 800 }); save(); },
    pzbdel: function (d) { store().pz.bordas.splice(+d.v, 1); save(); }
  });
  var _si = setIn;
  setIn = function (k, v, ch) {
    var m = /^pz([tb])\.(\d+)\.(\w+)$/.exec(k);
    if (m) { var Z = store().pz, L = m[1] === 't' ? Z.tams : Z.bordas, it = L[+m[2]]; if (!it) return; if (m[3] === 'n') it.n = String(v).slice(0, 40); else if (m[3] === 'f') it.f = parseInt(v, 10) || 0; else it.p = Math.round(parseFloat(String(v).replace(/\./g, '').replace(',', '.')) * 100) || 0; save(); return; }
    return _si(k, v, ch);
  };
})();

/* ---------- montador de pizza: na loja ---------- */
function pzOn(s, p) { return !!(s && s.pz && s.pz.on && p && Array.isArray(p.pz) && p.pz.some(function (x) { return x > 0; })); }
function pzCalc(s, p, Z) {
  var t = Z.t, sabs = [p].concat((Z.s || []).map(function (id) { return s.prods.find(function (x) { return x.id === id; }); }).filter(Boolean));
  var pr = t == null ? [] : sabs.map(function (x) { return x.pz[t] || 0; }), base = !pr.length ? 0 : s.pz.cobra === 'media' ? Math.round(pr.reduce(function (a, v) { return a + v; }, 0) / pr.length) : Math.max.apply(null, pr);
  var b = Z.b != null ? s.pz.bordas[Z.b] : null;
  return { sabs: sabs, base: base, extra: b ? b.p || 0 : 0 };
}
(function () {
  var _sh = sheetHTML;
  sheetHTML = function () {
    var sh = UI.sheet; if (!sh || sh.kind) return _sh();
    var s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }); if (!pzOn(s, p)) return _sh();
    var Z = sh.pz || (sh.pz = { t: null, n: 1, s: [], b: null }), cfg = s.pz, maxS = Math.max(1, Math.min(4, +cfg.max || 2));
    if (Z.t == null) { var first = p.pz.findIndex(function (x) { return x > 0; }); if (cfg.tams.filter(function (t, i) { return p.pz[i] > 0; }).length === 1) Z.t = first; }
    var C = pzCalc(s, p, Z), outros = s.prods.filter(function (x) { return x.id !== p.id && x.ativo !== false && Array.isArray(x.pz) && (Z.t == null || x.pz[Z.t] > 0); });
    var falta = Z.t == null ? 'Escolha o tamanho' : Z.n > 1 && Z.s.length < Z.n - 1 ? 'Escolha o ' + (Z.s.length + 2) + 'º sabor' : null;
    var tams = '<div class="pzs"><div class="pzh"><b>Tamanho</b>' + (Z.t == null ? '<span class="apob">Obrigatório</span>' : '<span class="apok">' + ic('check', 14) + '</span>') + '</div>' + cfg.tams.map(function (t, i) { var v = p.pz[i]; if (!(v > 0)) return ''; var on = Z.t === i; return '<button class="pzo' + (on ? ' on' : '') + '" data-act="pzt" data-v="' + i + '"><span><b>' + esc(t.n) + '</b>' + (t.f ? '<small>' + t.f + ' fatias</small>' : '') + '</span><em>' + brl(v) + '</em></button>'; }).join('') + '</div>';
    var nsab = maxS > 1 ? '<div class="pzs"><div class="pzh"><b>Quantos sabores?</b></div><div class="pzn">' + Array.from({ length: maxS }, function (_, i) { var k = i + 1; return '<button class="' + (Z.n === k ? 'on' : '') + '" data-act="pzn" data-v="' + k + '">' + (k === 1 ? '1 sabor' : k === 2 ? '½ + ½' : k + ' sabores') + '</button>'; }).join('') + '</div>' +
      (Z.n > 1 ? '<div class="pzhalf">' + pzDisc(Z.n, C.sabs) + '<div class="pzsl"><small>Você escolheu</small>' + C.sabs.map(function (x, i) { return '<span><i style="background:' + PZC[i] + '"></i>' + esc(x.n) + (i ? ' <button class="lnk" data-act="pzsdel" data-v="' + esc(x.id) + '">trocar</button>' : '') + '</span>'; }).join('') + '</div></div>' +
        (Z.s.length < Z.n - 1 ? '<div class="pzh" style="margin-top:12px"><b>Escolha o ' + (Z.s.length + 2) + 'º sabor</b><span class="apob">Obrigatório</span></div>' + (outros.length ? outros.map(function (x) { var v = Z.t != null ? x.pz[Z.t] : Math.min.apply(null, x.pz.filter(function (y) { return y > 0; })); return '<button class="pzo pzf" data-act="pzsab" data-v="' + esc(x.id) + '"><span class="pzfi">' + prodImg(x.img, x.n) + '</span><span><b>' + esc(x.n) + '</b>' + (x.d ? '<small>' + esc(x.d) + '</small>' : '') + '</span><em>' + (Z.t != null ? brl(v) : 'a partir de ' + brl(v)) + '</em></button>'; }).join('') : '<p class="mut">Nenhum outro sabor nesse tamanho.</p>') : '') : '') + '</div>' : '';
    var bordas = (cfg.bordas || []).length ? '<div class="pzs"><div class="pzh"><b>Borda recheada</b><small class="mut">opcional</small></div><button class="pzo' + (Z.b == null ? ' on' : '') + '" data-act="pzb" data-v=""><span><b>Sem borda</b></span><em></em></button>' + cfg.bordas.map(function (b, i) { return '<button class="pzo' + (Z.b === i ? ' on' : '') + '" data-act="pzb" data-v="' + i + '"><span><b>' + esc(b.n) + '</b></span><em>' + (b.p ? '+ ' + brl(b.p) : 'grátis') + '</em></button>'; }).join('') + '</div>' : '';
    var tot = (C.base + C.extra) * sh.qtd, closed = s.tipo === 'comida' && !isOpen(s);
    var foot = '<div class="pzfoot">' + (closed ? '<div class="pzclosed">' + esc(openTxt(s)) + ' · você pode montar a sacola e agendar.</div>' : '') + '<div class="pzfr"><div class="stp pzq"><button data-act="qm" aria-label="Menos">−</button><b>' + sh.qtd + '</b><button data-act="qp" aria-label="Mais">+</button></div>' + (falta ? '<button class="go apmiss" data-act="pzfalta">' + esc(falta) + '</button>' : '<button class="go" data-act="pzadd">Adicionar <span>' + brl(tot) + '</span></button>') + '</div></div>';
    return '<div class="scrim" data-act="closesheet"><div class="sheet ps pzsheet ' + (typeof sfCls === 'function' ? sfCls(s) : 't-' + s.template) + '" style="' + vars(s) + '" data-stop="1" role="dialog" aria-label="Montar pizza ' + esc(p.n) + '"><button class="x" data-act="closesheet" aria-label="Fechar">×</button><div class="pzimg">' + prodImg(p.img, p.n) + '</div><div class="pzbody"><small class="pzk">MONTAR PIZZA</small><h2>' + esc(p.n) + '</h2>' + (p.d ? '<p class="mut">' + esc(p.d) + '</p>' : '') + tams + nsab + bordas +
      '<label class="lbl" style="margin-top:6px">Alguma observação?<textarea class="inp" data-in="obs" rows="2" placeholder="Ex.: sem cebola, bem assada">' + esc(sh.obs || '') + '</textarea></label></div>' + foot + '</div></div>';
  };
  var PZC = ['#E4572E', '#F2B705', '#16A34A', '#7C3AED'];
  function pzDisc(n, sabs) {
    var r = 46, c = 50, path = '';
    for (var i = 0; i < n; i++) { var a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0), x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1); path += '<path d="M' + c + ' ' + c + 'L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + (n === 1 ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Z" fill="' + (sabs[i] ? PZC[i] : '#E8E2D6') + '" stroke="#fff" stroke-width="2.5" opacity="' + (sabs[i] ? 1 : .8) + '"/>'; }
    return '<svg class="pzdisc" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#D9A55B"/>' + path + '</svg>';
  }
  Object.assign(ACT, {
    pzt: function (d) { var Z = UI.sheet.pz, s = store(UI.sheet.sid); Z.t = +d.v; Z.s = Z.s.filter(function (id) { var x = s.prods.find(function (y) { return y.id === id; }); return x && x.pz[Z.t] > 0; }); },
    pzn: function (d) { var Z = UI.sheet.pz; Z.n = +d.v; Z.s = Z.s.slice(0, Z.n - 1); },
    pzsab: function (d) { var Z = UI.sheet.pz; if (Z.s.indexOf(d.v) < 0 && Z.s.length < Z.n - 1) Z.s.push(d.v); },
    pzsdel: function (d) { var Z = UI.sheet.pz; Z.s = Z.s.filter(function (x) { return x !== d.v; }); },
    pzb: function (d) { UI.sheet.pz.b = d.v === '' ? null : +d.v; },
    pzfalta: function () { toast(UI.sheet.pz.t == null ? 'Escolha o tamanho da pizza' : 'Escolha o outro sabor'); var el = document.querySelector('.pzsheet .apob'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    pzadd: function () {
      var sh = UI.sheet, s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }), Z = sh.pz, C = pzCalc(s, p, Z), t = s.pz.tams[Z.t];
      var ops = ['Tamanho ' + t.n + (t.f ? ' (' + t.f + ' fatias)' : '')];
      if (C.sabs.length > 1) ops.push(C.sabs.map(function (x) { return (C.sabs.length === 2 ? '½ ' : '1/' + C.sabs.length + ' ') + x.n; }).join(' + '));
      if (Z.b != null) { var b = s.pz.bordas[Z.b]; ops.push('Borda ' + b.n + (b.p ? ' (+' + brl(b.p) + ')' : '')); }
      UI.cart.push({ key: uid(), sid: s.id, pid: p.id, n: C.sabs.length > 1 ? 'Pizza ' + t.n + ' · ' + C.sabs.length + ' sabores' : p.n, img: p.img, qtd: sh.qtd, preco: C.base, extra: C.extra, ops: ops, obs: sh.obs || '', sel: { pz: { t: Z.t, s: Z.s.slice(), b: Z.b } } });
      UI.sheet = null; toast('Pizza na sacola 🍕');
    }
  });
  /* preço "a partir de" nos cartões */
  if (typeof apFrom === 'function') { var _af = apFrom; apFrom = function (p) { if (Array.isArray(p.pz) && p.pz.filter(function (x) { return x > 0; }).length > 1) return true; return _af(p); }; }
})();

/* ---------- desconto no Pix (aparece no resumo e o servidor confere) ---------- */
(function () {
  if (typeof ckTotals !== 'function') return;
  var _ct = ckTotals;
  ckTotals = function (s) {
    var T = _ct(s), off = Math.max(0, Math.min(30, +(s.lp && s.lp.pixOff) || 0)), pg = (UI.ck || {}).pag;
    T.pix = off && (pg === 'pix' || pg === 'pixmanual' || pg === 'pixzap') ? Math.round((T.sub - (T.desc || 0)) * off / 100) : 0; T.pixOff = off; T.tot -= T.pix; return T;
  };
  var _rc = renderCheckout;
  renderCheckout = function (s) {
    var h = _rc(s), T = ckTotals(s);
    if (T.pix) h = h.replace('<div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800"><span>Total</span>', '<div style="display:flex;justify-content:space-between;color:#0F7B4D;font-weight:700"><span>Desconto no Pix (' + T.pixOff + '%)</span><span>− ' + brl(T.pix) + '</span></div><div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800"><span>Total</span>');
    else if (T.pixOff && !/pix/.test((UI.ck || {}).pag || '')) h = h.replace('<div class="bx"><h3>Pagamento</h3>', '<div class="bx"><h3>Pagamento</h3><div class="pixoffb">💠 Pagando no Pix você ganha ' + T.pixOff + '% de desconto</div>');
    return h;
  };
})();

/* ---------- cadastro: no passo do visual só aparecem modelos do tipo escolhido ---------- */
(function () {
  if (typeof renderCadastro !== 'function') return;
  var _rc = renderCadastro;
  renderCadastro = function () {
    var w = UI.wiz; if (!w || !w.ramo) return _rc();
    var st = wizSteps(w), k = st[Math.min(w.i || 0, st.length - 1)]; if (k !== 'visual') return _rc();
    var T0 = TPL, out = {}, sg = SEGS.find(function (s) { return s.id === w.seg; });
    Object.keys(T0).forEach(function (t) { if (T0[t].base === 'limpo' && nchTplOk(w, t)) out[t] = T0[t]; });
    Object.keys(T0).forEach(function (t) { if (!out[t] && nchTplOk(w, t)) out[t] = T0[t]; });
    if (w.tpl && !out[w.tpl]) w.tpl = Object.keys(out)[0];
    TPL = out; try { return _rc(); } finally { TPL = T0; }
  };
})();
