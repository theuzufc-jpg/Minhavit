/* MINHAVIT — dados de demonstração (lojas, cardápios, produtos e pedidos de exemplo) */
window.MV_SEED = function () {
  const talheres = { n: 'Precisa de talheres?', obrig: true, min: 1, max: 1, ops: [{ n: 'Não, obrigado', p: 0 }, { n: 'Sim (garfo e faca)', p: 0 }, { n: 'Sim + talheres extras', p: 100 }] };
  const bebidasVo = { n: 'Pra acompanhar', obrig: false, min: 0, max: 5, ops: [{ n: 'Refrigerante lata 350 ml', p: 700 }, { n: 'Refrigerante 1 L', p: 1200 }, { n: 'Suco natural 500 ml', p: 900 }, { n: 'Água sem gás', p: 400 }] };
  const adicVo = { n: 'Capricha mais?', obrig: false, min: 0, max: 3, ops: [{ n: 'Batata palha extra', p: 300 }, { n: 'Farofa da casa', p: 300 }, { n: 'Ovo frito', p: 250 }] };
  const ponto = { n: 'Ponto da carne', obrig: true, min: 1, max: 1, ops: [{ n: 'Ao ponto', p: 0 }, { n: 'Bem passado', p: 0 }, { n: 'Mal passado', p: 0 }] };
  const adicBurger = { n: 'Turbine seu lanche', obrig: false, min: 0, max: 4, ops: [{ n: 'Bacon crocante', p: 500 }, { n: 'Cheddar cremoso', p: 400 }, { n: 'Ovo', p: 250 }, { n: 'Carne extra 120 g', p: 900 }] };
  const bebBurger = { n: 'Bebida', obrig: false, min: 0, max: 3, ops: [{ n: 'Refrigerante lata', p: 700 }, { n: 'Milkshake de baunilha', p: 1600 }, { n: 'Água com gás', p: 500 }] };
  const tamPizza = { n: 'Tamanho', obrig: true, min: 1, max: 1, ops: [{ n: 'Broto · 4 fatias', p: 0 }, { n: 'Média · 6 fatias', p: 1400 }, { n: 'Grande · 8 fatias', p: 2600 }] };
  const borda = { n: 'Borda recheada', obrig: false, min: 0, max: 1, ops: [{ n: 'Catupiry', p: 900 }, { n: 'Cheddar', p: 900 }, { n: 'Chocolate', p: 1100 }] };
  const tam = (e) => [{ n: 'P', est: e[0] }, { n: 'M', est: e[1] }, { n: 'G', est: e[2] }, { n: 'GG', est: e[3] }];
  const H = (abre, fecha, dias) => ({ abre, fecha, dias: dias || [0, 1, 2, 3, 4, 5, 6] });

  const stores = [
    {
      id: 'vo', nome: 'Cantinho da Vó', slug: 'cantinho-da-vo', tipo: 'comida', segmento: 'Marmitas e pratos caseiros', cidade: 'Alagoinhas/BA', whatsapp: '(75) 99820-1144',
      bio: 'Comida de vó, feita no dia, servida quentinha. Peça o almoço sem sair de casa.', template: 'cardapio',
      pal: { p: '#E8A10C', a: '#1F1300', bg: '#FFF9EC', tx: '#231A07' }, logo: { estilo: 'selo', icone: 'panela' }, banner: { tipo: 'padrao', motivo: 'panela' },
      plano: 'Essencial', pausada: false, horarios: H('11:00', '15:00', [1, 2, 3, 4, 5, 6]), agendamento: true, preparo: '25–40 min',
      entrega: { local: { on: true, minimo: 2000, gratisAcima: 7500, bairros: [{ n: 'Centro', taxa: 400, tempo: '25–35 min' }, { n: 'Santa Terezinha', taxa: 500, tempo: '30–40 min' }, { n: 'Juracy Magalhães', taxa: 600, tempo: '35–45 min' }, { n: 'Barreiro', taxa: 700, tempo: '40–55 min' }] }, brasil: { on: false, conectado: false, transp: ['PAC', 'SEDEX'], prazo: 1 }, retirada: { on: true, endereco: 'Rua Barão do Rio Branco, 210 · Centro', tempo: '20 min' } },
      pag: { mp: true, pixManual: false, dinheiro: true, cartaoEntrega: true },
      cats: [{ id: 'dest', n: 'Pratos do dia' }, { id: 'massas', n: 'Massas' }, { id: 'beb', n: 'Bebidas' }, { id: 'doce', n: 'Sobremesas' }],
      prods: [
        { id: 'v1', n: 'Frango ao molho cremoso · Individual', d: 'Frango em cubos no molho cremoso da casa, arroz branco soltinho e batata palha. Aprox. 500 g.', preco: 2999, img: 'img/vo-frango1.jpg', cat: 'dest', dest: true, serve: 1, grupos: [talheres, adicVo, bebidasVo] },
        { id: 'v2', n: 'Frango ao molho cremoso · Duplo', d: 'O mesmo prato em tamanho família: arroz, batata palha e bastante molho. Aprox. 800 g.', preco: 3499, img: 'img/vo-frango2.jpg', cat: 'dest', dest: true, serve: 2, grupos: [talheres, adicVo, bebidasVo] },
        { id: 'v3', n: 'Arroz com frango temperado', d: 'Arroz cozido no caldo do frango, com açafrão, cheiro-verde e limão.', preco: 2490, promo: 2190, img: 'img/vo-arrozfrango.jpg', cat: 'dest', serve: 1, grupos: [talheres, bebidasVo] },
        { id: 'v4', n: 'Arroz carreteiro', d: 'Arroz com carne seca desfiada, linguiça e cebola dourada.', preco: 2790, img: 'img/vo-carreteiro.jpg', cat: 'dest', serve: 1, grupos: [talheres, adicVo, bebidasVo] },
        { id: 'v5', n: 'Almôndegas ao sugo', d: 'Almôndegas caseiras no molho de tomate, com arroz e salada.', preco: 2690, img: 'img/vo-almondega.jpg', cat: 'dest', serve: 1, grupos: [talheres, bebidasVo] },
        { id: 'v6', n: 'Arroz colorido com legumes', d: 'Opção leve: arroz com cenoura, ervilha, milho e ovo mexido.', preco: 2190, img: 'img/vo-colorido.jpg', cat: 'dest', serve: 1, grupos: [talheres, bebidasVo] },
        { id: 'v7', n: 'Espaguete ao sugo', d: 'Massa al dente com molho de tomate fresco e queijo ralado.', preco: 2390, img: 'img/vo-sugo.jpg', cat: 'massas', serve: 1, grupos: [talheres, bebidasVo] },
        { id: 'v8', n: 'Penne à bolonhesa', d: 'Penne com molho de carne moída cozido por horas.', preco: 2690, img: 'img/vo-bolonhesa.jpg', cat: 'massas', dest: true, serve: 1, grupos: [talheres, bebidasVo] },
        { id: 'v9', n: 'Refrigerante lata 350 ml', d: 'Gelado.', preco: 700, img: 'svg:lata:#C62828', cat: 'beb', serve: 1, grupos: [] },
        { id: 'v10', n: 'Refrigerante 1 L', d: 'Para dividir.', preco: 1200, img: 'svg:garrafa:#C62828', cat: 'beb', serve: 3, grupos: [] },
        { id: 'v11', n: 'Suco natural de maracujá', d: '500 ml, feito na hora.', preco: 900, img: 'svg:copo:#F2B705', cat: 'beb', serve: 1, grupos: [{ n: 'Açúcar', obrig: true, min: 1, max: 1, ops: [{ n: 'Com açúcar', p: 0 }, { n: 'Sem açúcar', p: 0 }] }] },
        { id: 'v12', n: 'Cupcake de morango', d: 'Massa de baunilha com cobertura de chantilly e morango.', preco: 890, img: 'img/vo-cupcake.jpg', cat: 'doce', serve: 1, grupos: [] },
        { id: 'v13', n: 'Torta folhada de maçã', d: 'Fatia generosa, com canela e açúcar.', preco: 1090, img: 'img/vo-torta.jpg', cat: 'doce', serve: 1, grupos: [] }
      ]
    },
    {
      id: 'bb', nome: 'Brasa Burger', slug: 'brasa-burger', tipo: 'comida', segmento: 'Hamburgueria', cidade: 'Nova Cipó/BA', whatsapp: '(75) 99133-8020',
      bio: 'Smash na chapa, pão brioche e molho da casa. Delivery até meia-noite.', template: 'noturno',
      pal: { p: '#FF5A1F', a: '#FFC83D', bg: '#120D0B', tx: '#FFF4EC' }, logo: { estilo: 'chama', icone: 'chama' }, banner: { tipo: 'foto', img: 'img/bb-banner.jpg' },
      plano: 'Profissional', pausada: false, horarios: H('18:00', '23:59'), agendamento: true, preparo: '30–45 min',
      entrega: { local: { on: true, minimo: 2500, gratisAcima: 9000, bairros: [{ n: 'Centro', taxa: 300, tempo: '30–40 min' }, { n: 'Alto da Boa Vista', taxa: 500, tempo: '35–45 min' }, { n: 'Cipó (distrito)', taxa: 1200, tempo: '50–70 min' }] }, brasil: { on: false, conectado: false, transp: [], prazo: 1 }, retirada: { on: true, endereco: 'Praça da Matriz, 44 · Centro', tempo: '25 min' } },
      pag: { mp: true, pixManual: true, dinheiro: true, cartaoEntrega: true },
      cats: [{ id: 'burg', n: 'Burgers' }, { id: 'comb', n: 'Combos' }, { id: 'pet', n: 'Petiscos' }, { id: 'doce', n: 'Doces' }],
      prods: [
        { id: 'b1', n: 'Smash Clássico', d: 'Blend 90 g na chapa, queijo prato, picles e molho da casa no brioche.', preco: 2290, img: 'img/bb-classico.jpg', cat: 'burg', dest: true, serve: 1, grupos: [ponto, adicBurger, bebBurger] },
        { id: 'b2', n: 'Duplo Cheddar', d: 'Duas carnes de 120 g, muito cheddar e cebola caramelizada.', preco: 3290, img: 'img/bb-duplo.jpg', cat: 'burg', dest: true, serve: 1, grupos: [ponto, adicBurger, bebBurger] },
        { id: 'b3', n: 'Bacon Supremo', d: 'Carne 150 g, bacon em tiras, queijo, alface e tomate.', preco: 3190, img: 'img/bb-bacon.jpg', cat: 'burg', serve: 1, grupos: [ponto, adicBurger, bebBurger] },
        { id: 'b4', n: 'Cheese Salada', d: 'Carne 120 g, queijo, alface americana, tomate e maionese verde.', preco: 2590, promo: 2290, img: 'img/bb-salada.jpg', cat: 'burg', serve: 1, grupos: [ponto, adicBurger, bebBurger] },
        { id: 'b5', n: 'Combo Dupla', d: 'Dois Smash Clássicos + fritas média + 2 refrigerantes.', preco: 5990, img: 'img/bb-dupla.jpg', cat: 'comb', dest: true, serve: 2, grupos: [ponto, bebBurger] },
        { id: 'b6', n: 'Burger com fritas', d: 'Burger de costela desfiada com coleslaw e fritas rústicas.', preco: 3490, img: 'img/bb-fritas.jpg', cat: 'comb', serve: 1, grupos: [bebBurger] },
        { id: 'b7', n: 'Pastéis crocantes (6 un)', d: 'Recheio de carne temperada, acompanha molho de pimenta.', preco: 1890, img: 'img/bb-pastel.jpg', cat: 'pet', serve: 2, grupos: [] },
        { id: 'b8', n: 'Muffin de chocolate', d: 'Com gotas de chocolate e castanhas.', preco: 990, img: 'img/bb-muffin.jpg', cat: 'doce', serve: 1, grupos: [] }
      ]
    },
    {
      id: 'fp', nome: 'Forno da Praça', slug: 'forno-da-praca', tipo: 'comida', segmento: 'Pizzaria', cidade: 'Feira de Santana/BA', whatsapp: '(75) 99210-7788',
      bio: 'Pizza de fermentação longa assada no forno a lenha desde 2009.', template: 'bistro',
      pal: { p: '#B3261E', a: '#2E6B3A', bg: '#FBF5EC', tx: '#2A1B14' }, logo: { estilo: 'brasao', icone: 'pizza' }, banner: { tipo: 'foto', img: 'img/fp-banner.jpg' },
      plano: 'Essencial', pausada: false, horarios: H('17:30', '23:30', [2, 3, 4, 5, 6, 0]), agendamento: true, preparo: '40–55 min',
      entrega: { local: { on: true, minimo: 3000, gratisAcima: 12000, bairros: [{ n: 'Centro', taxa: 500, tempo: '35–50 min' }, { n: 'Santa Mônica', taxa: 700, tempo: '40–55 min' }, { n: 'Tomba', taxa: 900, tempo: '50–65 min' }] }, brasil: { on: false, conectado: false, transp: [], prazo: 1 }, retirada: { on: true, endereco: 'Praça Bernardino Bahia, 18 · Centro', tempo: '30 min' } },
      pag: { mp: true, pixManual: false, dinheiro: true, cartaoEntrega: true },
      cats: [{ id: 'trad', n: 'Pizzas tradicionais' }, { id: 'esp', n: 'Especiais' }, { id: 'mas', n: 'Massas' }, { id: 'doce', n: 'Doces' }],
      prods: [
        { id: 'f1', n: 'Marguerita', d: 'Molho de tomate italiano, mussarela, manjericão e azeite.', preco: 3490, img: 'img/fp-marguerita.jpg', cat: 'trad', dest: true, grupos: [tamPizza, borda] },
        { id: 'f2', n: 'Pepperoni', d: 'Mussarela e fatias generosas de pepperoni.', preco: 3990, img: 'img/fp-pepperoni.jpg', cat: 'trad', dest: true, grupos: [tamPizza, borda] },
        { id: 'f3', n: 'Portuguesa', d: 'Presunto, ovo, cebola, azeitona, pimentão e mussarela.', preco: 3790, img: 'img/fp-portuguesa.jpg', cat: 'trad', grupos: [tamPizza, borda] },
        { id: 'f4', n: 'Vegetariana', d: 'Abobrinha, berinjela, pimentões assados e rúcula.', preco: 3690, img: 'img/fp-vegetariana.jpg', cat: 'trad', grupos: [tamPizza, borda] },
        { id: 'f5', n: 'Mussarela de búfala', d: 'Búfala fresca, tomate-cereja e pesto de manjericão.', preco: 4690, img: 'img/fp-bufala.jpg', cat: 'esp', dest: true, grupos: [tamPizza, borda] },
        { id: 'f6', n: 'Pizza do café da manhã', d: 'Dois ovos, tomate, queijo e ervas. Individual.', preco: 2990, promo: 2490, img: 'img/fp-ovos.jpg', cat: 'esp', grupos: [] },
        { id: 'f7', n: 'Penne ao forno', d: 'Penne gratinado com molho rosé e parmesão.', preco: 3290, img: 'img/fp-penne.jpg', cat: 'mas', grupos: [] },
        { id: 'f8', n: 'Biscoitos amanteigados (10 un)', d: 'Recheados com geleia de frutas vermelhas.', preco: 1490, img: 'img/fp-biscoito.jpg', cat: 'doce', grupos: [] }
      ]
    },
    {
      id: 'am', nome: 'Ateliê Maré', slug: 'atelie-mare', tipo: 'produtos', segmento: 'Moda', cidade: 'Salvador/BA', whatsapp: '(71) 99812-4410',
      bio: 'Roupas confortáveis para o calor da Bahia. Enviamos para todo o Brasil.', template: 'boutique',
      pal: { p: '#2F5D62', a: '#C8643B', bg: '#F7F3EE', tx: '#1E2A2B' }, logo: { estilo: 'script', icone: 'onda' }, banner: { tipo: 'mosaico', imgs: ['img/am-trench.jpg', 'img/am-sarja.jpg', 'img/am-ombro.jpg'] },
      plano: 'Essencial', pausada: false, horarios: H('00:00', '23:59'), agendamento: false, preparo: '',
      entrega: { local: { on: true, minimo: 0, gratisAcima: 29900, bairros: [{ n: 'Itapuã', taxa: 1000, tempo: 'hoje' }, { n: 'Stella Maris', taxa: 1000, tempo: 'hoje' }, { n: 'Piatã', taxa: 1500, tempo: 'hoje' }] }, brasil: { on: true, conectado: true, transp: ['PAC', 'SEDEX', 'Jadlog', 'Loggi'], prazo: 1 }, retirada: { on: true, endereco: 'Av. Dorival Caymmi, 1880 · Itapuã', tempo: '1 hora' } },
      pag: { mp: true, pixManual: false, dinheiro: false, cartaoEntrega: false },
      cats: [{ id: 'jaq', n: 'Jaquetas' }, { id: 'cam', n: 'Camisetas' }, { id: 'blu', n: 'Blusas' }],
      prods: [
        { id: 'm1', n: 'Trench leve azul-marinho', d: 'Tecido leve com cinto, ideal para meia-estação.', preco: 24990, img: 'img/am-trench.jpg', cat: 'jaq', dest: true, vars: tam([2, 4, 3, 1]) },
        { id: 'm2', n: 'Jaqueta de sarja cáqui', d: 'Sarja de algodão, bolsos utilitários e gola alta.', preco: 21990, promo: 18990, img: 'img/am-sarja.jpg', cat: 'jaq', dest: true, vars: tam([1, 3, 3, 2]) },
        { id: 'm3', n: 'Jaqueta couro sintético', d: 'Com capuz removível em moletom.', preco: 19990, img: 'img/am-couro.jpg', cat: 'jaq', vars: tam([0, 2, 2, 1]) },
        { id: 'm4', n: 'Corta-vento 3 em 1 uva', d: 'Impermeável com forro removível.', preco: 27990, img: 'img/am-cortavento.jpg', cat: 'jaq', vars: tam([2, 2, 1, 0]) },
        { id: 'm5', n: 'Camiseta raglan henley', d: 'Algodão, mangas contrastantes e botões.', preco: 8990, img: 'img/am-henley.jpg', cat: 'cam', dest: true, vars: tam([5, 8, 6, 3]) },
        { id: 'm6', n: 'Camiseta dry vermelha', d: 'Secagem rápida para treinos.', preco: 5990, img: 'img/am-dry.jpg', cat: 'cam', vars: tam([6, 9, 7, 4]) },
        { id: 'm7', n: 'T-shirt estampada uva', d: 'Gola V e estampa em silk.', preco: 6990, img: 'img/am-bekind.jpg', cat: 'cam', vars: tam([3, 5, 2, 2]) },
        { id: 'm8', n: 'Manga longa gola V', d: 'Malha fina, toque macio.', preco: 7990, img: 'img/am-mangalonga.jpg', cat: 'blu', vars: tam([4, 4, 3, 2]) },
        { id: 'm9', n: 'Blusa ombro a ombro', d: 'Viscose fluida, caimento solto.', preco: 8490, img: 'img/am-ombro.jpg', cat: 'blu', dest: true, vars: tam([2, 3, 3, 1]) }
      ]
    },
    {
      id: 'lu', nome: 'Lumi Semijoias', slug: 'lumi', tipo: 'produtos', segmento: 'Semijoias', cidade: 'Feira de Santana/BA', whatsapp: '(75) 99104-2210',
      bio: 'Semijoias com banho de alta durabilidade e 1 ano de garantia.', template: 'luxo',
      pal: { p: '#C9A961', a: '#E9D9B4', bg: '#0F0E0C', tx: '#F1EADB' }, logo: { estilo: 'monograma', icone: 'diamante' }, banner: { tipo: 'foto', img: 'img/lu-solitario.jpg' },
      plano: 'Profissional', pausada: false, horarios: H('00:00', '23:59'), agendamento: false, preparo: '',
      entrega: { local: { on: false, minimo: 0, gratisAcima: 0, bairros: [] }, brasil: { on: true, conectado: true, transp: ['PAC', 'SEDEX', 'Loggi'], prazo: 1 }, retirada: { on: true, endereco: 'Rua Conselheiro Franco, 410 · Centro', tempo: '2 horas' } },
      pag: { mp: true, pixManual: false, dinheiro: false, cartaoEntrega: false },
      cats: [{ id: 'ane', n: 'Anéis' }, { id: 'pul', n: 'Pulseiras' }, { id: 'bri', n: 'Brincos e argolas' }],
      prods: [
        { id: 'l1', n: 'Anel solitário com aparador', d: 'Zircônia lapidação almofada, banho de ródio.', preco: 18900, img: 'img/lu-solitario.jpg', cat: 'ane', dest: true, vars: [{ n: '14', est: 2 }, { n: '16', est: 3 }, { n: '18', est: 1 }] },
        { id: 'l2', n: 'Aliança cravejada fina', d: 'Meia-volta de zircônias, banho de ródio.', preco: 12900, img: 'img/lu-alianca.jpg', cat: 'ane', dest: true, vars: [{ n: '14', est: 4 }, { n: '16', est: 0 }, { n: '18', est: 2 }] },
        { id: 'l3', n: 'Pulseira trançada dragão', d: 'Prata envelhecida, fecho de gancho.', preco: 24900, promo: 21900, img: 'img/lu-pulseira.jpg', cat: 'pul', dest: true, vars: [{ n: 'Único', est: 5 }] },
        { id: 'l4', n: 'Argola tubo rosé (par)', d: 'Banho de ouro rosé, acabamento espelhado.', preco: 8900, img: 'img/lu-argola.jpg', cat: 'bri', vars: [{ n: 'Único', est: 7 }] }
      ]
    }
  ];

  const now = Date.now(), min = 60000;
  const ord = (o) => Object.assign({ hist: [], obs: '' }, o);
  const orders = [
    ord({ id: 'o1', num: 1041, storeId: 'vo', cliente: { n: 'Débora Nunes', tel: '(75) 99777-6655' }, itens: [{ pid: 'v2', n: 'Frango ao molho cremoso · Duplo', img: 'img/vo-frango2.jpg', qtd: 1, preco: 3499, ops: ['Sim (garfo e faca)', 'Refrigerante 1 L (+R$ 12,00)'], extra: 1200 }], subtotal: 4699, frete: 500, total: 5199, entrega: { tipo: 'local', bairro: 'Santa Terezinha', end: 'Rua das Flores, 88', ref: 'Casa de muro azul', tempo: '30–40 min' }, pag: { metodo: 'pix', status: 'pago' }, etapa: 2, codigo: '5521', criado: now - 18 * min }),
    ord({ id: 'o2', num: 1042, storeId: 'vo', cliente: { n: 'Marcos Vieira', tel: '(75) 99120-3344' }, itens: [{ pid: 'v1', n: 'Frango ao molho cremoso · Individual', img: 'img/vo-frango1.jpg', qtd: 2, preco: 2999, ops: ['Não, obrigado'], extra: 0 }], subtotal: 5998, frete: 0, total: 5998, entrega: { tipo: 'retirada' }, pag: { metodo: 'dinheiro', status: 'na entrega', troco: 10000 }, etapa: 1, codigo: '3310', criado: now - 6 * min }),
    ord({ id: 'o3', num: 2210, storeId: 'bb', cliente: { n: 'Rafael Lima', tel: '(75) 99654-8890' }, itens: [{ pid: 'b2', n: 'Duplo Cheddar', img: 'img/bb-duplo.jpg', qtd: 1, preco: 3290, ops: ['Ao ponto', 'Bacon crocante (+R$ 5,00)'], extra: 500 }], subtotal: 3790, frete: 300, total: 4090, entrega: { tipo: 'local', bairro: 'Centro', end: 'Rua Dois de Julho, 120', ref: 'Em frente à farmácia', tempo: '30–40 min' }, pag: { metodo: 'cartao', status: 'pago' }, etapa: 3, codigo: '4827', criado: now - 35 * min }),
    ord({ id: 'o4', num: 1048, storeId: 'am', cliente: { n: 'Larissa Santos', tel: '(71) 99123-4567' }, itens: [{ pid: 'm2', n: 'Jaqueta de sarja cáqui', img: 'img/am-sarja.jpg', qtd: 1, preco: 18990, ops: ['Tamanho M'], extra: 0 }], subtotal: 18990, frete: 2490, total: 21480, entrega: { tipo: 'brasil', cep: '44001-210', cidade: 'Feira de Santana/BA', end: 'Rua Sete de Setembro, 455', transp: 'SEDEX', prazo: '2 dias úteis' }, pag: { metodo: 'pix', status: 'pago' }, etapa: 1, codigo: '9014', criado: now - 50 * min }),
    ord({ id: 'o5', num: 1047, storeId: 'am', cliente: { n: 'Juliana Reis', tel: '(71) 98102-7765' }, itens: [{ pid: 'm5', n: 'Camiseta raglan henley', img: 'img/am-henley.jpg', qtd: 2, preco: 8990, ops: ['Tamanho G'], extra: 0 }], subtotal: 17980, frete: 3240, total: 21220, entrega: { tipo: 'brasil', cep: '01310-100', cidade: 'São Paulo/SP', end: 'Av. Paulista, 900', transp: 'PAC', prazo: '7 dias úteis', rastreio: 'OY482931105BR' }, pag: { metodo: 'cartao', status: 'pago' }, etapa: 3, codigo: '2208', criado: now - 26 * 60 * min })
  ];
  orders.forEach((o) => { o.hist = [{ t: o.criado, s: 'Pedido recebido' }]; if (o.pag.status === 'pago') o.hist.push({ t: o.criado + 2 * min, s: 'Pagamento confirmado' }); });
  return { stores, orders, seq: 3000 };
};
