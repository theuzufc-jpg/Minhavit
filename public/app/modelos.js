/* MINHAVIT · modelos: 566 para vitrine (cara de site de loja, sem nada de comida) e 566 para cardápio (só comida e bebida).
   Cada modelo é uma combinação única de: layout, estilo dos cartões, fontes, cantos, paleta própria (nenhuma repete)
   e detalhes de site (cabeçalho, botões, formato das fotos, títulos, enfeite dos títulos, fundo, cartões e preço).
   Os modelos antigos continuam funcionando nas lojas que já usam, mas os que não servem para o tipo saem da lista. */
(function () {
  if (typeof TPL === 'undefined') return;
  var ALVO = 566;

  /* ---------- cores ---------- */
  function hsl(h, s, l) { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l), f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); }; return '#' + [f(0), f(8), f(4)].map(function (x) { return Math.round(x * 255).toString(16).padStart(2, '0'); }).join('').toUpperCase(); }
  function lum(hex) { var n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function contr(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function cor(h) { var N = [[8, 'Vermelho'], [18, 'Coral'], [30, 'Laranja'], [40, 'Âmbar'], [50, 'Mostarda'], [62, 'Limão'], [80, 'Oliva'], [110, 'Folha'], [140, 'Verde'], [160, 'Jade'], [175, 'Menta'], [188, 'Turquesa'], [200, 'Petróleo'], [212, 'Céu'], [228, 'Azul'], [245, 'Anil'], [262, 'Lavanda'], [278, 'Violeta'], [292, 'Uva'], [308, 'Ameixa'], [322, 'Magenta'], [336, 'Rosa'], [350, 'Framboesa'], [361, 'Vermelho']]; h = ((h % 360) + 360) % 360; for (var i = 0; i < N.length; i++) if (h < N[i][0]) return N[i][1]; return 'Vermelho'; }
  var MODO = { claro: 'claro', creme: 'creme', escuro: 'noite', vivo: 'vivo', pastel: 'suave' };
  function paleta(h, modo, k) {
    var s = 62 + (k * 7) % 26, p, bg, tx, a;
    if (modo === 'escuro') { bg = hsl(h, 14 + k % 10, 7 + k % 5); tx = hsl(h, 12, 94); p = hsl(h, s, 58); var L = 58; while (contr(p, bg) < 4.6 && L < 80) { L += 3; p = hsl(h, s, L); } a = hsl(h + 40 + (k % 5) * 25, 70, 62); }
    else {
      bg = modo === 'creme' ? hsl(38 + k % 14, 40, 95) : modo === 'vivo' ? hsl(h, 70, 95) : modo === 'pastel' ? hsl(h + 20, 45, 96) : hsl(h, 18, 98.5);
      tx = hsl(h, 24, 11); var L2 = 44; p = hsl(h, s, L2); while (contr(p, bg) < 4.6 && L2 > 16) { L2 -= 3; p = hsl(h, s, L2); }
      a = hsl(h + 150 + (k % 4) * 30, 72, modo === 'vivo' ? 50 : 56);
    }
    return { n: cor(h) + ' ' + MODO[modo], p: p, a: a, bg: bg, tx: tx };
  }

  /* ---------- o que cada tipo usa ---------- */
  var COMIDA_RX = /a[çc]a[ií]|lanch|card[aá]pio|delivery|hamb|pizz|comida|marmit|sorvet|bebida|adega|food|restaurante|cozinha|prato|chopp|burger|sushi|doceria|confeit/i;
  var COMIDA_IMG = /img\/(bb|vo|fp|de|ge|li|na|wo)-/;
  function serve(d) {
    if (d.tipo === 'comida') return true;
    if (['app', 'lista', 'stories', 'limpo'].indexOf(d.base) >= 0) return false;
    if (COMIDA_IMG.test(d.img || '') || COMIDA_RX.test((d.nome || '') + ' ' + (d.desc || ''))) return false;
    return true;
  }
  var I = function (k) { return typeof ingPhoto === 'function' ? ingPhoto(k, 640) : ''; };
  var CATS = {
    produtos: {
      moda: { t: 'Moda', img: ['img/am-henley.jpg', 'img/am-trench.jpg', 'img/am-couro.jpg', 'img/am-mangalonga.jpg', 'img/am-sarja.jpg', 'img/am-ombro.jpg', 'img/am-dry.jpg', 'img/am-cortavento.jpg', 'img/am-bekind.jpg', I('vestido'), I('jaqueta-jeans'), I('arara-roupas'), I('moletom'), I('calca-jeans')], nomes: 'Closet|Ateliê|Passarela|Linho|Alfaiataria|Arara|Provador|Costura|Tecido|Algodão|Seda|Veludo|Malha|Cetim|Bordado|Renda|Coleção|Estação|Vitrine|Armário|Tricô|Jeans|Trama|Corte', bases: ['marca', 'editorial', 'colecao', 'street', 'minimo', 'boutique', 'revista', 'vitrine', 'atelie'], fonts: ['pf', 'dm', 'cor', 'fra', 'arc', 'sg', 'bb', 'ou', 'man'] },
      beleza: { t: 'Beleza', img: [I('batom'), I('perfume'), I('creme-hidratante'), I('serum'), I('esmalte'), I('pinceis'), I('kit-maquiagem'), I('paleta-sombra'), I('sabonete'), I('shampoo'), I('locao')], nomes: 'Glow|Essência|Pétala|Brilho|Viço|Aroma|Pele|Toque|Blush|Rubor|Orvalho|Bálsamo|Seiva|Óleo|Pó|Gloss|Matiz|Cuidado|Ritual|Flor', bases: ['marca', 'editorial', 'minimo', 'boutique', 'luxo', 'atelie', 'joalheria', 'vitrine', 'colecao'], fonts: ['pf', 'dm', 'cor', 'fra', 'ou', 'man', 'jak'] },
      acess: { t: 'Acessórios', img: ['img/lu-solitario.jpg', 'img/lu-alianca.jpg', 'img/lu-argola.jpg', 'img/lu-pulseira.jpg', I('bolsa'), I('bolsa-couro'), I('oculos-sol'), I('relogio'), I('bone')], nomes: 'Joia|Quilate|Ouro|Prata|Brilhante|Pérola|Elo|Argola|Pingente|Relicário|Lapidado|Banho|Cristal|Safira|Topázio|Ônix|Esmeralda|Rubi|Ametista|Charme', bases: ['joalheria', 'atelie', 'luxo', 'marca', 'minimo', 'editorial', 'boutique', 'colecao'], fonts: ['pf', 'cor', 'dm', 'fra', 'man'] },
      infantil: { t: 'Infantil e bebê', img: [I('brinquedo-pelucia'), I('tenis-colorido'), I('camiseta-branca'), I('cupcake'), I('pirulito')], nomes: 'Pimpolho|Ninho|Bercinho|Arco-íris|Balão|Cirandinha|Pião|Carrossel|Fofura|Nuvem|Estrelinha|Ursinho|Tesouro|Algodão|Joaninha|Pipa|Gira|Bolha|Docinho|Sementinha', bases: ['vitrine', 'mercado', 'colecao', 'marca', 'boutique', 'revista'], fonts: ['bl', 'ou', 'pc', 'jak', 'sg'] },
      fitness: { t: 'Fitness e esporte', img: [I('tenis'), I('tenis-colorido'), I('smartwatch'), I('moletom'), I('agua-sem-gas'), I('bone')], nomes: 'Pulso|Treino|Fôlego|Arena|Pódio|Ritmo|Força|Garra|Impulso|Meta|Série|Largada|Raia|Sprint|Corrida|Atleta|Equilíbrio|Vigor|Energia|Foco', bases: ['street', 'colecao', 'marca', 'revista', 'mercado', 'vitrine', 'minimo'], fonts: ['bb', 'arc', 'sg', 'ou', 'jak'] },
      pet: { t: 'Pet', img: [I('racao'), I('comedouro'), I('guia-coleira'), I('coleira'), I('brinquedo-pelucia'), I('brinquedo-osso'), I('petisco'), I('cama-pet'), I('cama-gato'), I('arranhador')], nomes: 'Patinha|Focinho|Bigode|Rabicho|Latido|Miado|Petisco|Ossinho|Coleira|Mascote|Faro|Pelúcia|Caminha|Peludo|Amigo|Quintal|Bichano|Totó|Farejo|Lambida', bases: ['mercado', 'vitrine', 'colecao', 'marca', 'revista', 'boutique'], fonts: ['bl', 'ou', 'jak', 'sg', 'arc'] },
      tech: { t: 'Tech e celular', img: [I('fone'), I('fone-preto'), I('celular'), I('celular-mao'), I('caixa-som'), I('smartwatch'), I('notebook'), I('mouse'), I('teclado'), I('controle-game'), I('camera'), I('tablet'), I('carregador')], nomes: 'Pixel|Byte|Conecta|Sinal|Watt|Giga|Turbo|Plug|Circuito|Mega|Nuvem|Teclado|Onda|Bluetooth|Chip|Tela|Bateria|Lente|Volt|Rede', bases: ['street', 'mercado', 'minimo', 'colecao', 'marca', 'vitrine', 'revista'], fonts: ['sg', 'arc', 'ou', 'bb', 'jak', 'man'] },
      festa: { t: 'Festas e presentes', img: [I('caneca'), I('vela'), I('difusor'), I('perfume'), I('macaron'), I('cupcake'), I('bombom'), I('almofada')], nomes: 'Laço|Confete|Surpresa|Mimo|Embrulho|Brinde|Festança|Serpentina|Lembrança|Presente|Cartão|Carinho|Celebra|Brinde|Balão|Fita|Caixinha|Afeto|Sorriso|Encanto', bases: ['vitrine', 'mercado', 'colecao', 'marca', 'boutique', 'revista', 'editorial'], fonts: ['pc', 'bl', 'ou', 'dm', 'fra', 'jak'] },
      artesanato: { t: 'Artesanato', img: [I('caneca-artesanal'), I('vela'), I('almofada'), I('vaso-planta'), I('luminaria'), I('toalhas')], nomes: 'Feito à Mão|Agulha|Barro|Ponto|Novelo|Retalho|Ateliê|Oficina|Linha|Bastidor|Cerâmica|Palha|Trançado|Madeira|Fio|Crochê|Bordado|Argila|Tear|Cesto', bases: ['atelie', 'editorial', 'boutique', 'marca', 'colecao', 'minimo', 'vitrine'], fonts: ['fra', 'cor', 'dm', 'pf', 'ou', 'man'] },
      casa: { t: 'Casa e decoração', img: [I('almofada'), I('almofadas'), I('vaso-planta'), I('caneca'), I('toalhas'), I('luminaria'), I('panela'), I('pratos'), I('jogo-cama'), I('difusor')], nomes: 'Lar|Varanda|Morada|Aconchego|Recanto|Sala|Jardim|Quintal|Telhado|Janela|Ninho|Abrigo|Cantinho|Raiz|Pátio|Terraço|Alpendre|Moradia|Estar|Casa Nova', bases: ['editorial', 'minimo', 'colecao', 'marca', 'boutique', 'mercado', 'vitrine', 'atelie', 'revista'], fonts: ['fra', 'dm', 'cor', 'man', 'ou', 'jak', 'sg'] },
      fe: { t: 'Fé e livros', img: [I('vela'), I('caneca'), I('luminaria'), I('almofada')], nomes: 'Graça|Aliança|Promessa|Fé|Esperança|Caminho|Luz|Paz|Benção|Semente|Oliveira|Videira|Farol|Rocha|Refúgio|Manancial|Jordão|Sião|Salmo|Louvor', bases: ['editorial', 'marca', 'minimo', 'boutique', 'colecao', 'atelie', 'vitrine'], fonts: ['pf', 'fra', 'cor', 'dm', 'man', 'ou'] }
    },
    comida: {
      lanches: { t: 'Lanches e pizza', img: ['img/bb-banner.jpg', 'img/bb-classico.jpg', 'img/bb-duplo.jpg', 'img/bb-fritas.jpg', 'img/fp-banner.jpg', 'img/fp-marguerita.jpg', I('hamburguer'), I('pizza'), I('cachorro-quente'), I('pastel'), I('coxinha'), I('batata-frita'), I('sanduiche')], nomes: 'Brasa|Chapa|Fornalha|Smash|Lenha|Grelha|Forno|Fatia|Mussarela|Calabresa|Cheddar|Bacon|Crocante|Esquina|Parada|Garagem|Tostado|Rodízio|Lanchão|Pão Quente', bases: ['app', 'balcao', 'gourmet', 'pop', 'combo', 'noturno', 'cardapio', 'lista', 'revista', 'mercado'], fonts: ['bb', 'arc', 'sg', 'ou', 'bl', 'jak'] },
      oriental: { t: 'Japonês e oriental', img: ['img/wo-sushi.jpg', 'img/wo-legumes.jpg', I('sushi'), I('salmao'), I('salmao-grelhado'), I('camarao'), I('shoyu')], nomes: 'Sakura|Bambu|Nori|Wasabi|Hashi|Gengibre|Lótus|Koi|Tatame|Lanterna|Shoyu|Tempurá|Sashimi|Temaki|Yakisoba|Missô|Gergelim|Matcha|Hosomaki|Uramaki', bases: ['revista', 'noturno', 'gourmet', 'app', 'lista', 'bistro', 'balcao', 'stories'], fonts: ['sg', 'ou', 'man', 'dm', 'arc'] },
      acai: { t: 'Açaí e sorvete', img: ['img/ge-sundae.jpg', 'img/ge-iogurte.jpg', I('acai'), I('acai-morango'), I('acai-banana'), I('sorvete-morango'), I('sorvete-chocolate'), I('milkshake-chocolate')], nomes: 'Tigela|Copão|Paçoca|Granola|Leite Ninho|Morango|Cupuaçu|Guaraná|Frutal|Gelato|Picolé|Casquinha|Sundae|Cremoso|Geladinho|Polpa|Roxinho|Tropical|Amazônia|Pomar', bases: ['pop', 'app', 'stories', 'combo', 'cardapio', 'mercado', 'balcao', 'lista'], fonts: ['bl', 'pc', 'ou', 'sg', 'jak'] },
      comida: { t: 'Comida', img: ['img/vo-frango1.jpg', 'img/vo-colorido.jpg', 'img/na-carbonara.jpg', 'img/wo-legumes.jpg', I('frango-assado'), I('picanha'), I('churrasco'), I('costela'), I('salada'), I('almondega'), I('carne-moida')], nomes: 'Panela|Tempero|Caldeirão|Fogão a Lenha|Quentinha|Sabor|Prato Feito|Mesa Posta|Cozinha|Almoço|Feijoada|Moqueca|Vatapá|Tropeiro|Baião|Buchada|Sertão|Roça|Quintal|Engenho', bases: ['cardapio', 'bistro', 'lista', 'app', 'balcao', 'mercado', 'revista', 'gourmet', 'noturno'], fonts: ['fra', 'dm', 'ou', 'jak', 'arc', 'bl'] },
      doces: { t: 'Doces e bolos', img: ['img/de-charlotte.jpg', 'img/de-macarons.jpg', 'img/de-panqueca.jpg', 'img/de-sonho.jpg', I('bolo-chocolate'), I('fatia-bolo'), I('cupcake'), I('donut'), I('brownie'), I('pudim'), I('cheesecake'), I('brigadeiro')], nomes: 'Confeito|Cobertura|Glacê|Granulado|Brigadeiro|Bem-casado|Pão de Mel|Merengue|Ganache|Calda|Docinho|Fondant|Chantilly|Biscoito|Rocambole|Quindim|Cocada|Pé de Moleque|Doce de Leite|Bombom', bases: ['cardapio', 'stories', 'pop', 'bistro', 'mercado', 'app', 'lista', 'revista'], fonts: ['pc', 'dm', 'fra', 'bl', 'ou', 'pf'] },
      bebidas: { t: 'Bebidas e adega', img: [I('cerveja-long-neck'), I('chopp'), I('vinho-tinto'), I('caipirinha'), I('suco-laranja'), I('drink-laranja'), I('mojito'), I('espumante'), I('whisky')], nomes: 'Gelada|Brinde|Adega|Rolha|Taça|Tonel|Barril|Garrafa|Malte|Lúpulo|Cevada|Gole|Saideira|Happy Hour|Balcão|Esquina|Copo Sujo|Engarrafado|Safra|Destilaria', bases: ['noturno', 'revista', 'app', 'lista', 'mercado', 'gourmet', 'balcao'], fonts: ['bb', 'dm', 'sg', 'arc', 'ou'] },
      cafe: { t: 'Café e padaria', img: [I('cafe'), I('cappuccino'), I('croissant'), I('pao-de-queijo'), I('pao-frances'), I('cesta-paes'), I('expresso'), I('cafe-gelado'), I('waffle')], nomes: 'Grão|Torra|Coado|Expresso|Fornada|Massa Mãe|Fermento|Broa|Rosca|Café com Leite|Bule|Xícara|Moenda|Coador|Padoca|Manhã|Desjejum|Cuscuz|Tapioca|Bolo de Milho', bases: ['bistro', 'cardapio', 'stories', 'lista', 'revista', 'app', 'mercado'], fonts: ['fra', 'dm', 'cor', 'man', 'ou', 'pc'] },
      saudavel: { t: 'Fit e natural', img: ['img/wo-legumes.jpg', 'img/vo-colorido.jpg', I('salada'), I('abacate'), I('suco-verde'), I('brocolis'), I('frutas-vermelhas')], nomes: 'Verde|Raiz|Broto|Horta|Semente|Folha|Colheita|Natural|Leveza|Equilíbrio|Integral|Pomar|Grão|Orgânico|Detox|Vitalidade|Fibra|Frescor|Sabor da Terra|Quinoa', bases: ['lista', 'app', 'cardapio', 'revista', 'mercado', 'stories', 'bistro'], fonts: ['ou', 'sg', 'man', 'fra', 'jak'] }
    }
  };
  function hsh(s) { var h = 2166136261; for (var q = 0; q < s.length; q++) { h ^= s.charCodeAt(q); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 16; return (h >>> 0); }
  var ADJ = ['Nobre', 'Solar', 'Urbano', 'Clássico', 'Moderno', 'Puro', 'Leve', 'Prime', 'Aurora', 'Brisa', 'Lume', 'Norte', 'Sul', 'Mar', 'Areia', 'Serra', 'Ouro', 'Bossa', 'Real', 'Viva', 'Cais', 'Sol', 'Lua', 'Rio', 'Vale', 'Mata', 'Campo', 'Ilha', 'Praia', 'Baía', 'Centro', 'Vila', 'Mais', 'Novo', 'Raro', 'Fino', 'Doce', 'Forte', 'Livre', 'Bela'];

  /* detalhes de site (classes extras no .sf) */
  var X = {
    h: [['', 'cabeçalho claro'], ['xh-solid', 'cabeçalho na cor da marca'], ['xh-dark', 'cabeçalho escuro'], ['xh-line', 'cabeçalho com faixa']],
    b: [['', 'botões padrão'], ['xb-pill', 'botões redondos'], ['xb-sq', 'botões retos'], ['xb-out', 'botões contornados']],
    i: [['', 'fotos padrão'], ['xi-sq', 'fotos quadradas'], ['xi-pt', 'fotos em retrato'], ['xi-ls', 'fotos deitadas']],
    t: [['', 'títulos normais'], ['xt-up', 'títulos em caixa alta'], ['xt-it', 'títulos em itálico'], ['xt-lg', 'títulos grandes']],
    k: [['', ''], ['xk-bar', 'título sublinhado'], ['xk-dot', 'título com ponto']],
    g: [['', 'fundo liso'], ['xg-dots', 'fundo pontilhado'], ['xg-grad', 'fundo em degradê'], ['xg-paper', 'fundo de papel']],
    c: [['', ''], ['xc-frame', 'cartões com moldura'], ['xc-float', 'cartões flutuando']],
    p: [['', ''], ['xp-acc', 'preço em destaque'], ['xp-tag', 'preço em etiqueta']]
  };
  var BDESC = { marca: 'Site de marca', editorial: 'Editorial de revista', colecao: 'Coleção com carrossel', street: 'Street, impacto', minimo: 'Mínimo e espaçoso', boutique: 'Boutique com mosaico', revista: 'Revista com foto grande', vitrine: 'Vitrine em grade', luxo: 'Luxo, serifa fina', mercado: 'Loja de ofertas', atelie: 'Ateliê com história', joalheria: 'Joalheria com selos e contador', app: 'Estilo app de delivery', balcao: 'Balcão rápido', gourmet: 'Gourmet escuro', pop: 'Pop colorido', combo: 'Combo do dia em destaque', cardapio: 'Cardápio clássico', noturno: 'Noturno com foto', bistro: 'Bistrô impresso', lista: 'Lista rápida', stories: 'Perfil com destaques' };
  var CS_COMUM = ['', 'plano', 'sombra', 'borda', 'cor', 'vidro'], CS_APP = ['apclaro', 'apnoite', 'apvivo'];
  var HUES = { produtos: null, comida: [0, 6, 12, 18, 24, 30, 36, 42, 48, 96, 120, 140, 160, 280, 290, 300, 330, 340, 350, 20, 28, 210, 190] };

  /* ---------- quais ficam e quais entram ---------- */
  var sigs = {}, nomes = {};
  function sig(d) { var q = typeof palOf === 'function' ? palOf(d) : d.pal; return [d.tipo, d.base, d.cs || '', d.fh || '', d.fb || '', d.r || '', (q && q.p) || '', (q && q.bg) || '', d.x || ''].join('|'); }
  var vis = { comida: [], produtos: [] };
  Object.keys(TPL).forEach(function (k) {
    var d = TPL[k]; if (!d || !vis[d.tipo]) return;
    var g = sig(d);
    if (!serve(d) || sigs[g]) { d.hide = true; return; }
    sigs[g] = 1; nomes[d.tipo + '|' + d.nome] = 1; vis[d.tipo].push(k);
  });
  /* cardápio: modelos antigos das categorias genéricas que sobram ficam, mas no máximo o alvo */
  ['comida', 'produtos'].forEach(function (tipo) {
    var falta = ALVO - vis[tipo].length;
    if (falta < 0) { vis[tipo].slice(ALVO).forEach(function (k) { TPL[k].hide = true; }); vis[tipo] = vis[tipo].slice(0, ALVO); return; }
    var C = CATS[tipo], cats = Object.keys(C), cont = {};
    cats.forEach(function (c) { cont[c] = vis[tipo].filter(function (k) { return TPL[k].cat === c; }).length; });
    var n = 0, guard = 0;
    while (falta > 0 && guard < 20000) {
      guard++;
      /* a categoria com menos modelos recebe o próximo */
      var c = cats.slice().sort(function (a, b) { return cont[a] - cont[b] || cats.indexOf(a) - cats.indexOf(b); })[0], P = C[c], i = cont[c], j = n++;
      var base = P.bases[(i + j) % P.bases.length];
      var cs = base === 'app' ? CS_APP[(i + (j >> 1)) % 3] : CS_COMUM[(i * 5 + j) % CS_COMUM.length];
      var modos = base === 'gourmet' || base === 'noturno' ? ['escuro', 'escuro', 'creme'] : cs === 'apnoite' ? ['escuro'] : tipo === 'comida' ? ['claro', 'creme', 'vivo', 'escuro', 'claro', 'pastel'] : ['claro', 'creme', 'claro', 'escuro', 'pastel', 'vivo', 'claro'];
      var modo = modos[(i + (j >> 2)) % modos.length];
      if (cs === 'vidro' && modo === 'escuro') cs = 'sombra';
      var hs = HUES[tipo], h = hs ? hs[(i * 7 + j) % hs.length] + (j % 5) * 2 : Math.round((i * 137.508 + cats.indexOf(c) * 31 + j * 3) % 360);
      var pal = paleta(h, modo, i + j);
      var fh = P.fonts[(i * 3 + (j % 7)) % P.fonts.length], fb = ['jak', 'man', 'ou', 'sg', 'arc'][(i + j) % 5];
      if (fh === 'pc' || fh === 'bb') fb = ['ou', 'jak', 'man'][(i + j) % 3];
      var r = ['', 'p', 'q', 'r'][(i + (j >> 3)) % 4];
      var xs = [], dsc = [];
      ['h', 'b', 'i', 't', 'k', 'g', 'c', 'p'].forEach(function (dim, di) {
        var L = X[dim]; if (dim === 'i' && tipo === 'comida') L = L.slice(0, 2);
        var o = L[hsh(tipo + c + i + '|' + j + dim) % L.length]; if (o[0]) { xs.push(o[0]); if (o[1]) dsc.push(o[1]); }
      });
      var d = { nome: '', base: base, cat: c, tipo: tipo, desc: '', fh: fh, fb: fb, r: r, cs: cs, pal: pal, img: P.img[(i + j) % P.img.length] || P.img[0], icn: tipo === 'comida' ? 'panela' : 'sacola', x: xs.join(' '), gen: 1 };
      var g = sig(d); if (sigs[g]) continue;
      var nm = '', w = P.nomes.split('|'), t = 0;
      do { nm = w[(i + t) % w.length] + ' ' + ADJ[(i * 3 + j + t * 7) % ADJ.length]; t++; } while (nomes[tipo + '|' + nm] && t < 400);
      if (nomes[tipo + '|' + nm]) continue;
      nomes[tipo + '|' + nm] = 1; sigs[g] = 1;
      d.nome = nm;
      d.desc = BDESC[base] + ': ' + (dsc.slice(0, 4).join(', ') || 'visual limpo') + '. Paleta ' + pal.n.toLowerCase() + '.';
      var key = 'm' + (tipo === 'comida' ? 'c' : 'v') + '-' + c + '-' + (i + 1);
      while (TPL[key]) key += 'x';
      TPL[key] = d; vis[tipo].push(key); cont[c]++; falta--;
    }
  });
  /* ---------- layouts novos (estilos.js): entram primeiro na lista, cada um com várias variações ---------- */
  var NB = {
    produtos: [
      { b: 'classica', n: 44, cats: ['acess', 'beleza', 'moda', 'casa', 'festa', 'fe'], fh: ['pf', 'cor', 'dm', 'fra'], d: 'Joalheria clássica: capa com foto, selos, categorias em círculo e botão dourado' },
      { b: 'noite', n: 36, cats: ['acess', 'beleza', 'moda', 'tech'], fh: ['cor', 'pf', 'dm', 'arc'], d: 'Noite: fundo escuro, palavra gigante na capa e peça em destaque' },
      { b: 'drop', n: 40, cats: ['moda', 'fitness', 'tech', 'festa'], fh: ['bb', 'arc', 'sg'], d: 'Drop streetwear: nome gigante, faixa correndo e contador do próximo lançamento' },
      { b: 'clean', n: 50, cats: ['moda', 'beleza', 'casa', 'infantil', 'pet', 'fitness', 'artesanato', 'festa'], fh: ['jak', 'man', 'arc', 'sg', 'ou'], d: 'Loja limpa: capa grande, categorias em cartão de foto e seleção da estação' }
    ],
    comida: [
      { b: 'escuro', n: 46, cats: ['lanches', 'oriental', 'comida', 'bebidas', 'cafe'], fh: ['bb', 'arc', 'ou', 'sg'], d: 'Delivery escuro: banner com chamada, categorias em bolinha, mais pedidos com selo e cupom em destaque' },
      { b: 'doce', n: 42, cats: ['doces', 'acai', 'cafe', 'bebidas'], fh: ['pc', 'bl', 'ou'], d: 'Doce e divertido: capa com calda escorrendo, combos, ofertas por tempo limitado e fidelidade' },
      { b: 'vidro', n: 34, cats: ['lanches', 'comida', 'oriental', 'bebidas'], fh: ['ou', 'sg', 'jak', 'arc'], d: 'Vidro escuro: foto desfocada no fundo e cartões de vidro' },
      { b: 'impresso', n: 40, cats: ['comida', 'lanches', 'oriental', 'saudavel', 'cafe', 'acai'], fh: ['bl', 'arc', 'ou', 'bb', 'dm'], d: 'Cardápio impresso: quadro escuro, pratos redondos e preço em etiqueta' }
    ]
  };
  function palNova(b, h, k) {
    var s = 60 + (k * 11) % 30;
    if (b === 'classica') { var bg = hsl(30 + k % 20, 38, 96), tx = hsl(25, 30, 12), a = hsl(h, 55, 40), L = 40; while (contr(a, '#FFFFFF') < 4.6 && L > 18) { L -= 3; a = hsl(h, 55, L); } return { n: cor(h) + ' clássico', p: hsl(h, 45, 32), a: a, bg: bg, tx: tx }; }
    if (b === 'noite') { var bg2 = k % 3 === 2 ? hsl(222, 60, 10) : hsl(h, 10, 5 + k % 4); return { n: cor(h) + ' noite', p: hsl(h, 70, 62), a: hsl(h + 25, 75, 66), bg: bg2, tx: hsl(h, 10, 95) }; }
    if (b === 'drop') { var dk = k % 3 === 0; return { n: cor(h) + (dk ? ' preto' : ' neon'), p: dk ? '#F4F4F2' : '#111111', a: hsl(h, 95, 58), bg: dk ? '#0B0B0C' : hsl(h, 6, 95), tx: dk ? '#F4F4F2' : '#0E0E0E' }; }
    if (b === 'clean') { var bgc = [hsl(40, 25, 97), '#FFFFFF', hsl(h, 12, 96), hsl(30, 20, 94)][k % 4], pc = hsl(h, 30 + k % 30, 28); return { n: cor(h) + ' clean', p: pc, a: hsl(h, 40, 55), bg: bgc, tx: hsl(h, 15, 9) }; }
    if (b === 'escuro') { var pe = hsl(h, 88, 56); return { n: cor(h) + ' escuro', p: pe, a: hsl(h + 30, 90, 60), bg: hsl(h, 12, 6 + k % 4), tx: '#F5F5F5' }; }
    if (b === 'doce') { var bd = hsl(h, 70, 96), pd = hsl(h, 70, 52), L2 = 52; while (contr(pd, '#FFFFFF') < 3.2 && L2 > 30) { L2 -= 3; pd = hsl(h, 70, L2); } return { n: cor(h) + ' doce', p: pd, a: hsl(h + 140 + (k % 3) * 25, 90, 62), bg: bd, tx: hsl(h, 40, 16) }; }
    if (b === 'vidro') return { n: cor(h) + ' vidro', p: hsl(h, 92, 58), a: hsl(h + 20, 90, 62), bg: '#0C0C0E', tx: '#F4F4F5' };
    return { n: cor(h) + ' impresso', p: hsl(h, 55, 36), a: hsl(h + 30, 90, 58), bg: '#FFFFFF', tx: hsl(h + 180, 12, 12 + k % 6) };
  }
  var HB = { classica: [35, 20, 0, 330, 210, 40, 150, 280], noite: [45, 210, 0, 160, 280, 330, 190], drop: [80, 55, 320, 190, 10, 140, 270], clean: [30, 0, 210, 120, 340, 260, 45, 180], escuro: [22, 10, 40, 0, 30, 50, 140, 350], doce: [330, 340, 290, 270, 20, 160, 10], vidro: [28, 15, 45, 80, 0, 190], impresso: [25, 10, 35, 15, 140, 0, 200] };
  ['produtos', 'comida'].forEach(function (tipo) {
    var novos = [];
    NB[tipo].forEach(function (L) {
      for (var i = 0; i < L.n; i++) {
        var c = L.cats[i % L.cats.length], P = CATS[tipo][c] || {}, hs = HB[L.b], h = hs[i % hs.length] + Math.floor(i / hs.length) * 7;
        var pal = palNova(L.b, h, i), fh = L.fh[(i + (i >> 2)) % L.fh.length], fb = ['jak', 'man', 'ou', 'sg', 'arc'][(i * 3) % 5];
        var xs = [], dsc = [];
        ['b', 't', 'k', 'c'].forEach(function (dim, di) { var o = X[dim][hsh(L.b + i + dim) % X[dim].length]; if (o[0]) { xs.push(o[0]); if (o[1]) dsc.push(o[1]); } });
        var w = (P.nomes || 'Estilo').split('|'), nm = '', z = 0;
        do { nm = w[(i * 3 + z) % w.length] + ' ' + ADJ[(i * 7 + z * 3 + L.b.length) % ADJ.length]; z++; } while (nomes[tipo + '|' + nm] && z < 600);
        if (nomes[tipo + '|' + nm]) continue;
        nomes[tipo + '|' + nm] = 1;
        var d = { nome: nm, base: L.b, cat: c, tipo: tipo, desc: L.d + (dsc.length ? '; ' + dsc.slice(0, 2).join(', ') : '') + '. Paleta ' + pal.n.toLowerCase() + '.', fh: fh, fb: fb, r: ['', 'p', 'q', 'r'][(i >> 1) % 4], cs: '', pal: pal, img: (P.img || [])[i % Math.max(1, (P.img || []).length)] || '', icn: tipo === 'comida' ? 'panela' : 'sacola', x: xs.join(' '), gen: 2 };
        var key = 'n' + (tipo === 'comida' ? 'c' : 'v') + '-' + L.b + '-' + (i + 1);
        TPL[key] = d; novos.push(key);
      }
    });
    /* os 566 continuam 566: saem da lista os últimos modelos gerados antes (continuam funcionando em quem já usa) */
    var tira = novos.length, l = vis[tipo];
    for (var j = l.length - 1; j >= 0 && tira > 0; j--) if (TPL[l[j]].gen === 1) { TPL[l[j]].hide = true; l.splice(j, 1); tira--; }
    vis[tipo] = novos.concat(l).slice(0, ALVO);
  });
  /* ---------- modelos montados por partes (mix.js): cada um com estrutura própria ---------- */
  if (window.MX) {
    var HN = { full: 'capa com foto inteira', split: 'capa dividida texto e foto', big: 'nome gigante na capa', card: 'capa em cartão arredondado', circle: 'foto redonda em faixa colorida', center: 'capa centralizada com logo', collage: 'colagem de fotos na capa', frame: 'foto com moldura', strip: 'capa com fita de fotos correndo' };
    var CN = { circ: 'categorias em círculo', tile: 'categorias em cartões de foto', chips: 'categorias em abas fixas', hcard: 'categorias em cartões deitados', sq: 'categorias em quadradinhos', num: 'categorias numeradas' };
    var PN = { v: 'produtos com botão', row: 'produtos deitados com foto ao lado', ov: 'texto por cima da foto', plate: 'pratos redondos com preço em etiqueta', min: 'produtos mínimos', big: 'produtos grandes em uma coluna', thumb: 'lista com preço pontilhado' };
    ['produtos', 'comida'].forEach(function (tipo) {
      /* fica: até 2 modelos feitos à mão de cada layout antigo e 3 de cada layout novo */
      var por = {}, keep = [];
      vis[tipo].forEach(function (k) { var d = TPL[k], lim = d.gen === 2 ? 3 : d.gen === 1 ? 0 : 2, key = d.base + '|' + (d.gen || 0); por[key] = (por[key] || 0) + 1; if (por[key] <= lim) keep.push(k); else d.hide = true; });
      var Ps = MX.P.filter(function (x) { return tipo === 'comida' || (x !== 'plate' && x !== 'thumb'); });
      var tri = []; MX.H.forEach(function (h) { MX.C.forEach(function (c) { Ps.forEach(function (pp) { tri.push([h, c, pp]); }); }); });
      tri.sort(function (a, b) { return hsh(tipo + a.join()) - hsh(tipo + b.join()); });
      var falta = ALVO - keep.length, out = [], cats = Object.keys(CATS[tipo]), used = {};
      for (var pass = 0; out.length < falta && pass < 8; pass++) {
        for (var i = 0; i < tri.length && out.length < falta; i++) {
          var T = tri[i], o = (i + pass * 3) % MX.O, sig2 = T.join() + o; if (used[sig2]) continue; used[sig2] = 1;
          var n = out.length, c = cats[n % cats.length], P0 = CATS[tipo][c];
          var modos = T[0] === 'strip' ? ['claro', 'creme'] : tipo === 'comida' ? ['claro', 'creme', 'escuro', 'vivo', 'pastel', 'claro'] : ['claro', 'creme', 'claro', 'escuro', 'pastel'];
          var h = Math.round((n * 137.508 + hsh(T.join()) % 40) % 360), pal = paleta(h, modos[hsh(T.join() + 'm' + o) % modos.length], n);
          var fh = P0.fonts[hsh(T.join() + 'f') % P0.fonts.length], fb = ['jak', 'man', 'ou', 'sg', 'arc'][n % 5];
          if (fh === 'pc' || fh === 'bb') fb = ['ou', 'jak', 'man'][n % 3];
          var xs = [];
          ['h', 'b', 't', 'k'].forEach(function (dim) { var L = X[dim], q = L[hsh(T.join() + dim + o) % L.length]; if (q[0]) xs.push(q[0]); });
          var w = P0.nomes.split('|'), nm = '', z = 0;
          do { nm = w[(n + z) % w.length] + ' ' + ADJ[(n * 7 + z * 3 + o) % ADJ.length]; z++; } while (nomes[tipo + '|' + nm] && z < 800);
          if (nomes[tipo + '|' + nm]) continue;
          nomes[tipo + '|' + nm] = 1;
          var key = 'x' + (tipo === 'comida' ? 'c' : 'v') + '-' + T.join('-') + '-' + o;
          TPL[key] = { nome: nm, base: 'mix', mx: { h: T[0], c: T[1], p: T[2], o: o }, cat: c, tipo: tipo, desc: HN[T[0]].charAt(0).toUpperCase() + HN[T[0]].slice(1) + ', ' + CN[T[1]] + ' e ' + PN[T[2]] + '. Paleta ' + pal.n.toLowerCase() + '.', fh: fh, fb: fb, r: ['', 'p', 'q', 'r'][hsh(key) % 4], cs: '', pal: pal, img: P0.img[n % P0.img.length] || '', icn: tipo === 'comida' ? 'panela' : 'sacola', x: xs.join(' '), gen: 3 };
          out.push(key);
        }
      }
      /* mistura: um feito à mão a cada 12 montados, para a lista não ficar em blocos */
      var res = [], a = 0, b = 0;
      while (a < keep.length || b < out.length) { if (b < out.length) res.push(out[b++]); if (b % 12 === 0 && a < keep.length) res.push(keep[a++]); if (b >= out.length) while (a < keep.length) res.push(keep[a++]); }
      vis[tipo] = res.slice(0, ALVO);
    });
  }
  // A lista nova não altera a geração dos identificadores dos modelos antigos.
  const cleanVariants=[["bistro", "Bistrô", "#77412d", "Lista com fotos à direita e títulos de livro", "fp-banner"], ["jardim", "Jardim", "#197453", "Fotos redondas e apresentação centralizada", "vo-colorido"], ["feira", "Feira", "#b6381b", "Primeiro prato em destaque e grade compacta", "vo-frango1"], ["caderno", "Caderno", "#222936", "Lista numerada com preços alinhados e divisórias", "bb-classico"], ["mar", "Maré", "#145c93", "Faixa panorâmica e fotos horizontais", "wo-sushi"], ["vila", "Vila", "#932752", "Pratos em coluna com fotos grandes e cantos suaves", "ge-sundae"], ["urbano", "Urbano", "#1d2532", "Fotos à esquerda e títulos em caixa alta", "bb-duplo"], ["casa", "Casa", "#ad4f09", "Cartões alternados e seções com faixa lateral", "fp-banner"], ["linha", "Linha", "#4e51ad", "Grade sem molduras com preço separado por linha", "vo-frango1"]];
  const basicMenus=["limpo-roxo", "limpo-bistro", "limpo-jardim", "limpo-feira", "limpo-caderno", "limpo-mar", "limpo-vila", "limpo-urbano", "limpo-casa", "limpo-linha", "xc-frame-num-ov-0", "xc-strip-chips-thumb-0", "xc-big-chips-v-0", "xc-center-tile-min-0", "xc-collage-tile-row-0", "xc-center-sq-thumb-0", "xc-card-circ-plate-0", "xc-frame-sq-plate-0", "xc-big-hcard-v-0", "xc-full-tile-min-0", "xc-split-sq-row-1", "xc-card-sq-min-1", "xc-full-chips-ov-1", "xc-strip-hcard-row-1", "xc-split-hcard-plate-1", "xc-full-circ-ov-1", "xc-card-chips-row-1", "xc-split-tile-thumb-1", "xc-big-num-plate-1", "xc-split-tile-big-1", "xc-strip-chips-row-2", "xc-strip-hcard-plate-2", "xc-split-circ-row-2", "xc-split-num-thumb-2", "xc-full-circ-plate-2", "xc-full-num-thumb-2", "xc-center-tile-v-2", "xc-card-sq-ov-2", "xc-circle-tile-v-2", "xc-circle-sq-row-2", "xc-frame-chips-min-3", "xc-full-num-row-3", "xc-frame-hcard-min-3", "xc-split-num-min-3", "xc-full-hcard-ov-3", "xc-strip-chips-plate-3", "xc-center-num-plate-3", "xc-collage-hcard-ov-3", "xc-collage-chips-min-3", "xc-card-chips-big-3", "xc-strip-chips-v-4", "xc-circle-num-plate-4", "xc-big-sq-min-4", "xc-frame-sq-min-4", "xc-center-chips-thumb-4", "xc-frame-num-v-4", "xc-big-tile-thumb-4", "xc-frame-circ-row-4", "xc-circle-chips-big-4", "xc-split-circ-plate-4", "xc-big-hcard-min-5", "xc-collage-hcard-big-5", "xc-frame-hcard-big-5", "xc-strip-tile-min-5", "xc-strip-num-v-5", "xc-strip-hcard-ov-5", "xc-frame-tile-big-5", "xc-card-tile-thumb-5", "xc-full-chips-row-5", "xc-split-circ-big-5", "xc-full-circ-thumb-6", "xc-collage-chips-row-6", "xc-big-num-big-6", "xc-strip-num-thumb-6", "xc-center-hcard-plate-6", "xc-full-tile-big-6", "xc-frame-circ-big-6", "xc-collage-circ-v-6", "xc-collage-chips-thumb-6", "xc-full-num-plate-6", "xc-center-chips-ov-7", "xc-circle-num-v-7", "xc-center-hcard-thumb-7", "xc-big-circ-thumb-7", "xc-card-hcard-min-7", "xc-full-chips-min-7", "xc-full-num-big-7", "xc-full-hcard-plate-7", "xc-collage-tile-v-7", "xc-big-hcard-row-7"];
  const typefaces=["Plus Jakarta Sans", "Manrope", "Outfit", "Space Grotesk", "Archivo", "Baloo 2", "Fraunces", "Playfair Display", "DM Serif Display", "Cormorant Garamond", "Arial", "Georgia"];
  if(TPL['limpo-roxo']){
    vis.comida=vis.comida.filter(k=>TPL[k].cat!=='limpo');
    for(const [id,nome,p,desc,img] of cleanVariants){
      const base=TPL['limpo-roxo'];
      TPL['limpo-'+id]={...base,nome,desc,img:'img/'+img+'.jpg',hide:false,pal:{...base.pal,p,n:nome,bg:'#fafafa'}};
    }
    vis.comida=basicMenus.slice(0,10).concat(vis.comida);
  }
  const menus=(tipo,max)=>tipo==='comida'&&!max?basicMenus.filter(k=>TPL[k]):vis[tipo];
  if(typeof sfCls==='function'){
    const originalClass=sfCls;
    sfCls=function(s){const i=Number(s?.menuFont);return originalClass(s)+(s?.tipo==='comida'&&Number.isInteger(i)&&typefaces[i]?' mp-font-'+i:'')};
  }
  const oldSet=ACT.settpl;
  ACT.settpl=function(d){const s=store();if(s.tipo==='comida'&&!s.max&&!basicMenus.includes(d.v)&&s.template!==d.v)return toast('Escolha um modelo do Essencial.');return oldSet.call(this,d)};
  ACT.menufont=function(d){const s=store();if(d.v==='auto')delete s.menuFont;else if(typefaces[+d.v])s.menuFont=+d.v;else return;save()};
  function fontPicker(s){
    return '<details class="font-picker" '+(UI.fontShow?'open':'')+'><summary>Fonte do cardápio · '+(typefaces[s.menuFont]||'Do modelo')+'</summary><div>'+['Do modelo',...typefaces].map((name,i)=>'<button type="button" data-act="menufont" data-v="'+(i?i-1:'auto')+'" aria-pressed="'+((s.menuFont??-1)===i-1)+'" style="font-family:&quot;'+name+'&quot;,sans-serif">'+name+'</button>').join('')+'</div></details>';
  }
  document.addEventListener('toggle',ev=>{if(ev.target.matches?.('.font-picker'))UI.fontShow=ev.target.open},true);
  /* nomes nunca repetem dentro do tipo */
  ['comida', 'produtos'].forEach(function (tipo) {
    var vist = {};
    vis[tipo].forEach(function (k) { var d = TPL[k], n = d.nome; if (vist[n]) { var ct = (CATS[tipo][d.cat] || {}).t || d.cat; n = d.nome + ' ' + ct; var z = 2; while (vist[n]) n = d.nome + ' ' + ct + ' ' + (z++); d.nome = n; } vist[n] = 1; });
  });
  window.MV_TPL_VIS = vis;

  /* ---------- categorias por tipo ---------- */
  var TC = {
    comida: [['todos', 'Todos'], ['limpo', '✨ Cardápio limpo'], ['lanches', '🍔 Lanches e pizza'], ['comida', '🍛 Comida'], ['oriental', '🍣 Japonês'], ['acai', '🍧 Açaí e sorvete'], ['doces', '🎂 Doces e bolos'], ['cafe', '☕ Café e padaria'], ['bebidas', '🍺 Bebidas e adega'], ['saudavel', '🥗 Fit e natural']],
    produtos: [['todos', 'Todos'], ['moda', '👗 Moda'], ['beleza', '💄 Beleza'], ['acess', '💍 Acessórios e joias'], ['infantil', '🧸 Infantil e bebê'], ['fitness', '🏋️ Fitness'], ['pet', '🐶 Pet'], ['tech', '📱 Tech e celular'], ['festa', '🎁 Festas e presentes'], ['artesanato', '🧶 Artesanato'], ['casa', '🛋️ Casa e decoração'], ['fe', '📖 Fé e livros']]
  };
  window.mvTcat = function (tipo) { var l = TC[tipo] || TC.produtos; return l.filter(function (c) { return c[0] === 'todos' || vis[tipo].some(function (k) { return TPL[k].cat === c[0]; }); }); };
  if (typeof TCAT !== 'undefined') { TC.comida.concat(TC.produtos).forEach(function (c) { if (!TCAT.some(function (x) { return x[0] === c[0]; })) TCAT.push(c); }); }
  /* nichos de cardápio apontam para as categorias novas */
  if (typeof SEGCAT !== 'undefined') Object.assign(SEGCAT, { hamburguer: 'lanches', pizza: 'lanches', lanches: 'lanches', salgados: 'lanches', pastelaria: 'lanches', churrasco: 'lanches', japones: 'oriental', acai: 'acai', cafeteria: 'cafe', padaria: 'cafe', tapioca: 'cafe', cestas: 'cafe', naturais: 'beleza' });

  /* ---------- classes extras na loja ---------- */
  if (typeof sfCls === 'function') { var _sf = sfCls; sfCls = function (s) { var c = _sf(s), d = TPL[s && s.template]; return d && d.x ? c + ' ' + d.x : c; }; }

  /* ---------- só aparecem os modelos do tipo da loja ---------- */
  function okTipo(t, tipo) { var d = TPL[t]; return d && !d.hide && d.tipo === tipo; }
  window.mvTplOk = okTipo;
  if (typeof nchTplOk === 'function') { var _nk = nchTplOk; nchTplOk = function (w, t) { return _nk(w, t) && !(TPL[t] && TPL[t].hide); }; }
  if (typeof renderCadastro === 'function') {
    var _rc = renderCadastro;
    renderCadastro = function () {
      var w = UI.wiz; if (!w) return _rc();
      var st = typeof wizSteps === 'function' ? wizSteps(w) : [], k = st[Math.min(w.i || 0, st.length - 1)]; if (k !== 'visual') return _rc();
      var sg = (typeof SEGS !== 'undefined' ? SEGS : []).find(function (s) { return s.id === w.seg; }), tipo = w.ramo ? (w.ramo === 'cardapio' ? 'comida' : 'produtos') : (sg ? sg.tipo : 'comida');
      var T0 = TPL, out = {}, cat = sg && typeof segCat === 'function' ? segCat(sg) : '';
      var l = menus(tipo,false).filter(function (t) { return !T0[t].hide; });
      var rec = l.filter(function (t) { return T0[t].cat === cat; });
      var lim = UI.wlim || 24, lista = (w.tall ? l : (rec.length ? rec : l));
      if (l.includes(w.tpl) && lista.indexOf(w.tpl) < 0 && T0[w.tpl] && !T0[w.tpl].hide) lista = [w.tpl].concat(lista);
      if (!l.includes(w.tpl) || !w.tpl || !T0[w.tpl] || T0[w.tpl].hide || T0[w.tpl].tipo !== tipo) w.tpl = lista[0];
      lista.slice(0, lim).forEach(function (t) { out[t] = T0[t]; });
      if (sg && l.includes(sg.tpl) && T0[sg.tpl] && !T0[sg.tpl].hide && T0[sg.tpl].tipo === tipo && !out[sg.tpl] && !w.tall) out[sg.tpl] = T0[sg.tpl];
      TPL = out; var h;
      try { h = _rc(); } finally { TPL = T0; }
      h = h.replace(/<p class="mut">\d+ modelos\.[^<]*<\/p>/, '<p class="mut">' + l.length + ' modelos de ' + (tipo === 'comida' ? 'cardápio' : 'vitrine') + ', todos diferentes. Cada um já vem com uma paleta, mas você troca logo, banner e cada cor depois.</p>');
      var resto = lista.length - Math.min(lim, lista.length);
      if (resto > 0) h = h.replace(/(<div class="tplg">[\s\S]*?<\/button><\/div>)/, '$1<button class="btn" data-act="wmore" style="align-self:stretch">Ver mais ' + Math.min(24, resto) + ' modelos (faltam ' + resto + ')</button>');
      return h;
    };
    ACT.wmore = function () { UI.wlim = (UI.wlim || 24) + 24; };
    var _wt = ACT.wtall; ACT.wtall = function (d) { UI.wlim = 24; return _wt ? _wt(d) : (UI.wiz.tall = !UI.wiz.tall); };
  }

  /* ---------- Aparência organizada ---------- */
  if (typeof pAparencia === 'function') {
    var _ap = pAparencia;
    pAparencia = function (s) {
      var tipo = s.tipo === 'comida' ? 'comida' : 'produtos', cats = window.mvTcat(tipo);
      if (!UI.tf || !cats.some(function (c) { return c[0] === UI.tf; })) UI.tf = (TPL[s.template] && !TPL[s.template].hide && TPL[s.template].tipo === tipo && TPL[s.template].cat) || 'todos';
      var q = String(UI.tq || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      var available=menus(tipo,s.max), T0 = TPL, out = {}, l = available.filter(function (t) { var d = T0[t]; if (d.hide) return false; if (UI.tf !== 'todos' && d.cat !== UI.tf) return false; if (q && (d.nome + ' ' + d.desc).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) < 0) return false; return true; });
      if (T0[s.template] && l.indexOf(s.template) < 0) Object.defineProperty(out,s.template,{value:T0[s.template],enumerable:false});
      l.forEach(function (t) { out[t] = T0[t]; });
      var TC0 = typeof TCAT !== 'undefined' ? TCAT : null;
      TPL = out; if (TC0) TCAT = cats;
      var h; try { h = _ap(s); } finally { TPL = T0; if (TC0) TCAT = TC0; }
      var box = document.createElement('div'); box.innerHTML = h;
      /* números certos e busca */
      box.querySelectorAll('.pill.blue').forEach(function (p) { if (/modelos/.test(p.textContent)) p.textContent = available.length + ' modelos'; });
      box.querySelectorAll('.tcats .chip').forEach(function (b) { var v = b.getAttribute('data-v'), n = v === 'todos' ? available.length : available.filter(function (k) { return T0[k].cat === v && !T0[k].hide; }).length, c = cats.find(function (x) { return x[0] === v; }); if (c) b.textContent = c[1] + ' · ' + n; });
      var tc = box.querySelector('.tcats');
      if (tc) tc.insertAdjacentHTML('beforebegin', '<label class="tqsrch">' + ic('search', 17) + '<input class="inp" data-in="tq" value="' + esc(UI.tq || '') + '" placeholder="Buscar modelo pelo nome ou estilo" aria-label="Buscar modelo"></label>');
      if (tc && !l.length) tc.insertAdjacentHTML('afterend', '<p class="mut" style="margin:8px 0">Nenhum modelo com “' + esc(UI.tq || '') + '”.</p>');
      /* prévia: no celular vira um botão que abre a loja em tela cheia */
      var grid = box.querySelector('.grid'); if (grid) { grid.classList.add('apgrid'); var cols = grid.children; if (cols[1]) cols[1].classList.add('apprev'); }
      var cur = T0[s.template];
      var top = '<div class="apcur"><div><small>Modelo atual</small><b>' + esc(cur ? cur.nome : '') + '</b></div><button class="btn p" data-act="apview">' + ic('eye', 17) + ' Ver prévia</button></div>';
      var sub = box.querySelector('.apsub'); if (sub) sub.insertAdjacentHTML('afterend',top+(tipo==='comida'?fontPicker(s):''));
      return box.innerHTML;
    };
    ACT.apview = function () { document.body.classList.add('apv-open'); return 'nav'; };
    ACT.apclose = function () { document.body.classList.remove('apv-open'); return 'nav'; };
    if (typeof setIn === 'function') { var _si = setIn; setIn = function (k, v, ch) { if (k === 'tq') { UI.tq = String(v).slice(0, 40); UI.tlim = 8; return; } return _si(k, v, ch); }; }
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.apvx')) { document.body.classList.remove('apv-open'); } });
  }
  var _r = render;
  render = function () {
    _r.apply(this, arguments);
    try {
      var pv = document.querySelector('.apprev');
      if (pv && !pv.querySelector('.apvx')) pv.insertAdjacentHTML('afterbegin', '<button class="apvx" aria-label="Fechar prévia">' + ic('x', 20) + ' Fechar prévia</button>');
      if (!pv) document.body.classList.remove('apv-open');
    } catch (e) {}
  };
})();

