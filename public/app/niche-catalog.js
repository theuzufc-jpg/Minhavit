/* Presets editáveis do Mypeddi: nada é publicado até o lojista decidir. */
(function (root) {
  'use strict';
  var data = [];
  var sections = ['Lanches e rua', 'Mesa e pratos quentes', 'Café e café da manhã', 'Doces e gelados', 'Almoço e semana', 'Especialidades e conveniência'];
  function pal(p, a, bg, tx) { return { p: p, a: a, bg: bg, tx: tx }; }
  function opt(n, p) { return { n: n, p: p || 0 }; }
  function group(n, min, max, options) {
    return { n: n, min: min, max: max, obrig: min > 0, ops: options.map(function (o) { return typeof o === 'string' ? opt(o) : opt(o[0], o[1]); }) };
  }
  function draft(name, category, description, price, groups, step) {
    var value = { name: name, category: category, description: description, price: price };
    if (groups && groups.length) value.groups = groups;
    if (step) { value.weight = true; value.step = step; }
    return value;
  }
  var templates = typeof TPL === 'object' ? TPL : null;
  var primary = Object.create(null);
  function recommend(cat, bases) {
    if (!templates) return [];
    var keys = Object.keys(templates).filter(function (k) { return templates[k].tipo === 'comida' && !templates[k].hide; });
    keys.sort(function (a, b) {
      function rank(k) {
        var d = templates[k], pos = bases.indexOf(d.base);
        return (d.cat === cat ? 100 : d.cat === 'comida' ? 10 : 0) + (pos >= 0 ? 24 - (pos * 4) : 0) + (primary[k] ? -45 : 0);
      }
      return rank(b) - rank(a);
    });
    var result = [], signatures = Object.create(null);
    keys.forEach(function (k) {
      if (result.length >= 3) return;
      var d = templates[k], mx = d.mx;
      var sig = d.base === 'mix' && mx ? ['mix', mx.h, mx.c, mx.p, (mx.o || []).join ? (mx.o || []).join(':') : mx.o].join(':') : d.base;
      if (signatures[sig]) return;
      signatures[sig] = true;
      result.push(k);
    });
    if (result.length) primary[result[0]] = true;
    return result;
  }
  function add(id, name, section, cat, bases, palette, description, categories, features, drafts, advanced) {
    data.push({
      id: id, name: name, group: sections[section], description: description,
      categories: categories, templates: recommend(cat, bases), pal: palette,
      features: features, drafts: drafts, advanced: advanced || []
    });
  }

  add('hamburgueria', 'Hamburgueria', 0, 'lanches', ['combo','balcao','app'], pal('#9d351a','#ffcb67','#fff7ec','#342218'),
    'Mostre os burgers primeiro e ofereça batata e bebida na mesma ficha, sem obrigar o cliente a procurar os acompanhamentos.',
    ['Smash', 'Da chapa', 'Combos', 'Porções', 'Bebidas'], ['Adicionais com preço', 'Acompanhamentos no item'],
    [draft('Smash da casa', 'Smash', 'Hambúrguer prensado com queijo e molho da casa.', 2490, [group('Quer transformar em combo?',0,1,[['Batata + água',850],['Batata + refrigerante',1090]]),group('Adicionais',0,3,[['Bacon',450],['Carne extra',950],['Cheddar',350]])]),
     draft('Batata crocante', 'Porções', 'Batata sequinha e dourada, com escolha de molho.', 1590, [group('Molho',0,1,['Maionese da casa','Barbecue'])])]);
  add('pastelaria', 'Pastelaria', 0, 'lanches', ['balcao','lista','pop'], pal('#9d3f14','#ffce63','#fff9ee','#412b17'),
    'Separe tradicionais, especiais e doces. Use uma ficha por tamanho e deixe o recheio na escolha do cliente.',
    ['Tradicionais','Especiais','Pastéis doces','Caldos e bebidas'], ['Recheios selecionáveis', 'Acréscimos por tamanho'],
    [draft('Pastel tradicional', 'Tradicionais', 'Massa crocante e recheio à escolha.', 1090, [group('Recheio',1,1,['Queijo','Carne','Frango']),group('Tamanho',1,1,['Padrão',['Grande',550]])]),
     draft('Pastel de banana e canela', 'Pastéis doces', 'Banana madura com canela.', 1190, [group('Finalização',0,1,[['Doce de leite',300],['Chocolate',320]])])]);
  add('espetinhos', 'Espetinhos', 0, 'lanches', ['balcao','combo','noturno'], pal('#8b331f','#efb977','#fff4e5','#34221b'),
    'Venda o espeto avulso e mostre uma caixa pronta com acompanhamentos para pedidos maiores.',
    ['Espetos avulsos','Caixas da brasa','Acompanhamentos','Bebidas'], ['Pedido por unidade','Caixa com escolhas'],
    [draft('Espeto da brasa', 'Espetos avulsos', 'Escolha a proteína deste espeto.', 890, [group('Proteína',1,1,['Frango','Linguiça',['Carne',300]])]),
     draft('Caixa para dividir', 'Caixas da brasa', 'Selecione três espetos. A caixa acompanha farofa e vinagrete.', 2990, [group('Escolha 3 espetos',3,3,['Frango','Linguiça','Queijo coalho',['Carne',250]])])]);
  add('food-truck', 'Food truck', 0, 'lanches', ['combo','app','balcao'], pal('#5c4518','#fbd967','#f9f1dd','#27201a'),
    'Deixe o endereço e o horário da parada atual visíveis. Atualize a descrição e o local de retirada quando mudar de ponto.',
    ['Da janela','Combos da parada','Para dividir','Bebidas'], ['Retirada com endereço','Acompanhamentos no pedido'],
    [draft('Sanduíche da parada', 'Da janela', 'Pão tostado com recheio quente.', 2290, [group('Recheio',1,1,['Frango temperado','Vegetais grelhados',['Carne desfiada',600]])]),
     draft('Combo da janela', 'Combos da parada', 'Sanduíche de frango, batata e uma bebida.', 3390, [group('Bebida',1,1,['Água','Refrigerante',['Suco natural',350]])])],
    ['Atualização automática de rota ou ponto no mapa não faz parte deste perfil.']);

  add('pizzaria', 'Pizzaria', 1, 'lanches', ['combo','gourmet','cardapio'], pal('#9b3428','#ffbf77','#fff5e9','#392218'),
    'Organize sabores por linha e configure tamanhos, metades e regra de preço na seção de montagem da pizza, quando habilitada.',
    ['Pizzas clássicas','Pizzas especiais','Pizzas doces','Bebidas'], ['Tamanhos e bordas','Montador de pizza já existente'],
    [draft('Marguerita', 'Pizzas clássicas', 'Muçarela, tomate e manjericão.', 4290, [group('Tamanho',1,1,['Média',['Grande',1300]]),group('Borda',0,1,[['Requeijão',750],['Cheddar',850]])]),
     draft('Chocolate com banana', 'Pizzas doces', 'Chocolate cremoso e banana fatiada.', 3990, [group('Tamanho',1,1,['Média',['Grande',1200]])])],
    ['Os exemplos têm sabores fixos. Para meio a meio, use o montador e defina a regra da loja.']);
  add('restaurante', 'Restaurante', 1, 'comida', ['bistro','cardapio','revista'], pal('#295745','#dfbd82','#f8f4e9','#26302a'),
    'Organize a carta na ordem do serviço e use o QR por mesa quando o atendimento for no salão.',
    ['Entradas','Pratos principais','Menu infantil','Sobremesas','Bebidas'], ['Pedido e comanda por mesa','Guarnições à escolha'],
    [draft('Filé de frango grelhado', 'Pratos principais', 'Frango grelhado com duas guarnições.', 3990, [group('Guarnições',2,2,['Arroz','Legumes','Purê','Salada'])]),
     draft('Bruschetta de tomate', 'Entradas', 'Pão crocante, tomate, azeite e manjericão.', 2190, [group('Adicional',0,1,[['Muçarela',550]])])]);
  add('bar', 'Bar', 1, 'bebidas', ['noturno','lista','balcao'], pal('#c86f35','#f5b454','#25221e','#fff4e5'),
    'Deixe porções e petiscos fáceis de achar e separe as bebidas sem álcool. No salão, cada pedido segue para a mesa correta.',
    ['Porções','Petiscos','Bebidas','Sem álcool'], ['Comandas no salão','Tamanho de porção'],
    [draft('Mandioca crocante', 'Porções', 'Mandioca dourada com molho da casa.', 1990, [group('Porção',1,1,['Individual',['Para dividir',1150]])]),
     draft('Soda cítrica', 'Sem álcool', 'Soda com limão ou maracujá.', 1390, [group('Sabor',1,1,['Limão','Maracujá'])])]);
  add('churrascaria', 'Churrascaria', 1, 'comida', ['gourmet','noturno','bistro'], pal('#82321f','#dba85e','#fcf4e8','#37241d'),
    'Separe cortes por quilo dos kits para dividir. Identifique no título o rendimento de cada kit.',
    ['Cortes por quilo','Kits da brasa','Guarnições','Molhos'], ['Venda por peso','Kits com guarnições'],
    [draft('Costela assada por quilo', 'Cortes por quilo', 'Selecione o peso. Preço informado por quilo.', 8490, [], 250),
     draft('Kit churrasco para dois', 'Kits da brasa', 'Seleção de carnes para duas pessoas com guarnição.', 7990, [group('Guarnição inclusa',1,1,['Arroz','Farofa','Vinagrete']),group('Extra',0,1,[['Pão de alho',850],['Mandioca',1100]])])]);

  add('cafeteria', 'Cafeteria', 2, 'cafe', ['bistro','stories','revista'], pal('#694232','#d4a170','#fff7ec','#34251e'),
    'Separe cafés, gelados e brunch. No mesmo latte, ofereça temperatura, tamanho, leite e algo para acompanhar.',
    ['Cafés','Gelados','Brunch','Pra acompanhar','Doces da vitrine'], ['Temperatura e tamanho','Leites e extras','Acompanhamento na ficha'],
    [draft('Latte da casa', 'Cafés', 'Espresso e leite, quente ou gelado.', 1390, [group('Temperatura',1,1,['Quente','Gelado']),group('Tamanho',1,1,['200 ml',['350 ml',500]]),group('Leite',1,1,['Integral',['Sem lactose',200],['Aveia',350]]),group('Pra acompanhar',0,2,[['Croissant',850],['Dose extra de espresso',400]])]),
     draft('Croissant amanteigado', 'Pra acompanhar', 'Massa folhada e recheio opcional.', 1090, [group('Recheio',0,1,[['Queijo',450],['Geleia',300]])])]);
  add('padaria', 'Padaria', 2, 'cafe', ['mercado','lista','balcao'], pal('#8b4e1d','#db9e57','#fff4dc','#412a17'),
    'Agrupe pães de fornada, frios por peso e encomendas. Informe o horário real de retirada na configuração da loja.',
    ['Pães da fornada','Frios por peso','Café e balcão','Encomendas'], ['Preço por unidade ou peso','Retirada no balcão'],
    [draft('Pão francês', 'Pães da fornada', 'Pão fresco vendido por unidade.', 120),
     draft('Muçarela fatiada por quilo', 'Frios por peso', 'Corte fino; escolha a quantidade em gramas.', 4990, [], 100)],
    ['O perfil não registra o estoque de cada fornada por horário automaticamente.']);
  add('tapiocaria', 'Tapiocaria', 2, 'cafe', ['balcao','app','cardapio'], pal('#865127','#eabb77','#fdf3e0','#392c24'),
    'Organize recheios doces e salgados e dê uma escolha simples de complementos na mesma ficha.',
    ['Tapiocas salgadas','Tapiocas doces','Combos','Bebidas'], ['Recheio obrigatório','Extras com limite'],
    [draft('Tapioca recheada', 'Tapiocas salgadas', 'Goma fina feita na hora.', 1490, [group('Recheio',1,1,['Queijo coalho','Frango',['Carne-seca',550]]),group('Extras',0,2,[['Tomate',150],['Requeijão',280],['Queijo extra',350]])]),
     draft('Tapioca de banana', 'Tapiocas doces', 'Banana na chapa e canela.', 1290, [group('Calda',0,1,[['Doce de leite',300],['Chocolate',350]])])]);
  add('cuscuzeria', 'Cuscuzeria', 2, 'cafe', ['cardapio','bistro','lista'], pal('#754019','#f1b949','#fff5da','#35251b'),
    'Dê destaque ao cuscuz da casa e deixe o cliente montar o prato com acompanhamentos inclusos e extras.',
    ['Cuscuz do jeito da casa','Monte seu cuscuz','Acompanhamentos','Café'], ['Montagem de prato','Adicionais por escolha'],
    [draft('Cuscuz montado', 'Monte seu cuscuz', 'Cuscuz de milho com acompanhamentos à escolha.', 1490, [group('Acompanhamento incluso',1,2,['Ovo','Queijo coalho','Banana']),group('Reforço',0,1,[['Carne de sol',650],['Frango',450]])]),
     draft('Cuscuz com manteiga', 'Cuscuz do jeito da casa', 'Cuscuz simples com manteiga derretida.', 790, [group('Pra acompanhar',0,1,[['Café coado',350]])])]);

  add('confeitaria', 'Confeitaria', 3, 'doces', ['revista','bistro','stories'], pal('#843a5f','#e88ba8','#fdf0f4','#3d2331'),
    'Separe bolos por ocasião, informe o rendimento e use a observação do item para a frase do bolo. Confirme previamente o prazo com a loja.',
    ['Bolos de festa','Bolos caseiros','Doces finos','Caixas presente'], ['Tamanhos e recheios','Observação na ficha','Agendamento existente'],
    [draft('Bolo de festa personalizado', 'Bolos de festa', 'Sugerimos informar a frase na observação do produto. Confirme a retirada com a loja.', 11990, [group('Rendimento',1,1,['Até 10 fatias',['Até 20 fatias',6500]]),group('Recheio',1,1,['Brigadeiro','Doce de leite',['Frutas vermelhas',1400]])]),
     draft('Bolo caseiro de laranja', 'Bolos caseiros', 'Bolo de laranja macio; cobertura opcional.', 3490, [group('Cobertura',0,1,[['Calda de laranja',450],['Chocolate',550]])])],
    ['Antecedência mínima por produto e controle de capacidade de encomenda são uma evolução futura.']);
  add('doceria', 'Doceria', 3, 'doces', ['pop','stories','mercado'], pal('#873965','#f3a7c6','#fff0f6','#42253a'),
    'Mostre caixas prontas e ofereça uma opção de montar o presente pelo número de unidades.',
    ['Brigadeiros e doces','Caixas para montar','Brownies','Presentes'], ['Montar caixa por quantidade','Embalagem opcional'],
    [draft('Caixa de 6 brigadeiros', 'Caixas para montar', 'Escolha seis unidades para montar a caixa.', 2890, [group('Escolha 6 doces',6,6,['Brigadeiro','Beijinho','Paçoca','Coco queimado']),group('Embalagem',0,1,[['Embalagem de presente',490]])]),
     draft('Brownie de chocolate', 'Brownies', 'Casquinha fina e centro úmido.', 890, [group('Extra',0,1,[['Calda de chocolate',250]])])]);
  add('acai', 'Açaí', 3, 'acai', ['pop','app','stories'], pal('#652067','#ed8ca7','#f7e8f4','#3e1e41'),
    'Mostre tamanhos logo na ficha e deixe claro o que é incluso e o que acrescenta preço.',
    ['Monte seu açaí','Tigelas da casa','Cremes','Extras'], ['Tamanhos','Complementos inclusos com limite','Extras pagos'],
    [draft('Açaí montado', 'Monte seu açaí', 'Monte o copo com seus complementos favoritos.', 1690, [group('Tamanho',1,1,['300 ml',['500 ml',650],['700 ml',1100]]),group('Até 3 inclusos',0,3,['Banana','Granola','Leite em pó','Farinha láctea']),group('Extras',0,2,[['Morango',350],['Creme de avelã',450]])]),
     draft('Tigela de banana e granola', 'Tigelas da casa', 'Açaí, banana e granola crocante.', 2290, [group('Calda',0,1,[['Chocolate',250],['Mel',300]])])]);
  add('sorveteria', 'Sorveteria', 3, 'acai', ['stories','pop','combo'], pal('#96416c','#87c9c5','#fff1f1','#43283c'),
    'Dê fichas específicas para uma, duas ou três bolas, com o número certo de escolhas em cada ficha.',
    ['Bolas e casquinhas','Potes para levar','Sundaes','Coberturas'], ['Número de sabores por ficha','Coberturas e extras'],
    [draft('Sorvete de 2 bolas', 'Bolas e casquinhas', 'Selecione exatamente duas bolas.', 1190, [group('Escolha 2 bolas',2,2,['Chocolate','Morango','Creme','Flocos']),group('Servir no',1,1,['Copo','Casquinha'])]),
     draft('Pote família', 'Potes para levar', 'Pote de 500 ml com até dois sabores.', 2790, [group('Sabores',1,2,['Chocolate','Creme','Morango','Maracujá'])])]);

  add('marmitaria', 'Marmitaria', 4, 'comida', ['lista','balcao','cardapio'], pal('#31634a','#d9ba6c','#f4f4df','#273222'),
    'Dê destaque aos pratos do dia e configure as janelas de disponibilidade e o estoque antes de publicar.',
    ['Cardápio de hoje','Monte sua marmita','Pratos da semana','Bebidas'], ['Proteína e acompanhamentos','Agendamento e estoque existentes'],
    [draft('Marmita da casa', 'Cardápio de hoje', 'Escolha uma proteína e dois acompanhamentos.', 2390, [group('Proteína',1,1,['Frango grelhado',['Carne de panela',450]]),group('Acompanhamentos',2,2,['Arroz','Feijão','Legumes','Purê'])]),
     draft('Marmita vegetariana', 'Monte sua marmita', 'Legumes assados e grão-de-bico.', 2490, [group('Acompanhamento',1,1,['Arroz integral','Cuscuz','Salada'])])],
    ['Não promete reposição automática de estoque por dia.']);
  add('comida-saudavel', 'Comida saudável', 4, 'saudavel', ['app','lista','bistro'], pal('#2d6448','#e0b968','#f1f6df','#293529'),
    'Organize pratos por tipo e rotule as opções de acordo com os ingredientes reais da sua cozinha.',
    ['Bowls','Vegetarianos','Sopas','Kits da semana','Sucos'], ['Bowl com grupos de escolha','Kits e porções'],
    [draft('Bowl da horta', 'Bowls', 'Escolha uma base, uma proteína e um molho.', 2990, [group('Base',1,1,['Folhas','Arroz integral','Quinoa']),group('Proteína',1,1,['Grão-de-bico',['Frango',450]]),group('Molho',1,1,['Limão e azeite','Tahine'])]),
     draft('Kit 3 sopas', 'Kits da semana', 'Escolha três porções individuais.', 5190, [group('Escolha 3 porções',3,3,['Abóbora','Lentilha','Legumes'])])]);
  add('congelados', 'Congelados', 4, 'saudavel', ['mercado','cardapio','lista'], pal('#24566a','#9bd4d3','#edf8f6','#213b41'),
    'Venda pratos avulsos e kits com quantidade definida. Inclua no produto orientações de conservação e preparo.',
    ['Refeições avulsas','Kits freezer','Sopas','Porções'], ['Kits com quantidades fixas','Escolha de sabores'],
    [draft('Kit freezer de 5 refeições', 'Kits freezer', 'Escolha cinco refeições congeladas de porção individual.', 9990, [group('Escolha 5 refeições',5,5,['Frango com legumes','Carne com purê','Lentilha com arroz','Estrogonofe'])]),
     draft('Lasanha congelada individual', 'Refeições avulsas', 'Lasanha congelada para aquecer em casa.', 2190, [group('Sabor',1,1,['Bolonhesa','Queijo e espinafre'])])],
    ['Assinatura ou cobrança recorrente não é ativada pelo perfil.']);
  add('rotisseria', 'Rotisseria', 4, 'comida', ['mercado','bistro','balcao'], pal('#85402b','#e3a65e','#fff4e3','#40281d'),
    'Mostre assados, guarnições e travessas. Use as condições já configuradas de retirada para combinar a saída do pedido.',
    ['Assados','Guarnições','Travessas','Especial de domingo'], ['Retirada agendada, se ativa','Porção e acompanhamento'],
    [draft('Frango assado da casa', 'Assados', 'Frango inteiro com queijo e guarnições opcionais.', 4690, [group('Guarnições',0,2,[['Farofa',700],['Batata',900],['Arroz',650]])]),
     draft('Travessa de nhoque', 'Travessas', 'Nhoque fresco com molho da escolha.', 4290, [group('Molho',1,1,['Tomate',['Quatro queijos',850]])])],
    ['Não reserva capacidade exclusiva por assado ou por dia da semana.']);

  add('sushi', 'Sushi e temakeria', 5, 'oriental', ['noturno','gourmet','stories'], pal('#914332','#e6ba8e','#fff3e8','#322522'),
    'Mostre combinados por número de peças e descreva o conteúdo de cada seleção. Use grupos separados para cortes e extras.',
    ['Combinados','Temakis','Peças avulsas','Entradas','Bebidas'], ['Caixas por total de peças','Seleção de peças permitidas'],
    [draft('Combinado de 12 peças', 'Combinados', 'Escolha três seleções de quatro peças para fechar o combinado.', 4290, [group('3 seleções de 4 peças',3,3,['4 uramakis','4 hossomakis','4 hot rolls',['4 niguiris',450]])]),
     draft('Temaki da casa', 'Temakis', 'Cone de alga e arroz com recheio à escolha.', 2690, [group('Recheio',1,1,['Salmão','Pepino e cream cheese',['Atum',450]])])]);
  add('comida-oriental', 'Comida oriental', 5, 'oriental', ['gourmet','revista','app'], pal('#8d3228','#e7a565','#fff2dc','#402724'),
    'Separe bowls, massas e entradas. Na ficha, mostre tamanho e proteína em passos distintos.',
    ['Bowls','Yakisobas','Entradas','Molhos','Bebidas'], ['Escolha de tamanho','Proteína e extras'],
    [draft('Yakisoba da casa', 'Yakisobas', 'Macarrão com legumes salteados e proteína à escolha.', 2890, [group('Tamanho',1,1,['Individual',['Grande',950]]),group('Proteína',1,1,['Frango','Tofu',['Carne',650]])]),
     draft('Guioza', 'Entradas', 'Guioza dourado, com molho servido à parte.', 1690, [group('Recheio',1,1,['Legumes','Frango'])])]);
  add('adega', 'Adega e conveniência', 5, 'bebidas', ['mercado','noturno','lista'], pal('#743966','#edb47a','#f9ebf3','#40253c'),
    'Separe bebidas, gelo e petiscos. Exemplos sem álcool; configure o seu catálogo real separadamente.',
    ['Bebidas geladas','Sem álcool','Gelo','Petiscos e kits'], ['Combos de conveniência','Escolhas no kit'],
    [draft('Kit de refrigerantes e petiscos', 'Petiscos e kits', 'Duas bebidas sem álcool e um petisco.', 2390, [group('Escolha 2 bebidas',2,2,['Cola','Guaraná','Água com gás']),group('Petisco',1,1,['Amendoim','Chips'])]),
     draft('Água com gás gelada', 'Sem álcool', 'Garrafa gelada para acompanhar o pedido.', 490, [group('Tamanho',1,1,['500 ml',['1 litro',350]])])]);
  add('buffet-por-quilo', 'Buffet por quilo', 5, 'comida', ['lista','mercado','cardapio'], pal('#3d5c31','#dfc480','#f7f2df','#2e3422'),
    'Mostre o preço por quilo, o passo em gramas e os itens avulsos em categorias separadas.',
    ['Buffet por peso','Pratos avulsos','Sobremesas','Bebidas'], ['Venda por quilo','Resumo do peso no pedido'],
    [draft('Buffet da casa por quilo', 'Buffet por peso', 'Escolha o peso em passos de 100 g. Preço indicado por quilo.', 6490, [], 100),
     draft('Saladas da estação por quilo', 'Buffet por peso', 'Mistura de folhas e legumes; escolha o peso.', 4990, [], 100)]);
  root.MV_NICHE_CATALOG = data;
})(window);
