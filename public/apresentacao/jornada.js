'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const parts = [...document.querySelectorAll('.steps li')];
  const fields = $('panel').innerHTML;
  const format = cents => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
  const states = [
    { phase: 0, screen: '01 / VISÃO DO CLIENTE', title: 'Faça seu pedido', help: 'Escolha os adicionais e envie o pedido para a cozinha.', status: 'Rascunho', action: 'Enviar pedido de teste' },
    { phase: 1, screen: '02 / FILA DA COZINHA', title: 'Chegou na cozinha', help: 'A equipe recebe os itens e as observações juntos.', status: 'Novo', action: 'Começar preparo', area: 'Fila de novos pedidos' },
    { phase: 1, screen: '02 / FILA DA COZINHA', title: 'Lanche em preparo', help: 'O pedido sai da fila de novos e muda de etapa.', status: 'Em preparo', action: 'Marcar como pronto', area: 'Fila de preparo' },
    { phase: 2, screen: '03 / PAINEL DE DELIVERY', title: 'Pronto para sair', help: 'O balcão vê o pedido pronto para entrega.', status: 'Pronto', action: 'Despachar entrega', area: 'Aguardando despacho' },
    { phase: 2, screen: '03 / PAINEL DE DELIVERY', title: 'Pedido a caminho', help: 'A loja acompanha a entrega pelo painel.', status: 'Saiu para entrega', action: 'Confirmar entrega de teste', area: 'Em rota' },
    { phase: 3, screen: '04 / CAIXA DA LOJA', title: 'Registre o pagamento', help: 'Neste exemplo, o cliente já fez o Pix. Registre a confirmação no caixa.', status: 'Entregue', action: 'Registrar Pix fictício', area: 'Pagamento a registrar', metric: 'A receber' },
    { phase: 4, screen: '05 / RELATÓRIO DO TURNO', title: 'A venda entrou no relatório', help: 'O pedido #104 agora aparece como uma venda paga via Pix.', status: 'Pago · Pix', action: 'Testar de novo', area: '1 venda no turno fictício', metric: 'Total registrado em Pix' },
  ];
  let step = 0, noOnion = true, bacon = false;
  const subtotal = () => 3290 + (bacon ? 400 : 0);
  const options = () => [noOnion ? 'Sem cebola' : '', bacon ? 'Bacon extra' : ''].filter(Boolean).join(' · ') || 'Sem alterações';
  function updateReceipt() {
    $('ticket-options').textContent = options();
    $('subtotal').textContent = format(subtotal());
    $('total').textContent = format(subtotal() + 500);
  }
  function node(tag, content, cls) {
    const e = document.createElement(tag);
    if (content) e.textContent = content;
    if (cls) e.className = cls;
    return e;
  }
  function bindOptions() {
    $('no-onion').checked = noOnion; $('bacon').checked = bacon;
    for (const id of ['no-onion', 'bacon']) $(id).addEventListener('change', () => {
      noOnion = $('no-onion').checked; bacon = $('bacon').checked;
      updateReceipt();
      $('update').textContent = 'Total atualizado: ' + format(subtotal() + 500);
    });
  }
  function render(focus = true) {
    const s = states[step];
    $('launch-trial').hidden = step !== states.length - 1;
    $('screen-label').textContent = s.screen; $('scene-title').textContent = s.title;
    $('scene-help').textContent = s.help; $('badge').textContent = s.status; $('next').textContent = s.action;
    parts.forEach((el, i) => {
      if (i === s.phase) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
      el.classList.toggle('done', i < s.phase);
    });
    if (step === 0) {
      $('panel').innerHTML = fields;
      bindOptions();
    } else {
      const card = node('div', '', 'operation'), row = node('div', '', 'op-row');
      row.append(node('h3', 'Duplo Cheddar · #104'), node('span', s.status, 'status-chip'));
      card.append(node('p', s.area, 'label'), row, node('p', '1 item · ' + options()));
      if (s.metric) {
        const metric = node('div', '', 'metric');
        metric.append(node('span', s.metric), node('b', format(subtotal() + 500)));
        card.append(metric);
      }
      $('panel').replaceChildren(card);
    }
    updateReceipt();
    if (focus) {
      $('scene-title').focus();
      $('update').textContent = 'Pedido #104: ' + s.status;
    }
  }
  function reset() { step = 0; noOnion = true; bacon = false; render(); }
  $('next').addEventListener('click', () => {
    if (step === states.length - 1) { reset(); return; }
    step++;
    render();
  });
  $('reset').addEventListener('click', reset);
  $('next').disabled = $('reset').disabled = false;
  render(false);
})();
