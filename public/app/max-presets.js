/* Modelos iniciais. A loja salva uma cópia editável. Preços adicionais em centavos.
   A prévia e o painel consomem exatamente as mesmas etapas. */
(function () {
  'use strict';
  function etapa(n, min, max, ops, free) {
    return { n: n, min: min, max: max, free: free || 0, ops: ops.map(function (entry) {
      var a = typeof entry === 'string' ? [entry] : entry;
      return { n: a[0], p: a[1] || 0, img: a[2] ? 'ing:' + a[2] : '' };
    }) };
  }
  function modelo(t, e, d, etapas) { return { t: t, e: e, d: d, etapas: etapas }; }
  var sabores = [
    ['Mussarela', 0, 'mussarela'], ['Calabresa', 100, 'calabresa'], 'Margherita', ['Frango com catupiry', 300, 'frango-desfiado'],
    ['Portuguesa', 300], ['Quatro queijos', 400], ['Pepperoni', 450], ['Bacon com milho', 350, 'bacon'], ['Vegetariana', 200],
    ['Atum com cebola', 500], ['Carne de sol', 600], ['Chocolate com morango', 550, 'morango']
  ];
  sabores.push(
    ['Frango com milho', 250], ['Calabresa com cebola', 150], ['Bauru', 200], ['Napolitana', 200],
    ['Baiana', 250], ['Toscana', 250], ['Lombo com requeijão', 400], ['Palmito', 350], ['Brócolis com bacon', 350],
    ['Alho e óleo', 150], ['Atum com mussarela', 450], ['Sertaneja', 550], ['Carne seca com abóbora', 550],
    ['Rúcula com tomate seco', 400], ['Camarão com catupiry', 800], ['Coração de frango', 450],
    ['Costela com barbecue', 550], ['Frango com cheddar', 350], ['Abobrinha com parmesão', 350],
    ['Romeu e Julieta', 350], ['Banana com canela', 250], ['Brigadeiro', 350], ['Prestígio', 450],
    ['Doce de leite com coco', 400], ['Chocolate branco', 400], ['Creme de avelã com banana', 600]
  );
  var extras = [['Cheddar', 300, 'cheddar'], ['Bacon', 400, 'bacon'], ['Milho', 150, 'milho'], ['Catupiry', 350, 'requeijao'], ['Tomate', 100, 'tomate'], ['Cebola roxa', 100, 'cebola-roxa'], ['Ovo', 200, 'ovo'], ['Calabresa fatiada', 300], ['Parmesão ralado', 250], ['Tomate seco', 300], ['Pimentão', 100], ['Rúcula', 200], ['Alho frito', 150], ['Pimenta biquinho', 200]];
  var pares = etapa('Escolha três pares', 3, 3, [
    '2 × Hossomaki de salmão', '2 × Kappamaki', '2 × Uramaki Califórnia', ['2 × Philadelphia', 200],
    ['2 × Hot roll', 300], ['2 × Nigiri de salmão', 300], ['2 × Nigiri de camarão', 400],
    ['2 × Sashimi de atum', 500], ['2 × Joy de salmão', 600], ['2 × Uramaki de skin', 150],
    ['2 × Hossomaki de atum', 150], ['2 × Hossomaki de kani', 100], ['2 × Hossomaki de manga', 0],
    ['2 × Uramaki de salmão grelhado', 250], ['2 × Uramaki de camarão', 350], ['2 × Uramaki de atum', 200],
    ['2 × Uramaki de kani crocante', 250], ['2 × Uramaki de shimeji', 200], ['2 × Uramaki de pepino e abacate', 150],
    ['2 × Hot Philadelphia', 350], ['2 × Hot de camarão', 400], ['2 × Hot de shimeji', 300], ['2 × Hot de banana', 200],
    ['2 × Nigiri de atum', 350], ['2 × Nigiri de peixe branco', 250], ['2 × Nigiri de salmão maçaricado', 400],
    ['2 × Nigiri de polvo', 550], ['2 × Nigiri de skin', 200], ['2 × Nigiri de kani', 200],
    ['2 × Sashimi de salmão', 500], ['2 × Sashimi de peixe branco', 450], ['2 × Sashimi de polvo', 650],
    ['2 × Joy de camarão', 600], ['2 × Joy de salmão com maracujá', 650], ['2 × Joy de geleia de pimenta', 600],
    ['2 × Gunkan de ovas', 650], ['2 × Gunkan de atum picante', 500], ['2 × Futomaki de legumes', 150],
    ['2 × Futomaki de salmão', 300], ['2 × Uramaki de salmão com manga', 300]
  ]);
  pares.repeat = true;
  var novos = {
    pizza: modelo('Monte sua pizza', '🍕', 'Meio a meio. O adicional de cada metade soma ao preço da pizza.', [
      etapa('Massa', 1, 1, ['Tradicional', 'Fina', ['Pan', 400], ['Integral', 300]]),
      etapa('Sabor 1ª metade', 1, 1, sabores), etapa('Sabor 2ª metade', 1, 1, sabores),
      etapa('Borda', 1, 1, ['Sem recheio', ['Catupiry', 800, 'requeijao'], ['Cheddar', 800, 'cheddar'], ['Cream cheese', 900], ['Chocolate', 1000]]),
      etapa('Extras', 0, 5, extras.concat([['Azeitona', 150, 'azeitona'], 'Orégano', ['Manjericão', 100], ['Champignon', 300]]))
    ]),
    sushi: modelo('Monte seu sushi', '🍣', 'Cada escolha inclui duas peças. No visual, o cliente pode repetir os pares.', [
      pares,
      etapa('Acompanhamentos', 0, 5, ['Gengibre', 'Wasabi', ['Sunomono', 400], ['Cream cheese', 250], ['Gergelim torrado', 100], ['Cebolinha', 100], ['Couve crispy', 150], ['Alho-poró crocante', 200], ['Cebola crispy', 200], ['Shimeji na manteiga', 750], ['Edamame', 550], ['Conserva de nabo', 200], ['Chips de batata-doce', 200]]),
      etapa('Molhos', 0, 4, [['Shoyu', 100, 'shoyu'], ['Tarê', 150], ['Ponzu', 150], ['Geleia de pimenta', 200], ['Shoyu light', 150], ['Maionese de wasabi', 250], ['Molho agridoce', 150], ['Teriyaki', 150], ['Molho de maracujá', 200], ['Spicy mayo', 250], ['Molho de gergelim', 150]], 1)
    ])
  };

  // As etapas clássicas são copiadas, sem substituir o que a loja já personalizou.
  var adicionais = {
    burger: [
      [['Pão de batata', 150], ['Pão de leite', 100], ['Pão de sal', 0], ['Pão de milho', 150], ['Pão de cebola', 200], ['Pão de queijo', 300], ['Pão integral', 200], ['Pão de fermentação natural', 250]],
      [['Blend de picanha 180 g', 1250], ['Blend de costela 180 g', 1100], ['Linguiça artesanal', 900], ['Hambúrguer de frango', 750], ['Carne de sol', 1200], ['Cupim desfiado', 1200], ['Pernil suíno', 900], ['Hambúrguer de grão-de-bico', 900], ['Hambúrguer de feijão-preto', 900], ['Hambúrguer de lentilha', 900]],
      ['Ponto da casa', 'Não se aplica'],
      [['Queijo coalho', 400], ['Queijo minas padrão', 350], ['Gorgonzola', 500], ['Provolone', 400], ['Queijo do reino', 450], ['Queijo manteiga', 450], ['Queijo brie', 600], ['Cream cheese', 350], ['Requeijão cremoso', 350], ['Queijo vegano', 500]],
      [['Batata palha', 200], ['Milho verde', 150], ['Vinagrete', 200], ['Geleia de bacon', 400], ['Farofa de bacon', 300], ['Rúcula', 150], ['Abacaxi grelhado', 300], ['Tomate seco', 300], ['Couve crocante', 250], ['Pepino', 150], ['Pimenta biquinho', 200], ['Pimenta jalapeño', 250], ['Presunto', 300], ['Calabresa acebolada', 400], ['Cogumelos salteados', 450], ['Cebola crispy', 250], ['Banana-da-terra frita', 350], ['Purê de batata', 200]],
      [['Molho de pimenta', 150], ['Maionese de bacon', 250], ['Maionese de ervas', 200], ['Molho rosé', 150], ['Molho de queijo', 250], ['Geleia de pimenta', 250], ['Mostarda e mel', 200], ['Molho chimichurri', 200], ['Molho de coentro', 150], ['Molho ranch', 200], ['Molho de rapadura', 200]]
    ],
    acai: [
      [['Copo 400 ml', 200], ['Copo 600 ml', 600], ['Pote 1 litro', 1500], ['Tigela 350 ml', 150], ['Tigela 550 ml', 500], ['Barca 1,5 litro', 2500]],
      [['Açaí com guaraná', 0], ['Açaí com leite em pó', 200], ['Açaí com cupuaçu', 250], ['Açaí com cacau', 200], ['Creme de tapioca', 300], ['Creme de maracujá', 300], ['Creme de pitaya', 400], ['Creme de pistache', 500], ['Creme de coco', 300], ['Creme de cajá', 300]],
      [['Abacaxi', 200], ['Coco fresco', 250], ['Pitaya', 350], ['Maçã', 200], ['Mirtilo', 450], ['Amora', 350], ['Maracujá', 300], ['Mamão', 200], ['Caju', 250], ['Graviola', 300], ['Cajá', 250], ['Cereja', 350], ['Pêssego', 300], ['Goiaba', 200]],
      [['Farinha de tapioca', 150], ['Aveia em flocos', 150], ['Chia', 200], ['Linhaça', 150], ['Castanha de caju', 300], ['Castanha-do-pará', 350], ['Flocos de arroz', 150], ['Farofa de biscoito', 150], ['Granulado', 200], ['Cereal de milho', 200], ['Uva-passa', 200], ['Amêndoas', 300], ['Nibs de cacau', 350], ['Flocos de malte', 250], ['Biscoito recheado', 250], ['Suspiro', 250], ['Canudo de wafer', 250]],
      [['Calda de caramelo', 200], ['Calda de frutas vermelhas', 300], ['Calda de maracujá', 250], ['Melado de cana', 200], ['Calda de chocolate branco', 250], ['Geleia de morango', 300], ['Geleia de cupuaçu', 350], ['Calda de leite em pó', 250], ['Calda de avelã', 350]],
      [['Brownie', 500], ['Pedaços de bolo', 350], ['Beijinho', 350], ['Creme de pistache trufado', 600], ['Ganache', 400], ['Pasta de amendoim', 350], ['Chantilly', 300], ['Trufa de chocolate', 500], ['Creme de paçoca', 400], ['Cocada cremosa', 400]]
    ]
  };
  window.MP_PRESETS = novos;
  window.mpPreparePresets = function (classicos) {
    Object.keys(adicionais).forEach(function (k) {
      var c = JSON.parse(JSON.stringify(classicos[k]));
      adicionais[k].forEach(function (items,i) {
        c.etapas[i].ops = c.etapas[i].ops.concat(etapa('',0,1,items).ops);
      });
      novos[k] = c;
    });
    return novos;
  };
})();
