/* MinhaVit 3D: GLB próprio, prévia e visualização em RA onde houver suporte. */
(function () {
  if (typeof editHTML !== 'function' || typeof sheetHTML !== 'function') return;
  var wait = null, waitOpen = false, sending = false;
  function waitCard() {
    var joined = wait && wait.requestedAt;
    return '<section class="food3d-editor food3d-wait"><span>✦ MINHAVIT 3D</span><h3>Seus pratos em 3D, em breve</h3>' +
      '<p>A geração de comida em 3D está em preparação. Entre na lista de interesse para receber novidades. A inscrição não cobra nada nem libera geração agora.</p>' +
      (joined ? '<strong>✓ Sua loja está na lista' + (wait.position ? ' · posição ' + wait.position : '') + '</strong><small>Vamos falar com as primeiras lojas antes de abrir a criação. Não há data de liberação ou vaga garantida.</small>' : '<button class="btn p" data-act="food3djoin">Quero entrar na lista</button>') +
      '<small>Enquanto isso, continue cadastrando fotos e produtos normalmente.</small></section>';
  }
  if (window.MV_MODE === 'painel' && !window.MV_IS_DEMO && window.mvApi) {
    window.mvApi('/api/painel/food3d/waitlist').then(function (r) { wait = r; render(); }).catch(function () {});
  }
  ACT.food3djoin = function () {
    if (sending || (wait && wait.requestedAt)) return 'nav';
    if (!window.mvApi || window.MV_IS_DEMO) { toast('Entre na sua loja para participar da lista.'); return 'nav'; }
    sending = true;
    window.mvApi('/api/painel/food3d/waitlist', { body: {} }).then(function (r) { wait = r; render(); toast('Sua loja entrou na lista de interesse.'); })
      .catch(function (e) { toast(e.message || 'Não foi possível entrar na lista.'); }).finally(function () { sending = false; });
    return 'nav';
  };
  ACT.food3dwaitopen = function () { waitOpen = true; };
  ACT.food3dwaitclose = function () { waitOpen = false; };
  if (typeof pMenu === 'function') {
    var menu = pMenu;
    pMenu = function (s) {
      var h = menu(s);
      if (s.tipo !== 'comida') return h;
      return h.replace(/<\/div>$/, '<button data-act="food3dwaitopen"><span class="eic" style="background:#f2eaff;color:#6843a5">✦</span><span><b>MinhaVit 3D</b><small>Lista de interesse · geração em breve</small></span></button></div>');
    };
    if (typeof XT !== 'undefined') XT.menu = function (s) { return pMenu(s); };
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
  var edit = editHTML;
  editHTML = function () {
    var html = edit(), p = UI.edit;
    if (!p) return html;
    if (window.MV_MODE !== 'painel' || store().tipo !== 'comida') return html;
    var block = waitCard() + (valid(p.model3d) ? '<section class="food3d-editor"><span>MODELO EXISTENTE</span><p>Este item já possui um modelo publicado. A visualização permanece disponível para clientes.</p>' + viewer(p) + '</section>' : '');
    return html.replace('<div class="row" style="justify-content:space-between;margin-top:8px">', block + '<div class="row" style="justify-content:space-between;margin-top:8px">');
  };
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
    var sh = UI.sheet, s = sh && sh.sid && store(sh.sid), p = s && s.prods.find(function (x) { return x.id === sh.pid; });
    if (UI.food3d && p && valid(p.model3d)) {
      document.getElementById('ov').insertAdjacentHTML('beforeend', '<div class="food3d-scrim"><div class="food3d-dialog" role="dialog" aria-modal="true" aria-label="Visualização 3D de ' + esc(p.n) + '"><div class="food3d-title"><div><b>' + esc(p.n) + '</b><small>Arraste para girar · aproxime com dois dedos</small></div><button data-act="food3dclose" aria-label="Fechar">×</button></div>' + viewer(p) + (p.modelWidthCm && p.modelHeightCm ? '<p>Medidas informadas pela loja: ' + esc(p.modelWidthCm) + ' cm de largura × ' + esc(p.modelHeightCm) + ' cm de altura.</p>' : '') + '<p>A RA depende do aparelho e do navegador. O tamanho mostrado é aproximado. Feito com MinhaVit 3D.</p>' + (p.model3d === '/models/coke_can.glb' ? '<small>Modelo de exemplo: simalmaii no Sketchfab, CC BY 4.0.</small>' : '') + '</div></div>');
      document.body.style.overflow = 'hidden';
    } else UI.food3d = false;
    if (waitOpen && window.MV_MODE === 'painel') {
      document.getElementById('ov').insertAdjacentHTML('beforeend', '<div class="food3d-scrim"><div class="food3d-dialog" role="dialog" aria-modal="true" aria-label="Lista MinhaVit 3D"><div class="food3d-title"><b>MinhaVit 3D</b><button data-act="food3dwaitclose" aria-label="Fechar">×</button></div>' + waitCard() + '</div></div>');
    }
  };
})();
