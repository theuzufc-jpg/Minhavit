/* MINHAVIT — liga o app aos dados reais (roda antes do core.js) */
(function () {
  var KEY = 'minhavit-demo-v4';
  try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY + '-ui'); } catch (e) {}
  var seed = window.MV_SEED, R = window.MV_REAL || {}, M = window.MV_MODE;
  window.MV_DEMO = seed(); // lojas de exemplo: só para modelos e produtos de exemplo do cadastro
  var mine = [];
  if (M === 'loja') { try { mine = JSON.parse(localStorage.getItem('mv-pedidos-' + (R.store && R.store.slug)) || '[]'); } catch (e) { mine = []; } }
  window.MV_SEED = function () {
    if (M === 'painel') return { stores: R.store ? [R.store] : [], orders: R.orders || [], seq: 0 };
    if (M === 'pedido') return { stores: [R.store], orders: [R.order], seq: 0 };
    return { stores: [R.store], orders: mine.filter(function (o) { return o && o.token; }), seq: 0 };
  };
})();
