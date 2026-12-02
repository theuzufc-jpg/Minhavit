/* Histórico do cliente para todos os modelos de cardápio e vitrine. */
(function () {
  if (window.MV_MODE !== 'loja' || window.MV_IS_DEMO) return;

  function status(o, s) {
    if (o.cancelado) return 'Cancelado';
    if (o.etapa === 0) return 'Aguardando pagamento';
    if (o.etapa === 1) return 'Pedido recebido';
    return etapas(o, s)[o.etapa] || 'Pedido recebido';
  }
  function payment(o) {
    var p = o.pag || {};
    if (p.status === 'pago') return 'Pagamento confirmado';
    if (p.metodo === 'pix' || p.metodo === 'pixmanual' || p.metodo === 'pixzap') return 'Pix aguardando confirmação';
    return 'Pagamento na entrega ou retirada';
  }
  function history(s) {
    var list = ordersOf(s.id).filter(function (o) { return o.token; }).slice(0, 20);
    return '<div class="sf mv-history ' + sfCls(s) + '" style="' + vars(s) + ';min-height:100vh">' +
      '<div class="top"><div class="wrap"><button class="mv-back" data-act="mvordersback" aria-label="Voltar à loja">' + ic('back', 20) + '</button><strong class="ttl">Meus pedidos</strong></div></div>' +
      '<main class="mv-orders-content"><h1>Meus pedidos</h1><p>Pedidos feitos nesta loja usando este navegador. O andamento atualiza automaticamente.</p>' +
      (list.length ? list.map(function (o) {
        var d = new Date(o.criado || Date.now());
        return '<a class="mv-order-card" href="/pedido/' + esc(o.token) + '"><span class="mv-order-top"><strong>Pedido #' + esc(String(o.num || '')) + '</strong><span>' + esc(d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })) + '</span></span>' +
          '<span class="mv-order-state">' + esc(status(o, s)) + '</span><span class="mv-order-payment">' + esc(payment(o)) + '</span>' +
          '<span class="mv-order-bottom"><b>' + brl(o.total || 0) + '</b><span>Ver acompanhamento ' + ic('back', 15) + '</span></span></a>';
      }).join('') : '<div class="mv-orders-empty">' + ic('receipt', 38) + '<h2>Nenhum pedido neste aparelho</h2><p>Depois de comprar, seus pedidos aparecerão aqui. Se você pediu em outro aparelho, use o link de acompanhamento recebido naquele momento.</p></div>') +
      '<button class="mv-orders-shop" data-act="mvordersback">Voltar à loja</button></main></div>';
  }

  var old = renderLoja;
  renderLoja = function (s, preview) {
    if (preview || UI.ckStep) return old(s, preview);
    if (UI.mvOrderHistory) return history(s);
    var h = old(s, preview);
    if (typeof apOn === 'function' && apOn(s, 'nav')) return h;
    var top = topBar(s);
    return h.replace(top, top + '<div class="mv-orders-strip"><button data-act="mvordersopen">' + ic('receipt', 18) + ' Meus pedidos</button></div>');
  };
  ACT.mvordersopen = function () { UI.mvOrderHistory = true; UI.sheet = null; window.scrollTo(0, 0); };
  ACT.mvordersback = function () { UI.mvOrderHistory = false; window.scrollTo(0, 0); };
  render();
})();
