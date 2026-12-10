/* MinhaVit 3D: GLB próprio, prévia e visualização em RA onde houver suporte. */
(function () {
  if (typeof editHTML !== 'function' || typeof sheetHTML !== 'function') return;
  var wait = null, sending = false;
  function activeStoreId() { var s = typeof store === 'function' && store(); return s && s.id != null ? String(s.id) : null; }
  function confirmed(r) { return !!(r && typeof r.requestedAt === 'string' && r.requestedAt.trim()); }
  function homeCard() {
    var joined = confirmed(wait) && wait.storeId === activeStoreId();
    var position = joined && Number.isSafeInteger(wait.position) && wait.position > 0 ? wait.position : null;
    return '<section class="mv3d-hero' + (joined ? ' mv3d-hero--joined' : '') + '" aria-label="Mypeddi 3D, lista de interesse"><div class="mv3d-photo" role="img" aria-label="Hambúrguer em um celular sobre a mesa"></div>' +
      '<div class="mv3d-copy"><span class="mv3d-eyebrow"><i></i> Mypeddi 3D <span>EM PREPARAÇÃO</span></span>' +
      '<h2>O cardápio que dá vontade de tocar.</h2><p>Imagine seus pratos ganhando vida na tela do cliente. A criação de modelos 3D dentro da Mypeddi está em desenvolvimento.</p>' +
      (joined ? '<div class="mv3d-joined" role="status">✓ Sua loja está na lista de interesse' + (position ? ' · posição ' + position : '') + '</div>' : '<button type="button" class="mv3d-action" data-act="food3djoin">Quero entrar na lista <span aria-hidden="true">↗</span></button>') +
      '<small>Inscrição gratuita. A geração ainda não está disponível; não há data ou vaga garantida.</small></div></section>';
  }
  if (window.MV_MODE === 'painel' && !window.MV_IS_DEMO && window.mvApi) {
    var loadedStoreId = activeStoreId();
    if (loadedStoreId) window.mvApi('/api/painel/food3d/waitlist').then(function (r) {
      if (loadedStoreId !== activeStoreId() || (wait && wait.storeId === loadedStoreId)) return;
      if (confirmed(r)) wait = { storeId: loadedStoreId, requestedAt: r.requestedAt, position: r.position };
      if (UI.tab === 'inicio') render();
    }).catch(function () {});
  }
  ACT.food3djoin = function () {
    var requestedStoreId = activeStoreId();
    if (sending || (confirmed(wait) && wait.storeId === requestedStoreId)) return 'nav';
    if (!window.mvApi || window.MV_IS_DEMO || !requestedStoreId) { toast('Entre na sua loja para participar da lista.'); return 'nav'; }
    sending = true;
    window.mvApi('/api/painel/food3d/waitlist', { body: {} }).then(function (r) {
      if (requestedStoreId !== activeStoreId()) return;
      if (!confirmed(r)) throw new Error('A inscrição ainda não foi confirmada. Tente novamente.');
      wait = { storeId: requestedStoreId, requestedAt: r.requestedAt, position: r.position };
      if (UI.tab === 'inicio') render();
      toast('Sua loja entrou na lista de interesse.');
    })
      .catch(function (e) { toast(e.message || 'Não foi possível entrar na lista.'); }).finally(function () { sending = false; });
    return 'nav';
  };
  if (typeof pInicio === 'function') {
    var originalInicio = pInicio;
    pInicio = function (s) { return s.tipo === 'comida' ? homeCard() + originalInicio(s) : originalInicio(s); };
  }
  function valid(url) {
    if (url === '/models/coke_can.glb') return true;
    try {
      var u = new URL(url), b = new URL(window.MV_ASSET_ORIGIN);
      return u.protocol === 'https:' && u.origin === b.origin && /\/storage\/v1\/object\/public\/public\/lojas\/\d+\/\d+-[a-f0-9]{8}\.glb$/.test(u.pathname) && !u.search && !u.hash;
    } catch (_) { return false; }
  }
  function scale(p) {
    var n = Number(p.modelScale);
    return n >= 0.01 && n <= 2 ? n : p.model3d === '/models/coke_can.glb' ? 0.045 : 1;
  }
  function viewer(p) {
    var k = scale(p);
    return '<model-viewer class="food3d-viewer" src="' + esc(p.model3d) + '" alt="Modelo 3D de ' + esc(p.n || 'produto') + '" scale="' + k + ' ' + k + ' ' + k + '" camera-controls auto-rotate ar ar-modes="webxr scene-viewer quick-look" shadow-intensity="1" touch-action="pan-y"><button slot="ar-button" class="food3d-ar">Ver no ambiente ↗</button></model-viewer>';
  }
  var sheet = sheetHTML;
  sheetHTML = function () {
    var h = sheet(), sh = UI.sheet, s = sh && sh.sid && store(sh.sid), p = s && s.prods.find(function (x) { return x.id === sh.pid; });
    if (!p || !valid(p.model3d)) return h;
    return h.replace('<div style="padding:18px 18px 8px">', '<div class="food3d-cta"><button class="btn p" data-act="food3dopen">✦ Girar em 3D · Ver no ambiente</button></div><div style="padding:18px 18px 8px">');
  };
  ACT.food3dopen = function () { UI.food3d = true; };
  ACT.food3dclose = function () { UI.food3d = false; };
  var oldRender = render;
  render = function () {
    oldRender();
    if (window.MV_MODE === 'painel' && UI.tab === 'inicio') {
      var card = document.querySelector('.pn .main > .mv3d-hero--joined');
      if (card && card !== card.parentNode.lastElementChild) card.parentNode.appendChild(card);
    }
    var sh = UI.sheet, s = sh && sh.sid && store(sh.sid), p = s && s.prods.find(function (x) { return x.id === sh.pid; });
    if (UI.food3d && p && valid(p.model3d)) {
      document.getElementById('ov').insertAdjacentHTML('beforeend', '<div class="food3d-scrim"><div class="food3d-dialog" role="dialog" aria-modal="true" aria-label="Visualização 3D de ' + esc(p.n) + '"><div class="food3d-title"><div><b>' + esc(p.n) + '</b><small>Arraste para girar · aproxime com dois dedos</small></div><button data-act="food3dclose" aria-label="Fechar">×</button></div>' + viewer(p) + (p.modelWidthCm && p.modelHeightCm ? '<p>Medidas informadas pela loja: ' + esc(p.modelWidthCm) + ' cm de largura × ' + esc(p.modelHeightCm) + ' cm de altura.</p>' : '') + '<p>A RA depende do aparelho e do navegador. O tamanho mostrado é aproximado. Feito com Mypeddi 3D.</p>' + (p.model3d === '/models/coke_can.glb' ? '<small>Modelo de exemplo: simalmaii no Sketchfab, CC BY 4.0.</small>' : '') + '</div></div>');
      document.body.style.overflow = 'hidden';
    } else UI.food3d = false;
  };
})();
