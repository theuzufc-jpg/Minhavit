/* MINHAVIT v2 — 45 modelos de loja, 60 nichos, galeria de fotos, cidades do Brasil,
   pedidos em cartões, catálogo e entregas reorganizados, app do entregador completo */

/* ---------- ícones novos ---------- */
IC.chat = 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2zM14 2a9 9 0 0 1 8 8M14 6a5 5 0 0 1 4 4';
IC.nav = 'M3 11l18-8-8 18-2-8z';
IC.phone = 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z';
IC.list = 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01';
IC.wallet = 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14h.01';
IC.power = 'M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0';
IC.route = 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h2M18 9v6a4 4 0 0 1-4 4h-2';
IC.x = 'M18 6L6 18M6 6l12 12';
IC.img = 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01';
IC.grid = 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z';
function waIcon(sz) { sz = sz || 22; return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="7" fill="#25D366"/><g transform="translate(5.2 5.2) scale(.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + IC.chat + '"/></g></svg>'; }

Object.assign(ART, {
  bolo: '<path d="M18 52h64v30H18z"/><path d="M12 84h76" stroke-width="5"/><path d="M50 28v18" stroke-width="5"/><path d="M50 10c5 6 5 10 0 14-5-4-5-8 0-14z"/>',
  tigela: '<path d="M8 46h84a42 32 0 0 1-84 0z"/><path d="M60 8L46 42M80 12L54 42" fill="none" stroke-width="5"/>',
  estrela: '<path d="M50 6l13 27 29 3-22 20 6 29-26-15-26 15 6-29L8 36l29-3z"/>',
  casquinha: '<circle cx="50" cy="32" r="22"/><path d="M29 46h42L50 94z"/>',
  flor: '<circle cx="50" cy="28" r="16"/><circle cx="28" cy="46" r="16"/><circle cx="72" cy="46" r="16"/><circle cx="37" cy="70" r="16"/><circle cx="63" cy="70" r="16"/>',
  pata: '<ellipse cx="50" cy="68" rx="21" ry="17"/><circle cx="23" cy="44" r="9"/><circle cx="40" cy="27" r="9"/><circle cx="60" cy="27" r="9"/><circle cx="77" cy="44" r="9"/>',
  coracao: '<path d="M50 88C20 66 8 50 8 33a20 20 0 0 1 42-9 20 20 0 0 1 42 9c0 17-12 33-42 55z"/>',
  folha: '<path d="M86 12C40 12 12 38 12 70c0 7 2 12 4 17 4-23 18-39 40-49-18 14-28 31-32 51 52 4 62-42 62-77z"/>',
  xicara: '<path d="M12 40h58v18a29 29 0 0 1-58 0z"/><path d="M70 46h6a10 10 0 0 1 0 20h-8" fill="none" stroke-width="6"/><path d="M8 90h70" stroke-width="5"/>',
  cruz: '<path d="M42 6h16v26h22v16H58v46H42V48H20V32h22z"/>',
  raio: '<path d="M60 4L16 56h28l-8 40 46-56H54z"/>',
  livro: '<path d="M8 20c15-4 30-2 42 8v62c-12-10-27-12-42-8z"/><path d="M92 20c-15-4-30-2-42 8v62c12-10 27-12 42-8z"/>',
  presente: '<path d="M12 38h76v18H12zM18 56h64v34H18z"/><path d="M50 38c-6-18-28-22-28-8 0 8 28 8 28 8zM50 38c6-18 28-22 28-8 0 8-28 8-28 8z"/>',
  camisa: '<path d="M34 10l16 9 16-9 28 15-11 21-13-6v52H30V40l-13 6L6 25z"/>',
  tenis: '<path d="M6 60l8-28 20 7c6 2 12 10 20 12l30 6c6 1 10 7 10 14v7H6z"/>',
  celular: '<rect x="27" y="4" width="46" height="92" rx="11"/>',
  casa: '<path d="M50 8l42 36v48H62V64H38v28H8V44z"/>',
  haltere: '<path d="M6 38h10v24H6zM18 28h13v44H18zM69 28h13v44H69zM84 38h10v24H84zM31 45h38v10H31z"/>',
  taca: '<path d="M24 8h52c0 28-10 40-26 42-16-2-26-14-26-42z"/><path d="M50 50v32M30 92h40" fill="none" stroke-width="7"/>',
  batom: '<rect x="32" y="50" width="36" height="44" rx="5"/><path d="M37 50V24l26-16v42z"/>',
  oculos: '<circle cx="27" cy="56" r="18"/><circle cx="73" cy="56" r="18"/><path d="M45 50h10" fill="none" stroke-width="7"/>',
  relogio: '<rect x="35" y="2" width="30" height="24" rx="4"/><rect x="35" y="74" width="30" height="24" rx="4"/><circle cx="50" cy="50" r="29"/>',
  pao: '<path d="M10 62c0-24 18-38 40-38s40 14 40 38v14H10z"/>',
  cacho: '<circle cx="40" cy="34" r="14"/><circle cx="62" cy="34" r="14"/><circle cx="30" cy="58" r="14"/><circle cx="52" cy="58" r="14"/><circle cx="72" cy="58" r="12"/><circle cx="42" cy="80" r="13"/><circle cx="62" cy="80" r="12"/>',
  agulha: '<circle cx="50" cy="44" r="34"/><path d="M14 92L86 14" stroke-width="7" fill="none"/>',
  vela: '<rect x="34" y="40" width="32" height="54" rx="6"/><path d="M50 8c8 10 8 18 0 24-8-6-8-14 0-24z"/>'
});

/* ---------- fontes e paletas ---------- */
var FF = { jak: "'Plus Jakarta Sans',sans-serif", fra: "'Fraunces',serif", cor: "'Cormorant Garamond',serif", man: "'Manrope',sans-serif", arc: "'Archivo',sans-serif", pf: "'Playfair Display',serif", sg: "'Space Grotesk',sans-serif", bl: "'Baloo 2',sans-serif", bb: "'Bebas Neue',sans-serif", dm: "'DM Serif Display',serif", pc: "'Pacifico',cursive", ou: "'Outfit',sans-serif" };
(function () {
  var css = '';
  Object.keys(FF).forEach(function (k) {
    var big = '.sf.fh-' + k + ' h1,.sf.fh-' + k + ' .sec,.sf.fh-' + k + ' .ttl';
    css += big + '{font-family:' + FF[k] + ';' + (k === 'bb' ? 'letter-spacing:.02em;font-weight:400;' : k === 'pc' ? 'font-weight:400;' : '') + '}';
    if (k !== 'pc' && k !== 'bb') css += '.sf.fh-' + k + ' .nm,.sf.fh-' + k + ' h2,.sf.fh-' + k + ' .lname{font-family:' + FF[k] + '}';
    css += '.sf.fb-' + k + '{font-family:' + FF[k] + '}';
  });
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
PALS.push(
  { n: 'Doce', p: '#D45D79', a: '#5B2C1E', bg: '#FFF6F4', tx: '#3A1F1A' }, { n: 'Nonna', p: '#8E1F1A', a: '#2F5233', bg: '#FAF3E6', tx: '#2B1B14' },
  { n: 'Zen', p: '#C8102E', a: '#F2C14E', bg: '#111111', tx: '#F5F1EA' }, { n: 'Salgado', p: '#F2A007', a: '#B3261E', bg: '#FFFBF2', tx: '#2A1B0C' },
  { n: 'Menta', p: '#2EC4B6', a: '#FF6B9A', bg: '#F4FFFD', tx: '#0F2E2B' }, { n: 'Neon', p: '#39FF88', a: '#FF2E93', bg: '#0A0A0F', tx: '#F2F2F7' },
  { n: 'Café', p: '#6F4E37', a: '#D9A066', bg: '#F6EFE6', tx: '#2B1D14' }, { n: 'Trigo', p: '#C98A2B', a: '#6B3E1F', bg: '#FFF8EC', tx: '#3A2612' },
  { n: 'Horta', p: '#2E9E44', a: '#FFC93C', bg: '#F3FBEF', tx: '#123218' }, { n: 'Oceano', p: '#1F6FB2', a: '#F4C27A', bg: '#F2F8FC', tx: '#0E2A40' },
  { n: 'Kids', p: '#FF8A00', a: '#2D7FF9', bg: '#FFFBEA', tx: '#1B2440' }, { n: 'Nude', p: '#C9897A', a: '#3B2A2A', bg: '#FBF4F0', tx: '#3B2A2A' },
  { n: 'Sálvia', p: '#6E9475', a: '#E3B98F', bg: '#F5F7F2', tx: '#26332A' }, { n: 'Noite', p: '#D4AF37', a: '#8FA3D9', bg: '#0B0F1E', tx: '#EDE7D9' },
  { n: 'Lilás', p: '#8E6BF2', a: '#FFD166', bg: '#FAF7FF', tx: '#24163F' }, { n: 'Terracota', p: '#C0583A', a: '#2F4F4F', bg: '#FBF3EC', tx: '#2E1D16' },
  { n: 'Oliva', p: '#6B7F3A', a: '#C9A227', bg: '#F7F5EE', tx: '#22261A' }, { n: 'Pet', p: '#FF7A45', a: '#2B6CB0', bg: '#FFF8F2', tx: '#1E2A3A' },
  { n: 'Ciano', p: '#00B4D8', a: '#7CFFCB', bg: '#0B1221', tx: '#E6F1FF' }, { n: 'Festa', p: '#FF4FA3', a: '#3ABEFF', bg: '#FFF7FC', tx: '#2A1033' },
  { n: 'Marinho', p: '#1D3557', a: '#E9C46A', bg: '#F7F7F2', tx: '#1D2433' }, { n: 'Power', p: '#E11D2E', a: '#FFFFFF', bg: '#0E0E0E', tx: '#F3F3F3' },
  { n: 'Sebo', p: '#2F5D50', a: '#B5651D', bg: '#F6F1E7', tx: '#1F2A26' }, { n: 'Pop', p: '#FFE14D', a: '#111111', bg: '#FFFDF0', tx: '#111111' },
  { n: 'Aurora', p: '#7B2FF7', a: '#00D4FF', bg: '#F6F3FF', tx: '#1A0B3B' }, { n: 'Areia', p: '#E07A5F', a: '#3D405B', bg: '#F4F1DE', tx: '#2B2D42' },
  { n: 'Chiclete', p: '#FF5DA2', a: '#5B2A86', bg: '#FFF0F7', tx: '#2E1430' }, { n: 'Floresta', p: '#1F4D3A', a: '#E8B04B', bg: '#F3F1EA', tx: '#15271F' }
);
function palIdx(n) { var i = PALS.findIndex(function (p) { return p.n === n; }); return i < 0 ? 0 : i; }

/* ---------- 45 modelos: base de layout + fonte + cantos + estilo dos cartões + paleta ---------- */
var T = function (nome, base, cat, desc, fh, fb, r, cs, pal, img) { return { nome: nome, base: base, cat: cat, tipo: cat === 'comida' ? 'comida' : 'produtos', desc: desc, fh: fh, fb: fb, r: r, cs: cs, pal: pal, img: img }; };
var TPL2 = {
  cardapio: T('Cardápio', 'cardapio', 'comida', 'Banner, cartão da loja e destaques. O clássico do delivery.', '', '', '', '', 'Mostarda', 'img/vo-frango1.jpg'),
  noturno: T('Noturno', 'noturno', 'comida', 'Escuro, foto grande e lista rápida. Hamburgueria, bar.', '', '', '', '', 'Brasa', 'img/bb-banner.jpg'),
  bistro: T('Bistrô', 'bistro', 'comida', 'Cardápio impresso, serifado, fotos redondas.', '', '', '', '', 'Cantina', 'img/fp-banner.jpg'),
  doceria: T('Doceria', 'cardapio', 'comida', 'Fofo, rosado, cantos bem redondos. Bolos e doces.', 'pc', 'ou', 'p', 'sombra', 'Doce', 'img/de-charlotte.jpg'),
  trattoria: T('Trattoria', 'bistro', 'comida', 'Cantina italiana com serifa clássica e moldura.', 'dm', 'jak', '', 'borda', 'Nonna', 'img/na-carbonara.jpg'),
  zen: T('Zen', 'revista', 'comida', 'Preto, vermelho e foto em tela cheia. Japonês, chinês, poke.', 'sg', 'sg', 'q', 'plano', 'Zen', 'img/wo-sushi.jpg'),
  salgaderia: T('Salgaderia', 'cardapio', 'comida', 'Amarelo de padaria, alegre e direto. Salgados e festas.', 'bl', 'ou', 'r', 'sombra', 'Salgado', 'img/li-cento.jpg'),
  gelato: T('Gelato', 'stories', 'comida', 'Estilo perfil do Instagram com destaques. Sorvete, açaí.', 'bl', 'ou', 'p', 'cor', 'Menta', 'img/ge-sundae.jpg'),
  marmitaria: T('Marmitaria', 'lista', 'comida', 'Lista rápida com foto, preço e botão. Almoço do dia.', 'bl', 'jak', 'r', 'sombra', 'Mostarda', 'img/vo-colorido.jpg'),
  acaiteria: T('Açaiteria', 'noturno', 'comida', 'Roxo, títulos grandes, clima de praia à noite.', 'bb', 'ou', 'r', '', 'Açaí', 'img/ge-iogurte.jpg'),
  pizzaria: T('Forno a lenha', 'bistro', 'comida', 'Rústico e quente, papel kraft. Pizzaria, esfirraria.', 'fra', 'jak', '', 'plano', 'Terracota', 'img/fp-marguerita.jpg'),
  cafeteria: T('Cafeteria', 'revista', 'comida', 'Editorial em tons de café. Cafés, brunch, padaria artesanal.', 'fra', 'man', 'r', 'plano', 'Café', 'img/de-panqueca.jpg'),
  padaria: T('Padaria', 'lista', 'comida', 'Trigo e marrom, serifa amiga. Pães, bolos, café da manhã.', 'dm', 'jak', 'r', 'borda', 'Trigo', 'img/de-sonho.jpg'),
  espetinho: T('Brasa', 'noturno', 'comida', 'Fogo e carvão, fonte pesada. Churrasco, espetinho.', 'arc', 'arc', 'q', '', 'Brasa', 'img/bb-duplo.jpg'),
  adega: T('Adega neon', 'lista', 'comida', 'Escuro com neon. Adega, conveniência, drinks.', 'bb', 'sg', 'r', 'borda', 'Neon', 'img/bb-fritas.jpg'),
  feira: T('Feira', 'mercado', 'comida', 'Verde, círculos de categoria, ofertas. Hortifruti e mercadinho.', 'bl', 'ou', 'r', 'sombra', 'Horta', 'img/wo-legumes.jpg'),
  street: T('Food truck', 'noturno', 'comida', 'Amarelo e preto, cara de rua. Lanches e dogões.', 'bb', 'sg', 'q', 'borda', 'Pop', 'img/bb-classico.jpg'),
  fit: T('Leve', 'revista', 'comida', 'Claro, verde-sálvia, muito respiro. Fit, saladas, marmita fit.', 'ou', 'ou', 'r', 'plano', 'Sálvia', 'img/wo-legumes.jpg'),
  festa: T('Festa', 'stories', 'comida', 'Colorido, letreiro de festa. Bolos personalizados, kits.', 'pc', 'bl', 'p', 'cor', 'Festa', 'img/de-macarons.jpg'),
  vitrine: T('Vitrine', 'vitrine', 'moda', 'Limpo, grade de produtos e banner. Serve para tudo.', '', '', '', '', 'Maré', 'img/am-henley.jpg'),
  boutique: T('Boutique', 'boutique', 'moda', 'Editorial, fotos altas, mosaico. Moda e acessórios.', '', '', '', '', 'Maré', 'img/am-trench.jpg'),
  luxo: T('Luxo', 'luxo', 'acess', 'Preto e dourado, muito respiro. Semijoias, perfumes.', '', '', '', '', 'Ouro', 'img/lu-solitario.jpg'),
  mercado: T('Mercado', 'mercado', 'casa', 'Denso, ofertas e categorias em círculo. Variedades.', '', '', '', '', 'Elétrico', 'img/am-dry.jpg'),
  insta: T('Perfil Insta', 'stories', 'moda', 'Igual a um perfil: destaques em bolinha e grade de fotos.', 'ou', 'ou', 'r', 'plano', 'Grafite', 'img/am-ombro.jpg'),
  streetwear: T('Streetwear', 'revista', 'moda', 'Fonte de cartaz, preto e amarelo. Moda masculina, urbana.', 'bb', 'sg', 'q', 'plano', 'Pop', 'img/am-cortavento.jpg'),
  praia: T('Praia', 'stories', 'moda', 'Azul de mar e areia. Moda praia, saídas, chinelos.', 'pf', 'ou', 'r', 'cor', 'Oceano', 'img/am-mangalonga.jpg'),
  fitness: T('Fitness', 'vitrine', 'moda', 'Preto com verde neon, cantos retos. Moda fitness, suplementos.', 'sg', 'sg', 'q', 'borda', 'Neon', 'img/am-dry.jpg'),
  kids: T('Kids', 'vitrine', 'moda', 'Colorido, letras redondas. Moda infantil, brinquedos.', 'bl', 'bl', 'p', 'cor', 'Kids', 'img/am-bekind.jpg'),
  curvas: T('Curvas', 'boutique', 'moda', 'Vinho e rosa, títulos elegantes. Plus size, moda feminina.', 'pf', 'ou', 'r', '', 'Rosé', 'img/am-ombro.jpg'),
  sneaker: T('Sneaker', 'mercado', 'moda', 'Branco e laranja, cara de app. Calçados, bonés.', 'sg', 'sg', 'r', 'sombra', 'Pet', 'img/am-couro.jpg'),
  lingerie: T('Íntima', 'boutique', 'moda', 'Nude e preto, delicado. Lingerie, pijamas.', 'cor', 'man', '', 'plano', 'Nude', 'img/am-ombro.jpg'),
  glow: T('Glow', 'stories', 'beleza', 'Nude e rosé, perfil de Instagram. Maquiagem e beleza.', 'dm', 'ou', 'p', 'plano', 'Nude', 'img/lu-argola.jpg'),
  clean: T('Clean', 'vitrine', 'beleza', 'Sálvia e branco, minimalista. Skincare, naturais.', 'man', 'man', 'r', 'plano', 'Sálvia', 'img/lu-pulseira.jpg'),
  essencia: T('Essência', 'luxo', 'beleza', 'Azul-noite e dourado. Perfumaria, importados.', '', '', '', '', 'Noite', 'img/lu-alianca.jpg'),
  salao: T('Salão', 'lista', 'beleza', 'Lista de serviços e produtos com preço. Cabelo, unhas.', 'pf', 'ou', 'p', 'sombra', 'Chiclete', 'img/lu-argola.jpg'),
  papelaria: T('Papel & Cor', 'vitrine', 'casa', 'Lilás e amarelo, bordas desenhadas. Papelaria, personalizados.', 'bl', 'ou', 'p', 'borda', 'Lilás', 'img/am-bekind.jpg'),
  artesanal: T('Feito à mão', 'boutique', 'casa', 'Terracota e serifa. Crochê, velas, artesanato.', 'fra', 'jak', 'r', 'cor', 'Terracota', 'img/am-couro.jpg'),
  casa: T('Casa', 'revista', 'casa', 'Off-white e oliva. Decoração, cama, mesa e banho.', 'fra', 'man', '', 'plano', 'Oliva', 'img/am-trench.jpg'),
  pet: T('Pet', 'vitrine', 'casa', 'Laranja e azul, alegre. Pet shop, rações, acessórios.', 'bl', 'ou', 'p', 'cor', 'Pet', 'img/am-bekind.jpg'),
  tech: T('Tech', 'mercado', 'casa', 'Escuro com ciano. Celulares, capinhas, eletrônicos.', 'sg', 'sg', 'r', 'borda', 'Ciano', 'img/am-dry.jpg'),
  jardim: T('Jardim', 'boutique', 'casa', 'Verde-floresta e dourado. Floricultura, plantas, cestas.', 'pf', 'man', 'r', '', 'Floresta', 'img/am-sarja.jpg'),
  fe: T('Fé', 'vitrine', 'casa', 'Azul-marinho e dourado, sereno. Artigos religiosos, livros.', 'cor', 'man', '', 'plano', 'Marinho', 'img/lu-alianca.jpg'),
  power: T('Power', 'mercado', 'moda', 'Preto e vermelho, fonte de impacto. Suplementos, academia.', 'bb', 'arc', 'q', 'borda', 'Power', 'img/am-dry.jpg'),
  sebo: T('Sebo', 'lista', 'casa', 'Verde-escuro e creme, lista de livraria. Livros, discos.', 'dm', 'jak', '', 'borda', 'Sebo', 'img/am-sarja.jpg'),
  minimal: T('Minimal', 'vitrine', 'moda', 'Branco, preto e só. Qualquer marca que quer o produto em primeiro.', 'man', 'man', 'q', 'plano', 'Grafite', 'img/am-henley.jpg'),
  catalogo: T('Catálogo', 'lista', 'casa', 'Lista compacta para muitos itens. Atacado, variedades.', 'jak', 'jak', 'r', '', 'Elétrico', 'img/am-cortavento.jpg'),
  bold: T('Bold', 'revista', 'moda', 'Brutalista: borda grossa, amarelo e preto.', 'arc', 'arc', 'q', 'borda', 'Pop', 'img/am-couro.jpg'),
  aurora: T('Aurora', 'vitrine', 'beleza', 'Degradê roxo e ciano, cartões de vidro. Marcas jovens.', 'sg', 'ou', 'p', 'vidro', 'Aurora', 'img/lu-argola.jpg')
};
TPL = TPL2;
var TCAT = [['todos', 'Todos'], ['comida', 'Comida'], ['doces', 'Doces e bolos'], ['bebidas', 'Bebidas e adega'], ['saudavel', 'Fit e natural'], ['moda', 'Moda'], ['beleza', 'Beleza'], ['acess', 'Acessórios'], ['infantil', 'Infantil e bebê'], ['fitness', 'Fitness e esporte'], ['pet', 'Pet'], ['tech', 'Tech e celular'], ['festa', 'Festas e presentes'], ['artesanato', 'Artesanato'], ['casa', 'Casa e decoração'], ['fe', 'Fé e livros']];
var TFOOD = { comida: 1, doces: 1, bebidas: 1, saudavel: 1 };
/* 30 modelos por categoria: os desenhados à mão + variações geradas (layout × paleta × fonte × cantos × cartões) */
(function () {
  var re = { doceria: 'doces', festa: 'doces', adega: 'bebidas', fit: 'saudavel', feira: 'saudavel', kids: 'infantil', fitness: 'fitness', power: 'fitness', pet: 'pet', tech: 'tech', papelaria: 'festa', artesanal: 'artesanato', fe: 'fe', sebo: 'fe' };
  Object.keys(re).forEach(function (k) { TPL[k].cat = re[k]; });
  Object.keys(TPL).forEach(function (k) { TPL[k].tipo = TFOOD[TPL[k].cat] ? 'comida' : 'produtos'; });
  function hx(h, s, l) { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l), f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); }; return '#' + [f(0), f(8), f(4)].map(function (x) { return Math.round(x * 255).toString(16).padStart(2, '0'); }).join('').toUpperCase(); }
  var MODES = {
    claro: function (h) { return { p: hx(h, 72, 42), a: hx(h + 150, 75, 48), bg: hx(h, 45, 97), tx: hx(h, 35, 12) }; },
    escuro: function (h) { return { p: hx(h, 85, 58), a: hx(h + 60, 90, 62), bg: hx(h, 25, 7), tx: hx(h, 20, 94) }; },
    creme: function (h) { return { p: hx(h, 62, 36), a: hx(h + 40, 75, 50), bg: hx(40, 50, 94), tx: hx(28, 30, 14) }; },
    pastel: function (h) { return { p: hx(h, 58, 60), a: hx(h + 180, 50, 40), bg: hx(h, 85, 96), tx: hx(h, 30, 20) }; },
    vivo: function (h) { return { p: hx(h, 90, 48), a: hx(h + 35, 95, 55), bg: '#FFFFFF', tx: hx(h, 40, 10) }; },
    mono: function (h) { return { p: '#141414', a: hx(h, 85, 50), bg: hx(h, 10, 98), tx: '#141414' }; }
  };
  var MK = Object.keys(MODES), MD = { claro: 'claro', escuro: 'escuro', creme: 'em tons creme', pastel: 'em tons pastel', vivo: 'bem colorido', mono: 'preto e branco com uma cor de destaque' };
  var BD = { cardapio: 'Banner e cartão da loja', lista: 'Lista rápida com foto e botão', stories: 'Perfil estilo Instagram com destaques', revista: 'Foto em tela cheia, estilo revista', noturno: 'Foto grande e lista de itens', bistro: 'Cardápio impresso com fotos redondas', mercado: 'Ofertas e categorias em círculo', vitrine: 'Grade limpa com banner', boutique: 'Editorial com mosaico de fotos', luxo: 'Coleção com muito respiro' };
  var RD = { '': '', r: ', cantos redondos', p: ', bem arredondado', q: ', cantos retos' };
  var FOODB = ['cardapio', 'lista', 'stories', 'revista', 'noturno', 'bistro', 'mercado'], PRODB = ['vitrine', 'stories', 'boutique', 'revista', 'lista', 'mercado', 'luxo'];
  var R = ['', 'r', 'p', 'q'], CS = ['sombra', 'plano', 'borda', 'cor', '', 'vidro'], BODYF = ['jak', 'man', 'ou', 'sg', 'arc'];
  var I = function (s) { return s.split(' ').map(function (x) { return 'img/' + x + '.jpg'; }); };
  var CFG = {
    comida: { icn: 'panela', hues: [20, 35, 0, 45, 10, 150], fonts: ['bl', 'arc', 'fra', 'dm', 'ou', 'bb', 'sg'], img: I('vo-frango1 bb-duplo fp-marguerita na-carbonara wo-yakisoba li-cento vo-carreteiro bb-bacon fp-pepperoni wo-camarao'), names: 'Sertão|Quintal|Boteco|Tempero|Panelinha|Brasa Viva|Cantina Moderna|Feijoada|Nordeste|Ramen|Poke|Hot Dog|Prato Feito|Lanchonete|Tapiocaria|Delivery Pro|Churrasco Gaúcho|Combo|Fogão a Lenha|Self-service' },
    doces: { icn: 'bolo', hues: [340, 330, 20, 350, 290, 30], fonts: ['pc', 'fra', 'bl', 'pf', 'dm', 'ou'], img: I('de-charlotte de-chocolate de-macarons de-morango de-rocambole de-mousse de-sonho de-panqueca de-biscoito ge-sundae'), names: 'Confeitaria|Brigadeiro|Bolo Caseiro|Cupcake|Macaron|Chocolate|Trufa|Pudim|Torta|Brownie|Cookie|Bombom|Caramelo|Morango|Chantilly|Glacê|Algodão-doce|Paçoca|Cocada|Pão de Mel|Naked Cake|Bento Cake|Donuts|Churros|Merengue|Doce de Leite|Beijinho|Bolo de Pote' },
    bebidas: { icn: 'taca', hues: [270, 200, 0, 150, 30, 50], fonts: ['bb', 'sg', 'dm', 'fra', 'arc', 'ou'], img: I('ge-milkshake de-chocoquente ge-iogurte bb-fritas ge-trio'), names: 'Empório|Vinhoteca|Drinkeria|Conveniência 24h|Gelada|Chopp|Cachaçaria|Suco Natural|Detox|Smoothie|Café Especial|Torrefação|Casa de Chá|Kombucha|Água de Coco|Refri & Cia|Garrafeira|Happy Hour|Rooftop|Caipirinha|Sommelier|Barista|Cold Brew|Milk Tea|Energético|Gelo & Cia|Bar da Esquina|Licores|Rum & Cia' },
    saudavel: { icn: 'folha', hues: [100, 120, 80, 140, 45, 160], fonts: ['ou', 'man', 'fra', 'bl', 'sg'], img: I('wo-legumes ge-iogurte vo-colorido na-pesto wo-yakimeshi'), names: 'Natural|Orgânico|Verde|Granola|Integral|Vegano|Plant Based|Salada|Bowl|Low Carb|Sem Glúten|Proteico|Detox Verde|Horta|Sítio|Fazenda|Empório Natural|Grãos|Castanhas|Mel Puro|Frutaria|Raiz|Semente|Brotos|Cereal|Kefir|Folha Verde|Marmita Fit' },
    moda: { icn: 'camisa', hues: [210, 0, 330, 180, 30, 260], fonts: ['pf', 'ou', 'cor', 'bb', 'sg', 'man', 'dm'], img: I('am-trench am-henley am-sarja am-ombro am-mangalonga am-couro am-cortavento am-bekind'), names: 'Atelier|Closet|Provador|Look do Dia|Tendência|Passarela|Jeans|Algodão|Linho|Vintage|Brechó|Alfaiataria|Casual|Urbana|Romântica|Boho|Country|Gestante|Moda Modesta|Básicos' },
    beleza: { icn: 'batom', hues: [340, 15, 350, 280, 30, 160], fonts: ['dm', 'pf', 'cor', 'ou', 'man', 'pc'], img: I('lu-argola lu-pulseira lu-alianca lu-solitario'), names: 'Make|Batom|Blush|Skin|Sérum|Pele|Spa|Cachos|Barbearia|Nail|Esmalte|Cílios|Sobrancelha|Perfumaria|Cheirosa|Body Splash|Rosa Seca|Nude|Glam|Studio|Bem-estar|Aroma|Botica|Beauty Box|Cabelo de Rainha' },
    acess: { icn: 'diamante', hues: [45, 40, 210, 0, 280, 330], fonts: ['cor', 'pf', 'dm', 'man', 'sg'], img: I('lu-solitario lu-alianca lu-argola lu-pulseira am-couro'), names: 'Joia|Prata 925|Ouro 18k|Pérola|Brilho|Cristal|Bijoux|Argola|Pingente|Relicário|Relojoaria|Óculos|Bolsa|Carteira|Cinto|Chapéu|Boné|Lenço|Mochila|Mala|Pulseira|Colar|Tornozeleira|Anel|Aliança|Gargantilha|Broche|Tiara|Piercing' },
    infantil: { icn: 'estrela', hues: [45, 200, 330, 120, 280, 15], fonts: ['bl', 'ou', 'pc', 'sg'], img: I('am-bekind de-macarons ge-casquinha'), names: 'Baby|Bebê|Enxoval|Brinquedo|Kids Club|Arco-íris|Ursinho|Nuvem|Balão|Pirulito|Lápis de Cor|Escolinha|Princesa|Aventura|Dino|Foguete|Carrossel|Pipoca|Ninho|Pijaminha|Joaninha|Abelhinha|Gatinho|Patinho|Bolhas|Confete|Berço|Fraldinha|Pezinho' },
    fitness: { icn: 'haltere', hues: [140, 0, 20, 200, 90, 50], fonts: ['bb', 'sg', 'arc', 'ou'], img: I('am-dry am-cortavento am-mangalonga'), names: 'Academia|Treino|Crossfit|Corrida|Yoga|Pilates|Bike|Natação|Luta|Muay Thai|Jiu-Jitsu|Whey|Creatina|Shape|Força|Atleta|Endurance|Maratona|Funcional|Hipertrofia|Cardio|Esporte Clube|Futebol|Vôlei|Skate|Surf|Trilha|Box' },
    pet: { icn: 'pata', hues: [25, 200, 45, 330, 180, 120], fonts: ['bl', 'ou', 'sg', 'pc'], img: [], names: 'Pet Shop|Patinhas|Au Au|Miau|Focinho|Bigode|Petisco|Ração|Banho & Tosa|Vet|Coleira|Caminha|Brinquedo Pet|Aquário|Pássaros|Fazendinha|Pet Chic|Pet Fun|Cãozinho|Gatil|Canil|Osso|Bolinha|Lambeijo|Pet Care|Amigo Fiel|Rabinho|Peludo|Pet Delivery' },
    tech: { icn: 'celular', hues: [190, 260, 210, 160, 300, 0], fonts: ['sg', 'bb', 'arc', 'ou', 'man'], img: [], names: 'Celular|Capinha|Gamer|Pixel|Neon Tech|Digital|Fone|Carregador|Smart|Gadget|Console|Setup|RGB|Byte|Cyber|Circuito|Drone|Câmera|Áudio|Caixa de Som|Notebook|Assistência|Conserto|Película|Eletro|Watch|Wi-Fi|Plug|Chip' },
    festa: { icn: 'presente', hues: [320, 200, 50, 280, 10, 160], fonts: ['pc', 'bl', 'pf', 'ou', 'dm'], img: I('de-macarons de-charlotte ge-sundae'), names: 'Lembrancinha|Topo de Bolo|Convite|Balões|Kit Festa|Personalizado|Caneca|Sublimação|Papel & Arte|Cesta|Presente|Surpresa|Box Presente|Aniversário|Chá de Bebê|Casamento|Noivado|Formatura|Batizado|Natal|Páscoa|Dia das Mães|Namorados|Serpentina|Gift|Agenda|Adesivos|Etiquetas|Caixinha' },
    artesanato: { icn: 'agulha', hues: [20, 30, 140, 350, 40, 190], fonts: ['fra', 'pf', 'cor', 'bl', 'dm'], img: I('am-couro am-sarja'), names: 'Crochê|Tricô|Bordado|Macramê|Patchwork|Costura|Feltro|Biscuit|Cerâmica|Madeira Rústica|Velas|Sabonete Artesanal|Resina|Pintura|Tear|Tapeçaria|Ponto Cruz|Amigurumi|Couro|Palha|Cestaria|Vitral|Mosaico|Origami|Scrapbook|Terracota|Barro|Retalho|Bijuteria Artesanal' },
    casa: { icn: 'casa', hues: [80, 30, 200, 25, 160, 0], fonts: ['fra', 'man', 'pf', 'sg', 'dm'], img: I('am-trench am-sarja'), names: 'Lar|Decor|Cozinha|Utilidades|Organiza|Cama & Banho|Tapete|Cortina|Móveis|Madeira|Vaso|Iluminação|Quadros|Aroma da Casa|Limpeza|Ferramentas|Construção|Elétrica|Jardinagem|Varanda|Mesa Posta|Bazar|Variedades|Atacadão|Gás & Água|Autopeças' },
    fe: { icn: 'cruz', hues: [220, 45, 210, 30, 200, 260], fonts: ['cor', 'pf', 'dm', 'fra', 'man'], img: I('lu-alianca'), names: 'Graça|Luz|Esperança|Paz|Louvor|Bíblia|Terço|Capela|Altar|Oração|Gospel|Salmo|Evangelho|Cruz|Pomba|Livraria|Sebo Clássico|Leitura|Capítulo|Página|Estante|Biblioteca|Café & Livro|Devocional|Missão|Aliança|Shalom|Maná' }
  };
  Object.keys(CFG).forEach(function (cat, ci) {
    var c = CFG[cat], have = Object.keys(TPL).filter(function (t) { return TPL[t].cat === cat; }).length, names = c.names.split('|'), food = !!TFOOD[cat], B = food ? FOODB : PRODB;
    for (var i = 0; have < 30 && i < names.length; i++, have++) {
      var base = B[i % B.length], mode = MK[(i * 5 + ci) % MK.length], h = c.hues[(i * 3 + ci) % c.hues.length] + (i % 3) * 8, pal = MODES[mode](h), r = R[(i * 3 + ci) % 4], cs = CS[(i * 5 + ci * 2) % CS.length];
      if (cs === 'vidro' && mode === 'escuro') cs = 'sombra';
      var fh = c.fonts[(i * 7 + ci) % c.fonts.length];
      pal.n = names[i];
      TPL[cat + '-' + i] = { nome: names[i], base: base, cat: cat, tipo: food ? 'comida' : 'produtos', desc: BD[base] + ', ' + MD[mode] + RD[r] + '.', fh: fh, fb: BODYF[(i + ci) % BODYF.length], r: r, cs: cs, pal: pal, img: c.img.length ? c.img[i % c.img.length] : '', icn: c.icn };
    }
  });
})();
function palOf(d) { return typeof d.pal === 'string' ? PALS[palIdx(d.pal)] : d.pal; }
function tplBase(t) { return (TPL[t] || TPL.vitrine).base; }
function sfCls(s) { var t = TPL[s.template] ? s.template : 'vitrine', d = TPL[t]; return 't-' + d.base + ' tp-' + t + (d.fh ? ' fh-' + d.fh : '') + (d.fb ? ' fb-' + d.fb : '') + (d.r ? ' r-' + d.r : '') + (d.cs ? ' cs-' + d.cs : ''); }

