# Cardápios por nicho

A loja nova pode escolher 24 nichos de alimentação ou Outro. Perfis sugerem categorias e layouts existentes e mantêm o cadastro de uma loja nova sem produtos publicados. Lojas existentes encontram os controles nos lugares em que são usados: **Menu → Ajustes → Tipo de negócio**, **Cardápio → Categorias e exemplos** e **Menu → Aparência → Designs → Modelos recomendados**.

Em Ajustes, salvar até quatro perfis adiciona sugestões de grupos ao editor; aplicar visual altera template/paleta e não produtos, pagamentos ou QR Codes; adicionar categorias reaproveita os nomes existentes; e adicionar rascunhos copia apenas exemplos ausentes. Exemplos estão desativados, contam para o limite do plano e ficam fora do JSON público enquanto inativos. O lojista deve revisar preço, foto, texto e complementos antes de ativar. O nicho Outro dá acesso ao editor comum. Não há troca de plano ou nova cobrança.

**Disponibilidade do item** no editor define quais dias e intervalos aceitam pedidos, no fuso da Bahia. Vale para checkout comum, comanda e sabores da pizza. O servidor verifica o momento de envio do pedido; a função não reserva capacidade para um horário de retirada futuro e não reinicia estoque do dia. Não há reserva de fornadas, recorrência ou calendário de encomendas com antecedência mínima nesta entrega. Esses pontos não são simulados.

A ficha ampliada é adaptativa: modelo Açaí da Vila e itens com montagem longa ou peso na tela inteira móvel, fichas simples compactas e desktop como antes. A lista de interesse 3D move seu card para o final da página Início após confirmação, guardando a posição real. Equipe tem abas para pedidos e comandas, filtros por etapa e controles compactos; permissões, APIs de pedido, alertas e pagamentos permanecem com as regras existentes.

Testes básicos: `node --test tests/*` e `npm run build`. Ao testar o painel no navegador, use loja/servidor de teste; não envie pedido, captação ou pagamento de produção só para conferir o visual.
