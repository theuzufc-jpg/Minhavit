/* Cardápio: mantém as taxas e a retirada, sem promover a operação de motoboys. */
(function () {
  if (window.MV_MODE !== 'painel') return;
  function removeNodes(html, selectors) {
    if (!html) return html;
    var root = document.createElement('div');
    root.innerHTML = html;
    root.querySelectorAll(selectors).forEach(function (node) { node.remove(); });
    return root.innerHTML;
  }
  if (typeof pEntregas === 'function') {
    var originalEntregas = pEntregas;
    pEntregas = function (s) {
      return removeNodes(originalEntregas(s), '#drvthemes, a[href="#entregador"]');
    };
  }
  if (typeof drawerHTML === 'function') {
    var originalDrawer = drawerHTML;
    drawerHTML = function () {
      return removeNodes(originalDrawer(), '.drvbox');
    };
  }
  if (typeof renderPainel === 'function') {
    var originalPainel = renderPainel;
    renderPainel = function () {
      return removeNodes(originalPainel(), 'a[href="#entregador"]');
    };
  }
  if (typeof VIEWS !== 'undefined' && VIEWS.entregador) {
    VIEWS.entregador = function () { UI.tab = 'menu'; return renderPainel(); };
  }
})();