/* ---------- loja: barra, filtros (corrige "Em destaque" x categoria "dest"), novos layouts ---------- */
var DEST = '__dest';
visProds = function (s) { return s.prods.filter(function (p) { if (p.ativo === false) return false; if (UI.q && (p.n + ' ' + p.d).toLowerCase().indexOf(UI.q.toLowerCase()) < 0) return false; if (UI.cat === DEST) return !!p.dest; if (UI.cat !== 'todos') return p.cat === UI.cat; return true; }); };
chipsBar = function (s) { var c = [{ id: 'todos', n: 'Todos' }, { id: DEST, n: '★ Em destaque' }].concat(s.cats); return '<div class="wrap"><div class="chips">' + c.map(function (x) { return '<button class="chip' + (UI.cat === x.id ? ' on' : '') + '" data-act="cat" data-id="' + x.id + '">' + esc(x.n) + '</button>'; }).join('') + '</div></div>'; };
bySections = function (s, fn) {
  var ps = visProds(s);
  if (!ps.length) return '<div class="wrap" style="padding:40px 16px;text-align:center;color:var(--mt)">' + (!s.prods.some(function (p) { return p.ativo !== false; }) && !UI.q && UI.cat === 'todos' ? 'O cardápio está sendo preparado. Volte em breve para conhecer os pratos.' : 'Nenhum prato encontrado. Tente outra busca ou categoria.') + '</div>';
  if (UI.cat !== 'todos' || UI.q) return '<div class="wrap">' + fn(ps, s, UI.q ? 'Resultados' : (UI.cat === DEST ? 'Em destaque' : (s.cats.find(function (c) { return c.id === UI.cat; }) || {}).n)) + '</div>';
  return '<div class="wrap">' + s.cats.map(function (c) { var l = ps.filter(function (p) { return p.cat === c.id; }); return l.length ? fn(l, s, c.n) : ''; }).join('') + '</div>';
};
topBar = function (s) {
  var n = cartCount(s), lux = tplBase(s.template) === 'luxo';
  return '<div class="top"><div class="wrap">' + (lux ? '' : '<div style="width:40px;height:40px;flex:none">' + logoSVG(s, 40) + '</div>') + '<strong class="ttl" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:' + (lux ? '26px;letter-spacing:.3em;text-align:center' : '18px') + '">' + esc(lux ? s.nome.split(' ')[0].toUpperCase() : s.nome) + '</strong><a class="ib" href="#" data-act="wa" aria-label="Chamar a loja no WhatsApp" title="WhatsApp da loja">' + waIcon(30) + '</a><button class="ib" data-act="share" aria-label="Compartilhar">' + ic('share', 21) + '</button><button class="ib" data-act="cart" aria-label="Sacola">' + ic('bag', 22) + (n ? '<span class="c">' + n + '</span>' : '') + '</button></div></div>';
};
function heroImg(s) { return (s.banner && s.banner.tipo !== 'padrao' && s.banner.img) || (s.banner && s.banner.imgs && s.banner.imgs[0]) || ((s.prods.find(function (p) { return p.dest && p.img.indexOf('img/') === 0; }) || s.prods.find(function (p) { return p.img.indexOf('img/') === 0; }) || {}).img) || ''; }
function openBadge(s) { return s.tipo === 'comida' ? '<span class="badge ' + (isOpen(s) ? 'open' : 'closed') + '">● ' + esc(openTxt(s)) + '</span>' : ''; }
function addBtn() { return '<span class="add" aria-hidden="true">+</span>'; }
HERO.stories = function (s) {
  var hl = [{ id: 'todos', n: 'Tudo', img: heroImg(s) }, { id: DEST, n: 'Destaques', img: (s.prods.find(function (p) { return p.dest; }) || s.prods[0] || {}).img }].concat(s.cats.map(function (c) { return { id: c.id, n: c.n, img: (s.prods.find(function (p) { return p.cat === c.id; }) || {}).img }; }));
  return '<div class="wrap ig"><div class="igh"><div class="ring">' + logoSVG(s, 84) + '</div><div class="igs"><div><b>' + s.prods.filter(function (p) { return p.ativo !== false; }).length + '</b><span>' + (s.tipo === 'comida' ? 'itens' : 'produtos') + '</span></div><div><b>4,9</b><span>avaliação</span></div><div><b>' + (ordersOf(s.id).length + 214) + '</b><span>pedidos</span></div></div></div><h1 class="ttl" style="font-size:22px">' + esc(s.nome) + '</h1><div class="igcat">' + esc(s.segmento) + ' · ' + esc(s.cidade) + '</div><p>' + esc(s.bio) + '</p><div class="igb"><button class="btn igp" data-act="wa">' + waIcon(20) + ' WhatsApp</button><button class="btn" data-act="info">' + ic('info', 18) + ' Informações</button></div>' + (s.tipo === 'comida' ? '<div style="margin-top:10px">' + openBadge(s) + '</div>' : '') + '</div><div class="wrap"><div class="hl">' + hl.map(function (h) { return '<button data-act="cat" data-id="' + h.id + '" class="' + (UI.cat === h.id ? 'on' : '') + '"><span>' + (h.img ? prodImg(h.img, '') : '') + '</span>' + esc(h.n) + '</button>'; }).join('') + '</div></div>';
};
BODY.stories = function (s) { return searchBar(s) + bySections(s, function (l, s, t) { return '<h2 class="sec">' + esc(t) + '</h2><div class="igg">' + l.map(function (p) { return '<button class="igi" data-act="prod" data-id="' + p.id + '"><span class="im">' + prodImg(p.img, p.n) + (p.promo ? '<em>-' + Math.round((1 - p.promo / p.preco) * 100) + '%</em>' : '') + '</span><span class="nm">' + esc(p.n) + '</span><span class="igp2">' + brl(p.promo || p.preco) + '</span></button>'; }).join('') + '</div>'; }); };
HERO.lista = function (s) {
  var e = s.entrega;
  return '<div class="lb"><div class="wrap"><div class="lbin">' + logoSVG(s, 72) + '<div style="min-width:0"><h1 class="ttl">' + esc(s.nome) + '</h1><div class="lbbio">' + esc(s.bio) + '</div></div></div><div class="lbtags">' + openBadge(s) + (s.preparo ? '<span class="badge">' + ic('clock', 15) + ' ' + esc(s.preparo) + '</span>' : '') + (e.local.on ? '<span class="badge">' + ic('moto', 15) + ' A partir de ' + brl(Math.min.apply(null, e.local.bairros.map(function (b) { return b.taxa; }).concat([99999]))) + '</span>' : '') + (e.brasil.on ? '<span class="badge">' + ic('truck', 15) + ' Envio Brasil</span>' : '') + '<button class="badge" data-act="info">' + ic('info', 15) + ' Info</button></div></div></div>';
};
BODY.lista = function (s) { return searchBar(s) + chipsBar(s) + bySections(s, function (l, s, t) { return '<h2 class="sec">' + esc(t) + '</h2><div class="lrows">' + l.map(function (p) { return '<button class="lrow" data-act="prod" data-id="' + p.id + '"><span class="lim">' + prodImg(p.img, p.n) + '</span><span class="ltx"><span class="lname">' + esc(p.n) + (p.dest ? ' <i class="lst">★</i>' : '') + '</span><span class="ldes">' + esc(p.d) + '</span><span class="lpr">' + price(p) + '</span></span>' + addBtn() + '</button>'; }).join('') + '</div>'; }); };
HERO.revista = function (s) { var im = heroImg(s); return '<div class="rv">' + (im ? '<img src="' + esc(im.split('#')[0]) + '" alt="">' : bannerHTML(s, 420)) + '<div class="rvt"><div class="wrap"><span class="kick">' + esc(s.segmento) + '</span><h1 class="ttl">' + esc(s.nome) + '</h1><p>' + esc(s.bio) + '</p><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn rvb" data-act="cat" data-id="' + DEST + '">Ver destaques</button>' + openBadge(s) + '</div></div></div></div>'; };
BODY.revista = function (s) { return chipsBar(s) + bySections(s, function (l, s, t) { var f = l[0], rest = l.slice(1); return '<h2 class="sec">' + esc(t) + '</h2><button class="rvbig" data-act="prod" data-id="' + f.id + '"><span class="im">' + prodImg(f.img, f.n) + '</span><span class="rvx"><span class="nm">' + esc(f.n) + '</span><span class="ds">' + esc(f.d) + '</span><span>' + price(f) + '</span><span class="btn rvb" style="align-self:flex-start">Escolher</span></span></button>' + (rest.length ? '<div class="pg">' + rest.map(function (p) { return cardP(p, s); }).join('') + '</div>' : ''); }); };
renderLoja = function (s, preview) {
  var t = tplBase(s.template), c = 'sf ' + sfCls(s);
  if (!preview && UI.ckStep) return '<div class="' + c + '" style="' + vars(s) + ';min-height:100vh">' + renderCheckout(s) + '</div>';
  return '<div class="' + c + '" style="' + vars(s) + (preview ? '' : ';min-height:100vh') + '">' + topBar(s) + HERO[t](s) + closedNote(s) + (typeof window.mpBancadasShowcase === "function" ? window.mpBancadasShowcase(s,preview) : "") + BODY[t](s) + storeFoot(s) + cartBar(s) + '</div>';
};
var _cardP = cardP;
cardP = function (p, s) { var h = _cardP(p, s); return tplBase(s.template) === 'cardapio' ? h : h.replace('<span class="tag">DESTAQUE</span>', ''); };

/* ---------- ficha do produto com galeria (foto inteira, várias fotos) ---------- */
function galImg(src, alt) { var u = String(src || '').split('#'), z = u[1] || ''; if (u[0].indexOf('svg:') === 0 || !u[0]) return prodImg(u[0], alt); return '<img src="' + esc(u[0]) + '" alt="' + esc(alt || '') + '"' + (z ? ' class="gz ' + z + '"' : '') + '>'; }
function pImgs(p) { var l = (p.imgs && p.imgs.length ? p.imgs : [p.img]).filter(Boolean); return l.length ? l : ['svg:copo:#999']; }
var _sheet = sheetHTML;
sheetHTML = function () {
  var sh = UI.sheet, s = store(sh.sid), p = s.prods.find(function (x) { return x.id === sh.pid; }); if (!p) return '';
  var h = _sheet(), im = pImgs(p), gi = Math.min(sh.gi || 0, im.length - 1);
  var gal = '<div class="gal"><div class="gtrack" id="gtrack">' + im.map(function (x, i) { return '<div class="gslide">' + galImg(x, p.n + ' foto ' + (i + 1)) + '</div>'; }).join('') + '</div>' + (im.length > 1 ? '<span class="gcount" id="gcount">' + (gi + 1) + '/' + im.length + '</span><button class="gnav l" data-act="galgo" data-v="' + (gi - 1) + '" aria-label="Foto anterior">‹</button><button class="gnav r" data-act="galgo" data-v="' + (gi + 1) + '" aria-label="Próxima foto">›</button>' : '') + '</div>' + (im.length > 1 ? '<div class="gthumbs">' + im.map(function (x, i) { return '<button class="' + (i === gi ? 'on' : '') + '" data-act="galgo" data-v="' + i + '" aria-label="Ver foto ' + (i + 1) + '">' + galImg(x, '') + '</button>'; }).join('') + '</div>' : '');
  h = h.replace(/<div style="aspect-ratio:4\/3;overflow:hidden;background:#fff">[\s\S]*?<\/div><div style="padding:18px 18px 8px">/, gal + '<div style="padding:18px 18px 8px">');
  return h.replace('class="sheet ps t-' + s.template + '"', 'class="sheet ps ' + sfCls(s) + '"');
};
document.addEventListener('scroll', function (e) {
  var t = e.target; if (!t || t.id !== 'gtrack' || !UI.sheet) return;
  var i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); if (i === UI.sheet.gi) return; UI.sheet.gi = i;
  var c = document.getElementById('gcount'); if (c) c.textContent = (i + 1) + '/' + t.children.length;
  document.querySelectorAll('.gthumbs button').forEach(function (b, k) { b.classList.toggle('on', k === i); });
}, true);

/* ---------- nichos (cadastro) ---------- */
var N = function (id, n, grp, tipo, icn, tpl, pal, src, pop) { return { id: id, n: n, grp: grp, tipo: tipo, icn: icn, tpl: tpl, pal: pal, src: src, pop: !!pop, d: grp }; };
SEGS = [
  N('moda-fem', 'Moda feminina', 'Moda', 'produtos', 'camisa', 'boutique', 'Rosé', 'am', 1), N('semijoias', 'Semijoias e bijuterias', 'Acessórios', 'produtos', 'diamante', 'luxo', 'Ouro', 'lu', 1),
  N('bolos', 'Bolos e confeitaria', 'Comida e bebida', 'comida', 'bolo', 'doceria', 'Doce', 'de', 1), N('hamburguer', 'Hamburgueria', 'Comida e bebida', 'comida', 'chama', 'noturno', 'Brasa', 'bb', 1),
  N('acai', 'Açaí e sorvetes', 'Comida e bebida', 'comida', 'casquinha', 'gelato', 'Menta', 'ge', 1), N('make', 'Maquiagem', 'Beleza', 'produtos', 'batom', 'glow', 'Nude', 'lu', 1),
  N('infantil', 'Moda infantil', 'Moda', 'produtos', 'camisa', 'kids', 'Kids', 'am', 1), N('marmitas', 'Marmitas e quentinhas', 'Comida e bebida', 'comida', 'panela', 'marmitaria', 'Mostarda', 'vo', 1),
  N('salgados', 'Salgados e festas', 'Comida e bebida', 'comida', 'estrela', 'salgaderia', 'Salgado', 'li', 1), N('fitness', 'Moda fitness', 'Moda', 'produtos', 'haltere', 'fitness', 'Neon', 'am', 1),
  N('personalizados', 'Personalizados e lembrancinhas', 'Casa e presentes', 'produtos', 'presente', 'papelaria', 'Lilás', 'am', 1), N('perfumes', 'Perfumes e importados', 'Beleza', 'produtos', 'taca', 'essencia', 'Noite', 'lu', 1),
  N('pizza', 'Pizzaria', 'Comida e bebida', 'comida', 'pizza', 'pizzaria', 'Terracota', 'fp', 1), N('skincare', 'Skincare e cosméticos naturais', 'Beleza', 'produtos', 'folha', 'clean', 'Sálvia', 'lu', 1),
  N('calcados', 'Calçados e tênis', 'Moda', 'produtos', 'tenis', 'sneaker', 'Pet', 'am', 1), N('praia', 'Moda praia', 'Moda', 'produtos', 'onda', 'praia', 'Oceano', 'am', 1),
  N('masculina', 'Moda masculina', 'Moda', 'produtos', 'camisa', 'streetwear', 'Pop', 'am'), N('plus', 'Plus size', 'Moda', 'produtos', 'coracao', 'curvas', 'Rosé', 'am'),
  N('lingerie', 'Lingerie e pijamas', 'Moda', 'produtos', 'coracao', 'lingerie', 'Nude', 'am'), N('evangelica', 'Moda evangélica', 'Moda', 'produtos', 'camisa', 'boutique', 'Marinho', 'am'),
  N('bolsas', 'Bolsas e carteiras', 'Acessórios', 'produtos', 'sacola', 'boutique', 'Terracota', 'am'), N('relogios', 'Relógios', 'Acessórios', 'produtos', 'relogio', 'luxo', 'Ouro', 'lu'),
  N('oculos', 'Óculos de sol', 'Acessórios', 'produtos', 'oculos', 'minimal', 'Grafite', 'lu'), N('prata', 'Joias em prata', 'Acessórios', 'produtos', 'diamante', 'luxo', 'Noite', 'lu'),
  N('cabelo', 'Cabelo e salão', 'Beleza', 'produtos', 'onda', 'salao', 'Chiclete', 'lu'), N('unhas', 'Unhas e esmaltes', 'Beleza', 'produtos', 'batom', 'glow', 'Chiclete', 'lu'),
  N('barbearia', 'Barbearia e cuidados masculinos', 'Beleza', 'produtos', 'raio', 'bold', 'Grafite', 'lu'), N('cosmeticos', 'Revenda de cosméticos', 'Beleza', 'produtos', 'batom', 'aurora', 'Aurora', 'lu'),
  N('massas', 'Massas e cantina', 'Comida e bebida', 'comida', 'panela', 'trattoria', 'Nonna', 'na'), N('japones', 'Japonês e chinês', 'Comida e bebida', 'comida', 'tigela', 'zen', 'Zen', 'wo'),
  N('lanches', 'Lanches e food truck', 'Comida e bebida', 'comida', 'chama', 'street', 'Pop', 'bb'), N('churrasco', 'Churrasco e espetinho', 'Comida e bebida', 'comida', 'chama', 'espetinho', 'Brasa', 'bb'),
  N('cafeteria', 'Cafeteria e brunch', 'Comida e bebida', 'comida', 'xicara', 'cafeteria', 'Café', 'de'), N('padaria', 'Padaria', 'Comida e bebida', 'comida', 'pao', 'padaria', 'Trigo', 'de'),
  N('docinhos', 'Doces e brigadeiros', 'Comida e bebida', 'comida', 'coracao', 'festa', 'Festa', 'de'), N('fit', 'Comida fit e saladas', 'Comida e bebida', 'comida', 'folha', 'fit', 'Sálvia', 'wo'),
  N('adega', 'Adega e bebidas', 'Comida e bebida', 'comida', 'taca', 'adega', 'Neon', 'bb'), N('hortifruti', 'Hortifruti e mercadinho', 'Comida e bebida', 'comida', 'cacho', 'feira', 'Horta', 'wo'),
  N('acougue', 'Açougue e frios', 'Comida e bebida', 'comida', 'chama', 'catalogo', 'Cantina', 'bb'), N('cestas', 'Cestas de café da manhã', 'Comida e bebida', 'comida', 'presente', 'cafeteria', 'Trigo', 'de'),
  N('casa', 'Casa e decoração', 'Casa e presentes', 'produtos', 'casa', 'casa', 'Oliva', 'am'), N('cama', 'Cama, mesa e banho', 'Casa e presentes', 'produtos', 'casa', 'casa', 'Areia', 'am'),
  N('croche', 'Crochê e artesanato', 'Casa e presentes', 'produtos', 'agulha', 'artesanal', 'Terracota', 'am'), N('velas', 'Velas e aromas', 'Casa e presentes', 'produtos', 'vela', 'artesanal', 'Sálvia', 'am'),
  N('flores', 'Floricultura e plantas', 'Casa e presentes', 'produtos', 'flor', 'jardim', 'Floresta', 'am'), N('festas', 'Artigos de festa', 'Casa e presentes', 'produtos', 'presente', 'festa', 'Festa', 'am'),
  N('papelaria', 'Papelaria', 'Casa e presentes', 'produtos', 'livro', 'papelaria', 'Lilás', 'am'), N('religiosos', 'Artigos religiosos', 'Casa e presentes', 'produtos', 'cruz', 'fe', 'Marinho', 'lu'),
  N('livros', 'Livros e sebo', 'Casa e presentes', 'produtos', 'livro', 'sebo', 'Sebo', 'am'), N('pet', 'Pet shop', 'Outros', 'produtos', 'pata', 'pet', 'Pet', 'am'),
  N('celular', 'Acessórios de celular', 'Outros', 'produtos', 'celular', 'tech', 'Ciano', 'am'), N('eletronicos', 'Eletrônicos e games', 'Outros', 'produtos', 'raio', 'tech', 'Ciano', 'am'),
  N('suplementos', 'Suplementos', 'Outros', 'produtos', 'haltere', 'power', 'Power', 'am'), N('naturais', 'Produtos naturais', 'Outros', 'produtos', 'folha', 'clean', 'Horta', 'lu'),
  N('brinquedos', 'Brinquedos', 'Outros', 'produtos', 'estrela', 'kids', 'Kids', 'am'), N('bebe', 'Bebê e enxoval', 'Outros', 'produtos', 'coracao', 'kids', 'Menta', 'am'),
  N('variedades', 'Variedades e utilidades', 'Outros', 'produtos', 'sacola', 'mercado', 'Elétrico', 'am'), N('atacado', 'Atacado e revenda', 'Outros', 'produtos', 'box', 'catalogo', 'Elétrico', 'am'),
  N('gestante', 'Moda gestante', 'Moda', 'produtos', 'coracao', 'curvas', 'Rosé', 'am'), N('country', 'Moda country', 'Moda', 'produtos', 'camisa', 'boutique', 'Terracota', 'am'),
  N('bones', 'Bonés e chapéus', 'Acessórios', 'produtos', 'camisa', 'streetwear', 'Pop', 'am'), N('chocolates', 'Chocolates e trufas', 'Comida e bebida', 'comida', 'coracao', 'doceria', 'Café', 'de'),
  N('pastelaria', 'Pastelaria', 'Comida e bebida', 'comida', 'estrela', 'salgaderia', 'Salgado', 'li'), N('tapioca', 'Tapiocaria e cuscuz', 'Comida e bebida', 'comida', 'panela', 'marmitaria', 'Trigo', 'vo'),
  N('gas', 'Água e gás', 'Outros', 'produtos', 'raio', 'catalogo', 'Oceano', 'am'), N('moveis', 'Móveis e marcenaria', 'Casa e presentes', 'produtos', 'casa', 'casa', 'Oliva', 'am'),
  N('construcao', 'Ferramentas e construção', 'Outros', 'produtos', 'haltere', 'mercado', 'Pop', 'am'), N('autopecas', 'Peças de moto e carro', 'Outros', 'produtos', 'raio', 'power', 'Power', 'am'),
  N('outros', 'Outro tipo de loja', 'Outros', 'produtos', 'sacola', 'vitrine', 'Maré', 'am')
];
var SEGCAT = { bolos: 'doces', docinhos: 'doces', chocolates: 'doces', adega: 'bebidas', cafeteria: 'bebidas', fit: 'saudavel', hortifruti: 'saudavel', naturais: 'saudavel', infantil: 'infantil', brinquedos: 'infantil', bebe: 'infantil', fitness: 'fitness', suplementos: 'fitness', pet: 'pet', celular: 'tech', eletronicos: 'tech', personalizados: 'festa', festas: 'festa', papelaria: 'festa', cestas: 'festa', croche: 'artesanato', velas: 'artesanato', religiosos: 'fe', livros: 'fe', evangelica: 'fe' };
function segCat(sg) { if (!sg) return 'moda'; return SEGCAT[sg.id] || { 'Comida e bebida': 'comida', 'Moda': 'moda', 'Beleza': 'beleza', 'Acessórios': 'acess', 'Casa e presentes': 'casa', 'Outros': 'casa' }[sg.grp] || 'casa'; }
function segOf(w) { return SEGS.find(function (s) { return s.id === w.seg; }) || null; }
function normTxt(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

/* cidades do Brasil (5.571 municípios, arquivo cidades.json) */
var CID = null, UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
try { fetch('cidades.json').then(function (r) { return r.json(); }).then(function (a) { CID = a.map(function (x) { return [x[0] + '/' + x[1], normTxt(x[0]), x[1]]; }); if (view() === 'cadastro') render(); }).catch(function () { CID = []; }); } catch (e) { CID = []; }
function cityList(q) {
  if (!CID) return '<div class="cl-empty">Carregando as cidades do Brasil…</div>';
  var n = normTxt(q).trim(); if (n.length < 2) return '';
  var uf = null, m = n.match(/^(.*?)[\s\/,-]+([a-z]{2})$/); if (m && m[1].length >= 2 && UFS.indexOf(m[2].toUpperCase()) >= 0 && /[\/,-]|\s[a-z]{2}$/.test(n) && !/\s(de|do|da)$/.test(n)) { n = m[1].trim(); uf = m[2].toUpperCase(); }
  var a = [], b = [];
  for (var i = 0; i < CID.length && a.length < 8; i++) { var c = CID[i]; if (uf && c[2] !== uf) continue; if (c[1].indexOf(n) === 0) a.push(c); else if (b.length < 8 && c[1].indexOf(n) > 0) b.push(c); }
  var l = a.concat(b).slice(0, 8);
  return '<div class="cl" role="listbox">' + l.map(function (c) { var nm = c[0].split('/'); return '<button role="option" data-act="wcity" data-v="' + esc(c[0]) + '">' + ic('pin', 16) + '<span><b>' + esc(nm[0]) + '</b> · ' + nm[1] + '</span></button>'; }).join('') + (l.length ? '' : '<div class="cl-empty">Nenhuma cidade com esse nome.</div>') + '<button data-act="wcity" data-v="' + esc(q.trim()) + '" class="cl-free">Usar “' + esc(q.trim()) + '” mesmo assim (distrito ou povoado)</button></div>';
}

/* cadastro guiado com nichos e cidades */
wizSteps = function (w) { var st = ['nome', 'seg', 'entrega']; if (w.ent.local) st.push('local'); if (w.ent.brasil) st.push('brasil'); st.push('horario', 'pag', 'visual', 'fim'); return st; };
function segBtn(s, on) { return '<button class="nicho' + (on ? ' on' : '') + '" data-act="wseg" data-v="' + s.id + '"><span class="ni"><svg width="24" height="24" viewBox="0 0 100 100" fill="currentColor" stroke="currentColor">' + (ART[s.icn] || ART.sacola) + '</svg></span><span>' + esc(s.n) + '</span>' + (on ? ic('check', 18, 3) : '') + '</button>'; }
renderCadastro = function () {
  var w = UI.wiz || (UI.wiz = { i: 0, nome: '', wa: '', cidade: '', cq: '', sq: '', seg: '', ent: {}, taxa: 'bairro', gratis: '', me: '', hor: '', agenda: true, pag: { mp: true }, tpl: '', pal: 0, exemplo: true, tall: false });
  var st = wizSteps(w); if (w.i >= st.length) w.i = st.length - 1; var k = st[w.i], pct = Math.round(((w.i + 1) / st.length) * 100), sg = segOf(w), comida = sg && sg.tipo === 'comida';
  var opt = function (on, act, v, icn, t, d) { return '<button class="opt' + (on ? ' on' : '') + '" data-act="' + act + '" data-v="' + v + '"><span class="ic">' + (ART[icn] ? '<svg width="26" height="26" viewBox="0 0 100 100" fill="#1D3FE0" stroke="#1D3FE0">' + ART[icn] + '</svg>' : ic(icn, 22)) + '</span><span style="flex:1">' + t + (d ? '<small>' + d + '</small>' : '') + '</span>' + (on ? '<span style="color:#1D3FE0">' + ic('check', 22, 3) + '</span>' : '') + '</button>'; };
  var body = '';
  if (k === 'nome') body = '<h1>Vamos criar sua loja</h1><p class="mut">Leva 2 minutos. Tudo dá para mudar depois.</p><label class="lbl">Nome da loja<input class="inp" data-in="wiz.nome" value="' + esc(w.nome) + '" placeholder="Ex.: Doce Encanto Confeitaria"></label><label class="lbl">WhatsApp da loja<input class="inp" data-in="wiz.wa" value="' + esc(w.wa) + '" placeholder="(75) 99999-0000" inputmode="tel"></label>' +
    '<div class="lbl"><span>Cidade <span class="mut" style="font-weight:500">· todas as 5.571 cidades do Brasil</span></span>' + (w.cidade && !w.cq ? '<div class="cpicked">' + ic('pin', 20) + '<b>' + esc(w.cidade) + '</b><button class="btn sm" data-act="wcityedit">Trocar</button></div>' : '<div class="cpick"><span class="cpi">' + ic('search', 18) + '</span><input class="inp" data-in="wiz.cq" value="' + esc(w.cq) + '" placeholder="Digite e escolha: Feira de Santana, Cipó…" autocomplete="off" aria-label="Buscar cidade">' + cityList(w.cq) + '</div>') + '</div>' + (w.nome ? '<div class="mut" style="font-size:14px">Seu link: <strong style="color:#0B1020">minhavit.com.br/' + esc(slugify(w.nome)) + '</strong></div>' : '');
  if (k === 'seg') {
    var q = normTxt(w.sq), hits = q ? SEGS.filter(function (s) { return (' ' + normTxt(s.n + ' ' + s.grp)).indexOf(' ' + q) >= 0; }) : null; if (hits && !hits.length) hits = SEGS.filter(function (s) { return normTxt(s.n).indexOf(q) >= 0; });
    body = '<h1>O que você vende?</h1><p class="mut">' + SEGS.length + ' nichos. Escolha o seu e a gente já monta modelo, cores, cardápio ou catálogo.</p><label class="srchw">' + ic('search', 20) + '<input class="inp" data-in="wiz.sq" value="' + esc(w.sq) + '" placeholder="Buscar nicho: bolo, roupa, açaí, pet…" aria-label="Buscar nicho"></label>' +
      (hits ? '<div class="nichos">' + (hits.length ? hits.map(function (s) { return segBtn(s, w.seg === s.id); }).join('') : '<p class="mut">Nada com esse nome. Escolha “Outro tipo de loja”.</p>' + segBtn(SEGS[SEGS.length - 1], w.seg === 'outros')) + '</div>'
        : '<h3 class="ngh">🔥 Mais vendidos no Instagram e na internet</h3><div class="nichos">' + SEGS.filter(function (s) { return s.pop; }).map(function (s) { return segBtn(s, w.seg === s.id); }).join('') + '</div>' + ['Comida e bebida', 'Moda', 'Beleza', 'Acessórios', 'Casa e presentes', 'Outros'].map(function (g) { return '<h3 class="ngh">' + g + '</h3><div class="nichos">' + SEGS.filter(function (s) { return s.grp === g && !s.pop; }).map(function (s) { return segBtn(s, w.seg === s.id); }).join('') + '</div>'; }).join(''));
  }
  if (k === 'entrega') body = '<h1>Como seus clientes recebem?</h1><p class="mut">Marque todas que valem para você.</p>' + opt(w.ent.local, 'went', 'local', 'moto', 'Entrego na minha cidade', 'Motoboy, mototáxi ou eu mesmo') + opt(w.ent.brasil, 'went', 'brasil', 'truck', 'Envio para todo o Brasil', 'Correios e transportadoras, com etiqueta') + opt(w.ent.retirada, 'went', 'retirada', 'store', 'Cliente retira no local', 'Sem frete, com código de retirada');
  if (k === 'local') body = '<h1>Como você cobra a entrega na cidade?</h1>' + opt(w.taxa === 'fixa', 'wtaxa', 'fixa', 'cash', 'Taxa fixa', 'O mesmo valor para toda a cidade') + opt(w.taxa === 'bairro', 'wtaxa', 'bairro', 'pin', 'Por bairro', 'Cada bairro com seu valor e tempo') + opt(w.taxa === 'gratis', 'wtaxa', 'gratis', 'star', 'Sempre grátis', 'Já está no preço') + (w.taxa === 'fixa' ? '<label class="lbl">Valor da entrega (R$)<input class="inp" data-in="wiz.taxaValor" value="' + esc(w.taxaValor == null ? '5,00' : w.taxaValor) + '" inputmode="decimal"></label>' : '') + '<label class="lbl" style="margin-top:6px">Frete grátis acima de (opcional)<input class="inp" data-in="wiz.gratis" value="' + esc(w.gratis) + '" placeholder="Ex.: 75,00" inputmode="decimal"></label>';
  if (k === 'brasil') body = '<h1>Envio para o Brasil</h1><p class="mut">Você conecta uma conta do Melhor Envio e gera etiquetas de Correios, Jadlog e Loggi aqui dentro.</p>' + opt(w.me === 'tenho', 'wme', 'tenho', 'check', 'Já tenho conta no Melhor Envio') + opt(w.me === 'criar', 'wme', 'criar', 'plus', 'Quero criar agora', 'É grátis, só paga a etiqueta') + opt(w.me === 'depois', 'wme', 'depois', 'clock', 'Configuro depois');
  if (k === 'horario') body = '<h1>' + (comida ? 'Quando sua cozinha funciona?' : 'Quando você despacha os pedidos?') + '</h1>' + (comida ? [['almoco', 'Almoço', '11:00 às 15:00'], ['jantar', 'Jantar', '18:00 às 23:00'], ['dia', 'Dia todo', '10:00 às 22:00'], ['noite', 'Madrugada', '19:00 às 02:00']].map(function (x) { return opt(w.hor === x[0], 'whor', x[0], 'clock', x[1], x[2]); }).join('') + '<div class="row" style="justify-content:space-between;padding:14px 4px;flex-wrap:nowrap"><span><strong>Aceitar pedidos agendados</strong><br><span class="mut" style="font-size:14px">Cliente pede com a loja fechada para um horário</span></span><button class="sw' + (w.agenda ? ' on' : '') + '" data-act="wagenda" aria-label="Agendamento"></button></div>' : [['1', 'Em até 1 dia útil', 'Recomendado'], ['2', 'Em até 2 dias úteis', ''], ['3', 'Em até 3 dias úteis', 'Sob encomenda']].map(function (x) { return opt(w.hor === x[0], 'whor', x[0], 'truck', x[1], x[2]); }).join(''));
  if (k === 'pag') body = '<h1>Como você quer receber?</h1><p class="mut">O dinheiro cai direto na sua conta. A Mypeddi não cobra comissão.</p>' + opt(w.pag.mp, 'wpag', 'mp', 'card', 'Pix e cartão pelo Mercado Pago', 'Confirma sozinho. Recomendado') + opt(w.pag.pixManual, 'wpag', 'pixManual', 'pix', 'Pix direto na minha chave', 'Você confere e confirma') + (w.ent.local || w.ent.retirada ? opt(w.pag.dinheiro, 'wpag', 'dinheiro', 'cash', 'Dinheiro na entrega') + opt(w.pag.cartaoEntrega, 'wpag', 'cartaoEntrega', 'card', 'Cartão na entrega (maquininha)') : '');
  if (k === 'visual') {
    if (!w.tpl) w.tpl = sg ? sg.tpl : 'vitrine';
    var all = Object.keys(TPL), rec = all.filter(function (t) { return t === (sg && sg.tpl) || TPL[t].cat === segCat(sg); }), tl = w.tall ? all : rec;
    if (tl.indexOf(w.tpl) < 0) tl.unshift(w.tpl);
    var ps = previewStore(w);
    body = '<h1>Escolha o visual</h1><p class="mut">' + all.length + ' modelos. Cada um já vem com uma paleta, mas você troca logo, banner e cada cor como quiser.</p><div class="tplg">' + tl.map(function (t) { return tplCard(t, w.tpl === t, 'wtpl'); }).join('') + '</div><button class="btn" data-act="wtall" style="align-self:flex-start">' + (w.tall ? 'Mostrar só os de ' + (TCAT.find(function (c) { return c[0] === segCat(sg); }) || ['', ''])[1] : 'Ver todos os ' + all.length + ' modelos') + '</button><h3 style="margin-top:8px">Paleta <span class="mut" style="font-weight:500;font-size:14px">· ' + PALS.length + ' prontas</span></h3><div class="pals">' + PALS.map(function (p, i) { return palBtn(p, !w.palObj && w.pal === i, 'wpal', i); }).join('') + '</div><div style="display:flex;justify-content:center;margin-top:10px"><div class="phone" style="height:560px"><div>' + renderLoja(ps, true) + '</div></div></div>';
  }
  if (k === 'fim') body = '<h1>Tudo pronto para criar</h1><p class="mut">Já deixamos configurado:</p><div class="card" style="display:flex;flex-direction:column;gap:10px">' + ['Loja <strong>' + esc(w.nome || 'Minha loja') + '</strong> em minhavit.com.br/' + esc(slugify(w.nome || 'minha-loja')) + (w.cidade ? ' · ' + esc(w.cidade) : ''), 'Nicho: ' + esc(sg ? sg.n : '—'), comida ? 'Modo cardápio com complementos e horário' : 'Catálogo com variações e estoque', 'Entregas: ' + [w.ent.local ? 'cidade' : '', w.ent.brasil ? 'todo o Brasil' : '', w.ent.retirada ? 'retirada' : ''].filter(Boolean).join(', '), 'Pagamentos: ' + [w.pag.mp ? 'Mercado Pago' : '', w.pag.pixManual ? 'Pix direto' : '', w.pag.dinheiro ? 'dinheiro' : '', w.pag.cartaoEntrega ? 'cartão na entrega' : ''].filter(Boolean).join(', '), 'Modelo ' + TPL[w.tpl].nome + ' com a paleta ' + (w.palObj ? 'do modelo' : PALS[w.pal].n)].map(function (x) { return '<div class="row" style="gap:10px;align-items:flex-start;flex-wrap:nowrap"><span style="color:var(--ok)">' + ic('check', 20, 3) + '</span><span>' + x + '</span></div>'; }).join('') + '</div><div class="row" style="justify-content:space-between;padding:10px 4px;flex-wrap:nowrap"><span><strong>Importar produtos de exemplo como rascunho</strong><br><span class="mut" style="font-size:14px">Exemplos do seu tipo de negócio, sem publicar. Revise os preços antes de ativar.</span></span><button class="sw' + (w.exemplo ? ' on' : '') + '" data-act="wex" aria-label="Produtos de exemplo"></button></div>';
  var can = k === 'nome' ? !!w.nome.trim() : k === 'seg' ? !!w.seg : k === 'entrega' ? !!(w.ent.local || w.ent.brasil || w.ent.retirada) : k === 'brasil' ? !!w.me : k === 'horario' ? !!w.hor : k === 'pag' ? Object.keys(w.pag).some(function (x) { return w.pag[x]; }) : true;
  return '<div class="wiz"><div class="row" style="justify-content:space-between;margin-bottom:16px"><a class="logo" href="#inicio">' + mvLogo(28) + ' Mypeddi</a><span class="mut" style="font-size:14px">Passo ' + (w.i + 1) + ' de ' + st.length + '</span></div><div class="prog"><i style="width:' + pct + '%"></i></div><div style="display:flex;flex-direction:column;gap:12px;margin-top:24px">' + body + '</div><div class="row" style="position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid var(--line);padding:12px 16px;justify-content:center;z-index:40"><div class="row" style="max-width:720px;width:100%;justify-content:space-between">' + (w.i ? '<button class="btn" data-act="wback">Voltar</button>' : '<a class="btn" href="#inicio">Cancelar</a>') + '<button class="btn p" data-act="' + (k === 'fim' ? 'wcreate' : 'wnext') + '"' + (can ? '' : ' disabled style="opacity:.45"') + '>' + (k === 'fim' ? 'Criar minha loja' : 'Continuar') + '</button></div></div></div>';
};
VIEWS.cadastro = function () { return renderCadastro(); };
var _preview = previewStore;
previewStore = function (w) {
  var sg = segOf(w) || SEGS[SEGS.length - 1], src = store(sg.src), w2 = Object.assign({}, w, { seg: 'x' });
  var oldS = SEGS; SEGS = [{ id: 'x', n: sg.n, tipo: sg.tipo, icn: sg.icn }]; var o;
  try { o = _preview(Object.assign(w2, { sub: { bb: 'lanche', fp: 'pizza' }[sg.src] || '' })); } finally { SEGS = oldS; }
  o.segmento = sg.n; o.segId = sg.id; o.logo.icone = ART[sg.icn] ? sg.icn : 'sacola'; o.template = w.tpl || sg.tpl;
  o.cats = JSON.parse(JSON.stringify(src.cats)); o.prods = w.exemplo === false ? [] : JSON.parse(JSON.stringify(src.prods)).map(function (x) { x.id = 'n' + uid(); return x; });
  if (w.palObj) o.pal = { p: w.palObj.p, a: w.palObj.a, bg: w.palObj.bg, tx: w.palObj.tx };
  if (sg.tipo === 'comida' && src.banner && src.banner.img) o.banner = { tipo: 'foto', img: src.banner.img };
  return o;
};

/* miniatura do modelo: desenha o layout com a paleta e a fonte dele */
tplCard = function (t, on, act) {
  var d = TPL[t], p = palOf(d), f = FF[d.fh] || FF.jak, b = d.base, im = d.img ? '<img src="' + esc(d.img) + '" alt="" loading="lazy">' : '<span class="m-icn"><svg viewBox="0 0 100 100" fill="currentColor">' + (ART[d.icn] || ART.sacola) + '</svg></span>', tile = '<i class="tt"></i>';
  var lay = {
    cardapio: '<div class="m-ban">' + im + '</div><div class="m-card"></div><div class="m-g2">' + tile + tile + '</div>',
    noturno: '<div class="m-hero">' + im + '<b style="font-family:' + f + '">Aa</b></div><div class="m-rows"><i></i><i></i></div>',
    bistro: '<div class="m-ban" style="height:34px">' + im + '</div><div class="m-circ"></div><b class="m-ttl" style="font-family:' + f + '">Aa</b><div class="m-dots"><i></i><i></i></div>',
    vitrine: '<div class="m-ban">' + im + '</div><div class="m-g2">' + tile + tile + tile + tile + '</div>',
    boutique: '<div class="m-mos">' + im + '<i></i><i></i></div><b class="m-ttl" style="font-family:' + f + ';font-style:italic">Aa</b>',
    luxo: '<div class="m-lux"><b style="font-family:' + (FF[d.fh] || FF.cor) + '">Aa</b><span>' + im + '</span></div>',
    mercado: '<div class="m-band"></div><div class="m-cir"><i></i><i></i><i></i><i></i></div><div class="m-g3">' + tile + tile + tile + '</div>',
    stories: '<div class="m-ig"><span class="m-ring">' + im + '</span><span class="m-st"><i></i><i></i><i></i></span></div><div class="m-cir sm"><i></i><i></i><i></i><i></i></div><div class="m-g3 sq">' + tile + tile + tile + '</div>',
    lista: '<div class="m-band" style="height:30px"></div><div class="m-list"><span>' + im + '</span><i></i></div><div class="m-list"><span>' + im + '</span><i></i></div>',
    revista: '<div class="m-rv">' + im + '<b style="font-family:' + f + '">Aa</b></div><div class="m-wide"></div>'
  }[b];
  return '<button class="tpl tpl2' + (on ? ' on' : '') + '" data-act="' + act + '" data-v="' + t + '"><div class="mini2 r-' + (d.r || 'm') + '" style="--p:' + p.p + ';--a:' + p.a + ';--bg:' + p.bg + ';--tx:' + p.tx + '">' + lay + '</div><span class="tn">' + esc(d.nome) + (on ? ' ' + ic('check', 14, 3) : '') + '</span><span class="td">' + esc(d.desc) + '</span></button>';
};

/* ---------- painel: aparência com filtro de modelos ---------- */
var _pAp = pAparencia;
pAparencia = function (s) {
  var f = UI.tf || 'todos', keys = Object.keys(TPL).filter(function (t) { return f === 'todos' || TPL[t].cat === f; });
  var T0 = TPL, sub = {}, h; sub[s.template] = T0[s.template] || T0.vitrine; TPL = sub; try { h = _pAp(s); } finally { TPL = T0; }
  var block = '<div class="card"><div class="row" style="justify-content:space-between"><h3>Modelo da loja</h3><span class="pill blue">' + Object.keys(TPL).length + ' modelos</span></div><p class="mut" style="margin:6px 0 10px;font-size:14px">Qualquer modelo serve para qualquer loja. Ao escolher, aplicamos a paleta sugerida, que você muda à vontade logo abaixo. Atual: <strong style="color:var(--ink)">' + esc(TPL[s.template] ? TPL[s.template].nome : '') + '</strong></p><div class="chips tcats" style="padding:0 0 10px">' + TCAT.map(function (c) { var n = c[0] === 'todos' ? Object.keys(TPL).length : Object.keys(TPL).filter(function (t) { return TPL[t].cat === c[0]; }).length; return '<button class="chip' + (f === c[0] ? ' on' : '') + '" data-act="tf" data-v="' + c[0] + '">' + c[1] + ' · ' + n + '</button>'; }).join('') + '</div><div class="tplg">' + keys.map(function (t) { return tplCard(t, s.template === t, 'settpl'); }).join('') + '</div></div>';
  return h.replace(/<div class="card"><h3 style="margin-bottom:4px">Modelo da loja<\/h3>[\s\S]*?<\/div><\/div>(?=<div class="card"><h3 style="margin-bottom:10px">Cores)/, block);
};

/* ---------- painel: pedidos em cartões com abas ---------- */
var PF = [['novos', 'Novos', [1]], ['preparo', 'Em preparo', [2]], ['saiu', 'Saiu / pronto', [3]], ['pag', 'Aguardando pagamento', [0]], ['fim', 'Concluídos', [4]], ['canc', 'Cancelados', []]];
function pfLabel(s, k) { if (s.tipo !== 'comida') return { novos: 'Para separar', preparo: 'Separando', saiu: 'Enviado / pronto', fim: 'Entregues' }[k] || PF.find(function (x) { return x[0] === k; })[1]; return PF.find(function (x) { return x[0] === k; })[1]; }
function pfList(os, k) { var f = PF.find(function (x) { return x[0] === k; }); return os.filter(function (o) { return k === 'canc' ? o.cancelado : !o.cancelado && f[2].indexOf(o.etapa) >= 0; }); }
var STC = ['#8A93A8', '#1D3FE0', '#E8A10C', '#7B2FF7', '#0F9D58', '#C62828'];
function orderCard(o, s) {
  var nl = nextLabel(o, s), e = o.entrega, ti = e.tipo === 'local' ? 'moto' : e.tipo === 'brasil' ? 'truck' : 'store', col = o.cancelado ? STC[5] : STC[o.etapa], E = etapas(o, s);
  var act = o.cancelado ? '' : o.etapa === 0 ? (o.pag.metodo === 'pixmanual' ? '<button class="btn p oc-go" data-act="adv" data-id="' + o.id + '">Confirmar Pix recebido</button>' : '<button class="btn oc-go" data-act="adv" data-id="' + o.id + '">Simular pagamento aprovado</button>') : nl ? '<button class="btn p oc-go" data-act="adv" data-id="' + o.id + '">' + esc(nl) + ' →</button>' : '';
  return '<article class="oc2' + (UI.fresh[o.id] ? ' new' : '') + '" style="--sc:' + col + '"><button class="oc-h" data-act="odet" data-id="' + o.id + '"><span class="oc-n">#' + o.num + '</span><span class="oc-st">' + esc(o.cancelado ? 'Cancelado' : E[o.etapa]) + '</span><span class="oc-t">' + ic('clock', 14) + ' ' + ago(o.criado) + '</span></button><button class="oc-b" data-act="odet" data-id="' + o.id + '"><span class="oc-c"><span class="oc-av">' + esc(o.cliente.n.split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('')) + '</span><span style="min-width:0"><strong>' + esc(o.cliente.n) + '</strong><span class="mut oc-s">' + ic(ti, 14) + ' ' + esc(e.tipo === 'local' ? e.bairro + ' · ' + (e.end || '') : e.tipo === 'brasil' ? (e.transp || '') + ' · ' + (e.cidade || '') : (e.mesa ? 'Mesa ' + e.mesa + ' · no salão' : 'Retirada no balcão')) + '</span></span></span><span class="oc-it">' + o.itens.slice(0, 3).map(function (i) { return '<span class="oc-th">' + prodImg(i.img, i.n) + (i.qtd > 1 ? '<b>' + i.qtd + '×</b>' : '') + '</span>'; }).join('') + '<span class="oc-names">' + o.itens.map(function (x) { return x.qtd + '× ' + esc(x.n); }).join(', ') + '</span></span><span class="oc-tags"><span class="pill ' + (o.pag.status === 'pago' ? 'ok' : o.pag.status === 'na entrega' ? 'gray' : 'warn') + '">' + (o.pag.status === 'pago' ? 'Pago · ' + esc(pagNome(o.pag.metodo)) : o.pag.status === 'na entrega' ? 'Cobrar na entrega' : 'Aguardando pagamento') + '</span>' + (o.agendado ? '<span class="pill blue">' + ic('clock', 13) + ' ' + esc(o.agendado) + '</span>' : '') + (o.pag.troco ? '<span class="pill warn">Troco p/ ' + brl(o.pag.troco) + '</span>' : '') + '</span></button><div class="oc-f"><span class="oc-tot"><span class="mut">Total</span><b>' + brl(o.total) + '</b></span>' + act + '</div></article>';
}
pPedidos = function (s) {
  var all = ordersOf(s.id), k = UI.pf || 'novos', q = normTxt(UI.pq || '');
  if (!PF.some(function (x) { return x[0] === k; })) k = 'novos';
  var l = pfList(all, k).filter(function (o) { return !q || normTxt(o.cliente.n + ' ' + o.num).indexOf(q) >= 0; });
  var hoje = all.filter(function (o) { return !o.cancelado && o.etapa >= 1 && Date.now() - o.criado < 864e5; }), fat = hoje.reduce(function (a, o) { return a + o.total; }, 0);
  return '<div class="row" style="justify-content:space-between"><h2 style="font-size:22px">Pedidos</h2></div>' +
    '<div class="omini"><div><span class="mut">Hoje</span><b>' + brl(fat) + '</b></div><div><span class="mut">Pedidos hoje</span><b>' + hoje.length + '</b></div><div><span class="mut">Em aberto</span><b style="color:var(--warn)">' + all.filter(function (o) { return !o.cancelado && o.etapa >= 1 && o.etapa < 4; }).length + '</b></div></div>' +
    '<div class="otabs" role="tablist">' + PF.map(function (f, i) { var n = pfList(all, f[0]).length; return '<button role="tab" aria-selected="' + (k === f[0]) + '" class="' + (k === f[0] ? 'on' : '') + '" data-act="pf" data-v="' + f[0] + '" style="--sc:' + STC[i === 5 ? 5 : f[2][0]] + '"><i></i>' + esc(pfLabel(s, f[0])) + '<b>' + n + '</b></button>'; }).join('') + '</div>' +
    '<label class="srchw" style="max-width:420px">' + ic('search', 18) + '<input class="inp" data-in="pq" value="' + esc(UI.pq || '') + '" placeholder="Buscar por nome ou número" aria-label="Buscar pedido"></label>' +
    '<div class="olanc"><button class="btn p" data-act="simorder">' + ic('bolt', 18) + ' Simular pedido</button><span class="mut">Pedido do balcão, telefone ou WhatsApp? Lance aqui para entrar no caixa e nos relatórios.</span></div>' +
    (l.length ? '<div class="olist">' + l.map(function (o) { return orderCard(o, s); }).join('') + '</div>' : '<div class="card oempty">' + ic('receipt', 40, 1.6) + '<strong>Nada em “' + esc(pfLabel(s, k)) + '”</strong><span class="mut">Quando um cliente pedir pelo link, o pedido aparece em Novos com aviso sonoro.</span></div>');
};

/* ---------- painel: cardápio / produtos sem quebrar o nome ---------- */
pCatalogo = function (s) {
  var c = s.tipo === 'comida', q = normTxt(UI.cq || ''), tot = s.prods.length, off = s.prods.filter(function (p) { return p.ativo === false; }).length;
  return '<div class="row" style="justify-content:space-between"><div><h2 style="font-size:22px">' + (c ? 'Cardápio' : 'Produtos') + '</h2><div class="mut" style="font-size:14px">' + tot + ' itens · ' + s.cats.length + ' categorias' + (off ? ' · ' + off + ' pausados' : '') + '</div></div><div class="row"><button class="btn" data-act="newcat">+ Categoria</button><button class="btn p" data-act="newprod">+ ' + (c ? 'Item' : 'Produto') + '</button></div></div>' +
    '<label class="srchw" style="max-width:420px">' + ic('search', 18) + '<input class="inp" data-in="cq" value="' + esc(UI.cq || '') + '" placeholder="Buscar item" aria-label="Buscar item"></label>' +
    s.cats.map(function (k) {
      var l = s.prods.filter(function (p) { return p.cat === k.id && (!q || normTxt(p.n).indexOf(q) >= 0); }); if (q && !l.length) return '';
      return '<section class="card ccat"><div class="ccat-h"><label class="ccat-n"><span class="mut">Categoria · ' + l.length + (l.length === 1 ? ' item' : ' itens') + '</span><input class="inp" data-in="cat.' + k.id + '" value="' + esc(k.n) + '" aria-label="Nome da categoria"></label><button class="btn sm" data-act="delcat" data-id="' + k.id + '" aria-label="Remover categoria">' + ic('trash', 16) + '</button></div>' +
        (l.length ? '<div class="pitems">' + l.map(function (p) { var meta = c ? ((p.grupos || []).length ? (p.grupos || []).length + ' grupos de opções' : 'Sem complementos') : 'Estoque ' + (p.vars || []).reduce(function (a, v) { return a + v.est; }, 0); var nimg = pImgs(p).length; return '<div class="pitem' + (p.ativo === false ? ' off' : '') + '"><button class="pthumb" data-act="editprod" data-id="' + p.id + '" aria-label="Editar ' + esc(p.n) + '">' + prodImg(p.img, p.n) + (nimg > 1 ? '<span>' + ic('img', 12) + nimg + '</span>' : '') + '</button><div class="pinfo"><strong class="pname">' + esc(p.n) + '</strong><span class="pprice">' + brl(p.promo || p.preco) + (p.promo ? ' <s>' + brl(p.preco) + '</s>' : '') + '</span><span class="pmeta">' + esc(meta) + (p.ativo === false ? ' · <b style="color:var(--bad)">Pausado</b>' : '') + '</span></div><div class="pacts"><button class="pa' + (p.dest ? ' on' : '') + '" data-act="star" data-id="' + p.id + '" aria-pressed="' + !!p.dest + '">' + ic('star', 16) + ' Destaque</button><span class="pa sw-l"><button class="sw' + (p.ativo === false ? '' : ' on') + '" data-act="toggleprod" data-id="' + p.id + '" aria-label="Disponível para venda"></button><span class="swt">' + (p.ativo === false ? 'Pausado' : 'À venda') + '</span></span><button class="pa" data-act="editprod" data-id="' + p.id + '">' + ic('edit', 16) + ' Editar</button></div></div>'; }).join('') + '</div>' : '<p class="mut" style="margin:0">Sem itens nesta categoria.</p>') + '</section>';
    }).join('');
};

/* editor com várias fotos */
var _edit = editHTML;
editHTML = function () {
  var p = UI.edit; if (!p.imgs) p.imgs = p.img ? [p.img] : [];
  var h = _edit(), box = '<div class="eimgs"><div class="row" style="justify-content:space-between"><strong>Fotos <span class="mut" style="font-weight:500">· ' + p.imgs.length + ' de 8 · a primeira é a capa</span></strong><label class="btn sm p" style="cursor:pointer">' + ic('plus', 16) + ' Enviar fotos<input type="file" accept="image/*" multiple data-files="prod" style="display:none"></label></div><div class="eig">' + p.imgs.map(function (x, i) { return '<div class="ei' + (i === 0 ? ' cap' : '') + '">' + galImg(x, '') + (i === 0 ? '<span class="eicap">Capa</span>' : '<button class="eib l" data-act="imgcap" data-v="' + i + '" aria-label="Usar como capa">★</button>') + '<button class="eib" data-act="imgdel" data-v="' + i + '" aria-label="Remover foto">×</button></div>'; }).join('') + (p.imgs.length < 8 ? '<label class="ei add" style="cursor:pointer">' + ic('img', 22) + '<span>Adicionar</span><input type="file" accept="image/*" multiple data-files="prod" style="display:none"></label>' : '') + '</div>';
  var m = h.match(/<div class="mut" style="font-size:12px;margin:8px 0 4px">Ou escolha uma da galeria de exemplo:<\/div>(<div style="display:flex;gap:6px;overflow-x:auto">[\s\S]*?<\/div>)<\/div><\/div>/);
  box += '<div class="mut" style="font-size:12px;margin:10px 0 6px">Ou toque para adicionar fotos da galeria de exemplo:</div>' + (m ? m[1] : '') + '</div>';
  return h.replace(/<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="width:110px;height:110px[\s\S]*?Ou escolha uma da galeria de exemplo:<\/div><div style="display:flex;gap:6px;overflow-x:auto">[\s\S]*?<\/div><\/div><\/div>/, box);
};
document.addEventListener('change', function (e) {
  var f = e.target.getAttribute && e.target.getAttribute('data-files'); if (!f || !UI.edit) return;
  var editing=UI.edit, owner=store().id;
  var fl = Array.prototype.slice.call(e.target.files || []).slice(0, 8 - (editing.imgs || []).length), received=[];
  fl.forEach(function (file,index) {resizeFile(file,function(url){
    if(UI.edit!==editing||store().id!==owner){toast('O item mudou antes de salvar. Envie as fotos novamente.');return;}
    received[index]=url;
    editing.imgs=(editing.imgs||[]).filter(function(x){return !received.includes(x);}).concat(received.filter(Boolean));
    editing.img=editing.imgs[0];render();toast('Foto enviada');
  });});
});

/* ---------- painel: entregas organizadas ---------- */
function ehead(icn, bg, col, t, d, k, on) { return '<div class="ehead"><span class="eic" style="background:' + bg + ';color:' + col + '">' + ic(icn, 24) + '</span><div class="etx"><h3>' + t + '</h3><p>' + d + '</p></div><button class="sw' + (on ? ' on' : '') + '" data-act="entsw" data-v="' + k + '" aria-label="' + t + '"></button></div>'; }
pEntregas = function (s) {
  var e = s.entrega;
  return '<h2 style="font-size:22px">Como sua loja entrega</h2><p class="mut" style="margin:-8px 0 0">O cliente só vê no checkout as formas ligadas, com preço e prazo calculados.</p>' +
    '<section class="card ecard">' + ehead('moto', 'var(--warnbg)', 'var(--warn)', 'Entrega na cidade', 'Motoboy, mototáxi ou você mesmo. Taxa por bairro ou região.', 'local', e.local.on) + (e.local.on ? '<div class="ebody"><div class="row" style="justify-content:space-between"><strong>Bairros e regiões <span class="mut" style="font-weight:500">· ' + e.local.bairros.length + '</span></strong><button class="btn sm" data-act="addbai">+ Bairro</button></div><div class="bais">' + e.local.bairros.map(function (b, i) { return '<div class="bai"><span class="bnum">' + (i + 1) + '</span><label class="lbl bn">Bairro ou região<input class="inp" data-in="bai.' + i + '.n" value="' + esc(b.n) + '"></label><label class="lbl">Taxa (R$)<input class="inp" data-in="bai.' + i + '.taxa" value="' + money(b.taxa) + '" inputmode="decimal"></label><label class="lbl">Tempo<input class="inp" data-in="bai.' + i + '.tempo" value="' + esc(b.tempo) + '"></label><button class="btn sm bdel" data-act="delbai" data-v="' + i + '" aria-label="Remover ' + esc(b.n) + '">' + ic('trash', 16) + '</button></div>'; }).join('') + '</div><div class="egrid"><label class="lbl">Pedido mínimo (R$)<input class="inp" data-in="loc.minimo" value="' + money(e.local.minimo) + '" inputmode="decimal"></label><label class="lbl">Frete grátis acima de (R$)<input class="inp" data-in="loc.gratisAcima" value="' + money(e.local.gratisAcima) + '" inputmode="decimal"></label></div><a class="ebanner" href="#entregador"><span class="eic" style="background:#0B1020;color:#FFB020">' + ic('moto', 22) + '</span><span><strong>App do entregador</strong><span class="mut">Rota no mapa, endereço com referência e confirmação com o código do cliente.</span></span>' + ic('back', 18) + '</a></div>' : '') + '</section>' +
    '<section class="card ecard">' + ehead('truck', '#EAEFFF', 'var(--b)', 'Envio para todo o Brasil', 'Correios, Jadlog e Loggi pelo Melhor Envio. Etiqueta e rastreio automáticos.', 'brasil', e.brasil.on) + (e.brasil.on ? '<div class="ebody">' + (e.brasil.conectado ? '<div class="pill ok" style="align-self:flex-start">' + ic('check', 14, 3) + ' Melhor Envio conectado · saldo R$ 84,20</div>' : '<button class="btn p" data-act="mecon" style="align-self:flex-start">Conectar Melhor Envio</button>') + '<strong>Transportadoras</strong><div class="row">' + ['PAC', 'SEDEX', 'Jadlog', 'Loggi'].map(function (x) { var on = e.brasil.transp.indexOf(x) >= 0; return '<button class="chip' + (on ? ' on' : '') + '" data-act="transp" data-v="' + x + '">' + (on ? '✓ ' : '') + x + '</button>'; }).join('') + '</div><label class="lbl" style="max-width:280px">Prazo para postar<select class="inp" data-in="br.prazo">' + [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (e.brasil.prazo === n ? ' selected' : '') + '>' + n + ' dia' + (n > 1 ? 's úteis' : ' útil') + '</option>'; }).join('') + '</select></label></div>' : '') + '</section>' +
    '<section class="card ecard">' + ehead('store', 'var(--okbg)', 'var(--ok)', 'Retirada no local', 'Grátis. O cliente mostra o código no balcão.', 'retirada', e.retirada.on) + (e.retirada.on ? '<div class="ebody"><div class="egrid r2"><label class="lbl">Endereço de retirada<input class="inp" data-in="ret.endereco" value="' + esc(e.retirada.endereco) + '"></label><label class="lbl">Fica pronto em<input class="inp" data-in="ret.tempo" value="' + esc(e.retirada.tempo) + '"></label></div></div>' : '') + '</section>';
};

/* ---------- app do entregador ---------- */
function drvStops() { return ST.orders.filter(function (o) { return o.entrega.tipo === 'local' && o.etapa === 3 && !o.cancelado; }).sort(function (a, b) { return a.criado - b.criado; }); }
function drvDone() { return ST.orders.filter(function (o) { return o.entrega.tipo === 'local' && o.etapa === 4 && !o.cancelado; }).sort(function (a, b) { return b.hist[b.hist.length - 1].t - a.hist[a.hist.length - 1].t; }); }
function fee(o) { return Math.max(o.frete || 0, 500); }
var PINS = [[24, 62], [52, 34], [74, 58], [40, 80], [82, 26], [62, 76]];
function drvMap(stops, cur) {
  var pts = [[12, 86]].concat(stops.map(function (o, i) { return PINS[i % PINS.length]; }));
  return '<div class="dmap"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="#E8EDE4"/><path d="M0 40 L100 30 M0 72 L100 80 M30 0 L36 100 M70 0 L64 100" stroke="#fff" stroke-width="4"/><path d="M0 40 L100 30 M0 72 L100 80 M30 0 L36 100 M70 0 L64 100" stroke="#D7DDD2" stroke-width="4.6" fill="none" opacity=".35"/><rect x="78" y="0" width="22" height="22" fill="#CFE3C8"/><rect x="0" y="0" width="18" height="26" fill="#BFD9E6"/><polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="#1D3FE0" stroke-width="1.6" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/></svg><span class="dme" style="left:12%;top:86%">' + ic('moto', 18, 2.4) + '</span>' + stops.map(function (o, i) { var p = PINS[i % PINS.length]; return '<span class="dpin' + (i === cur ? ' cur' : '') + '" style="left:' + p[0] + '%;top:' + p[1] + '%">' + (i + 1) + '</span>'; }).join('') + '<span class="dleg">' + ic('route', 14) + ' ' + (stops.length ? stops.length + ' parada' + (stops.length > 1 ? 's' : '') + ' · ' + (2.1 * stops.length).toFixed(1).replace('.', ',') + ' km' : 'Sem rota') + '</span></div>';
}
function drvSim() {
  var lojas = ST.stores.filter(function (s) { return s.entrega.local.on && s.prods.length; }); if (!lojas.length) return;
  [0, 1].forEach(function (k) { var s = lojas[(Math.floor(Math.random() * lojas.length) + k) % lojas.length], b = s.entrega.local.bairros[k % s.entrega.local.bairros.length], p = s.prods.find(function (x) { return x.ativo !== false; }) || s.prods[0];
    var o = newOrderFrom(s, [{ pid: p.id, n: p.n, img: p.img, qtd: 1, preco: p.promo || p.preco, extra: 0, ops: [], obs: '' }], { nome: ['Marcos Vinícius', 'Aline Freitas', 'Joana Prado', 'Diego Lima'][Math.floor(Math.random() * 4)], tel: '(75) 9' + (8000 + k * 311) + '-' + (2000 + k * 777), entrega: { tipo: 'local', bairro: b.n, end: ['Rua do Sol, 14', 'Av. Brasil, 320', 'Travessa São José, 7'][k % 3], ref: ['Portão verde', 'Ao lado da padaria', 'Casa de esquina'][k % 3], tempo: b.tempo }, frete: b.taxa, pag: k ? 'dinheiro' : 'pix' });
    while (o.etapa < 3) advance(o); });
  save();
}
renderEntregador = function () {
  var D = UI.drv || (UI.drv = {}), tab = D.tab || 'rota', on = D.on !== false, stops = drvStops(), done = drvDone(), ganhos = done.reduce(function (a, o) { return a + fee(o); }, 0) + 4200;
  var cur = D.id ? ST.orders.find(function (o) { return o.id === D.id; }) : null;
  var head = '<header class="dh"><div class="dav">JM</div><div style="flex:1;min-width:0"><strong>João Motoca</strong><span>★ 4,9 · Honda CG 160 · PQX-2B41</span></div><button class="don' + (on ? ' on' : '') + '" data-act="drvon">' + ic('power', 16, 2.6) + (on ? 'Online' : 'Offline') + '</button></header>';
  var nav = '<nav class="dnav">' + [['rota', 'Rota', 'route', stops.length], ['feitas', 'Concluídas', 'check', done.length], ['ganhos', 'Ganhos', 'wallet', 0]].map(function (t) { return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-act="drvtab" data-v="' + t[0] + '">' + ic(t[2], 22) + t[1] + (t[3] ? '<b>' + t[3] + '</b>' : '') + '</button>'; }).join('') + '</nav>';
  var body = '';
  if (cur && D.step === 'ok') body = '<div class="dok"><div class="dokc">' + ic('check', 56, 3) + '</div><h2>Entrega confirmada!</h2><p>#' + cur.num + ' · ' + esc(cur.cliente.n) + '</p><div class="dfee">+ ' + brl(fee(cur)) + '</div><span class="mut2">adicionado aos seus ganhos de hoje</span><button class="dbtn" data-act="drvback">' + (stops.length ? 'Ir para a próxima parada' : 'Voltar para a rota') + '</button></div>';
  else if (cur && D.step === 'code') {
    var code = D.code || '', wrong = code.length === 4 && code !== cur.codigo;
    body = '<div class="dcode"><button class="dlink" data-act="drvback">' + ic('back', 18) + ' Voltar</button><div class="dcc">' + logoSVG(store(cur.storeId), 44) + '<div><strong>' + esc(cur.cliente.n) + '</strong><span>#' + cur.num + ' · ' + esc(cur.entrega.end) + '</span></div></div><h2>Código de entrega</h2><p>Peça ao cliente os 4 números que aparecem no link do pedido.</p><div class="dbox' + (wrong ? ' bad' : '') + '">' + [0, 1, 2, 3].map(function (i) { return '<span class="' + (i === code.length ? 'cur' : '') + '">' + (code[i] || '') + '</span>'; }).join('') + '</div><div class="dhint' + (wrong ? ' bad' : '') + '">' + (wrong ? 'Código não confere. Confira com o cliente.' : 'Na demonstração o código é ' + cur.codigo) + '</div>' + (cur.pag.status !== 'pago' ? '<div class="dcob">' + ic('cash', 18) + ' Receba ' + brl(cur.total) + ' em ' + esc(pagNome(cur.pag.metodo)) + (cur.pag.troco ? ' · troco para ' + brl(cur.pag.troco) : '') + '</div>' : '') + '<div class="dkeys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(function (k) { return k ? '<button data-act="key" data-v="' + k + '">' + k + '</button>' : '<span></span>'; }).join('') + '</div></div>';
  }
  else if (tab === 'rota') {
    if (!on) body = '<div class="dempty">' + ic('power', 44, 1.8) + '<h2>Você está offline</h2><p>Fique online para receber as entregas das lojas parceiras.</p><button class="dbtn" data-act="drvon">Ficar online</button></div>';
    else if (!stops.length) body = drvMap([], -1) + '<div class="dempty">' + ic('moto', 48, 1.6) + '<h2>Nenhuma entrega agora</h2><p>Quando uma loja marcar um pedido como “Saiu para entrega”, ele entra na sua rota aqui, na ordem certa.</p><button class="dbtn" data-act="drvsim">' + ic('bolt', 18) + ' Simular 2 entregas</button></div>';
    else {
      var nx = stops[0], ns = store(nx.storeId), ne = nx.entrega;
      body = drvMap(stops, 0) + '<div class="dsheet"><div class="dgrab"></div><div class="dsum"><span><b>' + stops.length + '</b> parada' + (stops.length > 1 ? 's' : '') + '</span><span><b>' + brl(stops.reduce(function (a, o) { return a + fee(o); }, 0)) + '</b> na rota</span><span><b>~' + (stops.length * 12) + ' min</b></span></div>' +
        '<div class="dnext"><div class="dtag">Próxima parada · 1</div><div class="dcc">' + logoSVG(ns, 40) + '<div><strong>' + esc(nx.cliente.n) + '</strong><span>' + esc(ns.nome) + ' · #' + nx.num + '</span></div><span class="dfee2">+' + brl(fee(nx)) + '</span></div><div class="daddr">' + ic('pin', 20) + '<div><b>' + esc(ne.end) + '</b><span>' + esc(ne.bairro) + ' · ' + esc(ns.cidade) + '</span>' + (ne.ref ? '<em>Referência: ' + esc(ne.ref) + '</em>' : '') + '</div></div>' + (nx.pag.status === 'pago' ? '<div class="dpay ok">' + ic('check', 16, 3) + ' Já pago pelo app · não cobrar</div>' : '<div class="dpay">' + ic('cash', 16) + ' Cobrar ' + brl(nx.total) + ' · ' + esc(pagNome(nx.pag.metodo)) + (nx.pag.troco ? ' · troco p/ ' + brl(nx.pag.troco) : '') + '</div>') +
        '<div class="dacts"><a href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(ne.end + ', ' + ns.cidade) + '" target="_blank" rel="noopener">' + ic('nav', 20) + 'Maps</a><a href="https://waze.com/ul?q=' + encodeURIComponent(ne.end + ', ' + ns.cidade) + '&navigate=yes" target="_blank" rel="noopener">' + ic('route', 20) + 'Waze</a><button data-act="copy" data-v="' + esc(nx.cliente.tel) + '">' + ic('phone', 20) + 'Ligar</button><button data-act="wa">' + waIcon(20) + 'WhatsApp</button></div>' +
        (D.started ? '<button class="dbtn" data-act="drvgo" data-id="' + nx.id + '">Cheguei · confirmar com código</button>' : '<button class="dbtn" data-act="drvstart">' + ic('nav', 18) + ' Iniciar rota</button>') + '</div>' +
        (stops.length > 1 ? '<div class="dtag" style="margin:14px 2px 8px">Depois</div>' + stops.slice(1).map(function (o, i) { var s2 = store(o.storeId); return '<div class="drow"><span class="dn">' + (i + 2) + '</span><div style="flex:1;min-width:0"><strong>' + esc(o.cliente.n) + '</strong><span>' + esc(o.entrega.end) + ' · ' + esc(o.entrega.bairro) + '</span><span>' + esc(s2.nome) + ' · ' + (o.pag.status === 'pago' ? 'pago' : 'cobrar ' + brl(o.total)) + '</span></div><b>+' + brl(fee(o)) + '</b></div>'; }).join('') : '') + '</div>';
    }
  }
  else if (tab === 'feitas') body = '<div class="dpad"><h2 class="dh2">Concluídas</h2>' + (done.length ? done.map(function (o) { var s2 = store(o.storeId); return '<div class="drow"><span class="dn ok">' + ic('check', 14, 3) + '</span><div style="flex:1;min-width:0"><strong>' + esc(o.cliente.n) + '</strong><span>' + esc(o.entrega.end) + ' · ' + esc(o.entrega.bairro) + '</span><span>' + esc(s2.nome) + ' · ' + hhmm(o.hist[o.hist.length - 1].t) + '</span></div><b>+' + brl(fee(o)) + '</b></div>'; }).join('') : '<div class="dempty" style="margin-top:0">' + ic('check', 40, 1.8) + '<p>As entregas confirmadas com código aparecem aqui.</p></div>') + '</div>';
  else {
    var wk = [3800, 6200, 5100, 7400, 9300, 11800, ganhos], mx = Math.max.apply(null, wk);
    body = '<div class="dpad"><div class="dearn"><span>Ganhos de hoje</span><b>' + brl(ganhos) + '</b><div class="dk"><span><b>' + (done.length + 7) + '</b> entregas</span><span><b>' + ((done.length + 7) * 2.3).toFixed(1).replace('.', ',') + '</b> km</span><span><b>5h12</b> online</span></div></div><h2 class="dh2">Esta semana</h2><div class="dbars">' + wk.map(function (v, i) { return '<div><i style="height:' + Math.round(v / mx * 100) + '%"' + (i === 6 ? ' class="hj"' : '') + '></i><span>' + ['Sex', 'Sáb', 'Dom', 'Seg', 'Ter', 'Qua', 'Hoje'][i] + '</span></div>'; }).join('') + '</div><div class="drow"><span class="dn">' + ic('wallet', 14) + '</span><div style="flex:1"><strong>Saldo para sacar</strong><span>Cai na sua chave Pix na hora</span></div><b>' + brl(ganhos + 18650) + '</b></div><button class="dbtn" data-act="drvsaque">Sacar via Pix</button><p class="mut2" style="text-align:center">Valores simulados. No app real, cada loja define quanto paga por entrega.</p></div>';
  }
  return '<div class="dapp"><div class="dphone">' + head + '<main class="dmain">' + body + '</main>' + (cur && D.step ? '' : nav) + '</div></div>';
};
VIEWS.entregador = function () { return renderEntregador(); };

/* ---------- ações e campos novos ---------- */
function DV() { return UI.drv || (UI.drv = {}); }
Object.assign(ACT, {
  galgo: function (d) { var p = store(UI.sheet.sid).prods.find(function (x) { return x.id === UI.sheet.pid; }), n = pImgs(p).length; UI.sheet.gi = (+d.v + n) % n; },
  tf: function (d) { UI.tf = d.v; },
  pf: function (d) { UI.pf = d.v; },
  settpl: function (d) { var s = store(), q = palOf(TPL[d.v]); s.template = d.v; s.pal = { p: q.p, a: q.a, bg: q.bg, tx: q.tx }; save(); toast('Modelo ' + TPL[d.v].nome + ' com a paleta ' + q.n + '. Mude as cores à vontade.'); },
  wseg: function (d) { var w = UI.wiz, s = SEGS.find(function (x) { return x.id === d.v; }); w.seg = d.v; w.tpl = s.tpl; w.pal = palIdx(s.pal); w.palObj = null; w.tall = false; },
  wpal: function (d) { UI.wiz.pal = +d.v; UI.wiz.palObj = null; },
  wtpl: function (d) { var t = TPL[d.v]; UI.wiz.tpl = d.v; if (typeof t.pal === 'string') { UI.wiz.pal = palIdx(t.pal); UI.wiz.palObj = null; } else { UI.wiz.pal = 0; UI.wiz.palObj = t.pal; } },
  wtall: function () { UI.wiz.tall = !UI.wiz.tall; },
  wcity: function (d) { UI.wiz.cidade = d.v; UI.wiz.cq = ''; },
  wcityedit: function () { UI.wiz.cq = UI.wiz.cidade.split('/')[0] || ' '; },
  wnext: function () { var w = UI.wiz; w.i = Math.min(w.i + 1, wizSteps(w).length - 1); window.scrollTo(0, 0); },
  pickimg: function (d) { var p = UI.edit; p.imgs = p.imgs || (p.img ? [p.img] : []); if (p.imgs.indexOf(d.v) < 0 && p.imgs.length < 8) p.imgs.push(d.v); p.img = p.imgs[0]; },
  imgdel: function (d) { var p = UI.edit; p.imgs.splice(+d.v, 1); p.img = p.imgs[0] || ''; },
  imgcap: function (d) { var p = UI.edit, x = p.imgs.splice(+d.v, 1)[0]; p.imgs.unshift(x); p.img = x; },
  drvon: function () { DV().on = DV().on === false; toast(DV().on === false ? 'Você está offline' : 'Você está online'); },
  drvtab: function (d) { DV().tab = d.v; DV().step = null; DV().id = null; window.scrollTo(0, 0); },
  drvsim: function () { drvSim(); DV().started = false; toast('2 entregas entraram na sua rota'); },
  drvstart: function () { DV().started = true; toast('Rota iniciada · o cliente vê você a caminho'); },
  drvgo: function (d) { DV().id = d.id; DV().step = 'code'; DV().code = ''; window.scrollTo(0, 0); },
  drvback: function () { DV().id = null; DV().step = null; DV().code = ''; },
  drvsaque: function () { toast('Saque enviado para a sua chave Pix (simulação)'); },
  key: function (d) { var dv = DV(), o = ST.orders.find(function (x) { return x.id === dv.id; }); if (!o) return; if (d.v === '⌫') { dv.code = (dv.code || '').slice(0, -1); return; } if ((dv.code || '').length >= 4) dv.code = ''; dv.code = (dv.code || '') + d.v; if (dv.code === o.codigo) { if (o.pag.status !== 'pago') o.pag.status = 'pago'; advance(o); dv.step = 'ok'; save(); } }
});
var _saveprod = ACT.saveprod;
ACT.saveprod = function () { var p = UI.edit; if (p.imgs) { p.imgs = p.imgs.filter(Boolean); p.img = p.imgs[0] || p.img; } return _saveprod(); };
LIVE['wiz.cq'] = 1; LIVE['wiz.sq'] = 1; LIVE.pq = 1; LIVE.cq = 1;
var _setIn = setIn;
setIn = function (k, v, c) { if (k === 'pq') { UI.pq = v; render(); return; } if (k === 'cq') { UI.cq = v; render(); return; } return _setIn(k, v, c); };

/* depois de cada desenho, mantém a foto da galeria na posição certa */
var _render = render;
render = function () { _render(); var t = document.getElementById('gtrack'); if (t && UI.sheet) t.scrollLeft = (UI.sheet.gi || 0) * t.clientWidth; };
render();
