/* Modelos reais GLB no cardápio e fotos de referência locais para a modelagem. */
(function () {
  if (typeof editHTML !== 'function' || typeof sheetHTML !== 'function') return;
  var photos = [], angles = ['Frente', 'Direita', 'Costas', 'Esquerda', 'De cima', 'Detalhes'];
  function valid(url) {
    if (url === '/models/coke_can.glb') return true;
    try { var u = new URL(url), b = new URL(window.MV_ASSET_ORIGIN); return u.protocol === 'https:' && u.origin === b.origin && /\/storage\/v1\/object\/public\/public\/lojas\/\d+\/\d+-[a-f0-9]{8}\.glb$/.test(u.pathname) && !u.search && !u.hash; } catch (_) { return false; }
  }
  function scale(p) { var n = Number(p.modelScale); return n >= 0.01 && n <= 2 ? n : p.model3d === '/models/coke_can.glb' ? 0.045 : 1; }
  function viewer(p) { var k = scale(p); return '<model-viewer class="food3d-viewer" src="' + esc(p.model3d) + '" alt="Modelo 3D de ' + esc(p.n || 'prato') + '" scale="' + k + ' ' + k + ' ' + k + '" camera-controls auto-rotate ar ar-modes="webxr scene-viewer quick-look" shadow-intensity="1" touch-action="pan-y"><button slot="ar-button" class="food3d-ar">Ver na mesa ↗</button></model-viewer>'; }
  var oldEdit = editHTML;
  editHTML = function () {
    var html = oldEdit(), p = UI.edit;
    if (!p || store().tipo !== 'comida') return html;
    var block = '<section class="food3d-editor"><span>✦ CARDÁPIO 3D</span><h3>Mostre o prato em 3D</h3><p>O cliente pode girar o prato e, em celulares compatíveis, vê-lo na mesa.</p>' +
      (valid(p.model3d) ? viewer(p) + '<label class="lbl">Escala do modelo na mesa (0,01 a 2)<input class="inp" type="number" min="0.01" max="2" step="0.005" data-in="edit.modelScale" value="' + scale(p) + '"></label><small>Ajuste a escala conforme as dimensões reais do prato. O tamanho da lata de exemplo já vem calibrado.</small><button class="btn sm" data-act="food3dremove">Remover modelo</button>' : '<p class="food3d-empty">Este item ainda não tem modelo 3D.</p>') +
      '<label class="btn p">Enviar modelo GLB<input type="file" accept=".glb,model/gltf-binary" data-food3d-upload hidden></label><small>Arquivo .glb de até 25 MB. Salve o item para publicar.</small>' +
      '<div class="food3d-guide"><h4>Como criar o modelo do seu prato</h4><p>Coloque apenas a comida sobre um fundo simples, com luz uniforme. Fotografe ao redor sem mover o prato. Evite mãos, pessoas, pratos vizinhos e objetos no fundo.</p><div class="food3d-steps">' + angles.map(function (a, i) { return '<span>' + (i + 1) + '. ' + a + '</span>'; }).join('') + '</div><label class="btn sm">Selecionar fotos de referência<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-food3d-photos hidden></label><small>' + photos.length + ' fotos selecionadas neste aparelho</small>' + (photos.length ? '<div class="food3d-photos">' + photos.map(function (x) { return '<img src="' + esc(x) + '" alt="Foto de referência">'; }).join('') + '</div><button class="btn sm" data-act="food3dclear">Limpar fotos</button>' : '') + '<p class="food3d-note">A geração automática pelas fotos ainda não está disponível. Para publicar o 3D, gere um GLB num programa de reconstrução e envie acima. Estas fotos permanecem só neste aparelho durante esta edição.</p></div>' +
      '<details><summary>Testar com uma lata de exemplo</summary><p>Use para experimentar. Troque pelo modelo da sua comida antes de publicar.</p><button class="btn sm" data-act="food3dsample">Usar exemplo</button><small>“Coke Can”, simalmaii no Sketchfab, licença CC BY 4.0.</small></details></section>';
    return html.replace('<div class="row" style="justify-content:space-between;margin-top:8px">', block + '<div class="row" style="justify-content:space-between;margin-top:8px">');
  };
  var oldSheet = sheetHTML;
  sheetHTML = function () {
    var h = oldSheet(), sh = UI.sheet, s = sh && sh.sid && store(sh.sid), p = s && s.prods.find(function (x) { return x.id === sh.pid; });
    if (!p || s.tipo !== 'comida' || !valid(p.model3d)) return h;
    return h.replace('<div style="padding:18px 18px 8px">', '<div class="food3d-cta"><button class="btn p" data-act="food3dopen">✦ Girar em 3D · Ver na mesa</button></div><div style="padding:18px 18px 8px">');
  };
  ACT.food3dopen = function () { UI.food3d = true; };
  ACT.food3dclose = function () { UI.food3d = false; };
  ACT.food3dremove = function () { delete UI.edit.model3d; };
  ACT.food3dsample = function () { UI.edit.model3d = '/models/coke_can.glb'; UI.edit.modelScale = 0.045; };
  ACT.food3dclear = function () { photos.forEach(URL.revokeObjectURL); photos = []; };
  var close = ACT.closeedit, saveProd = ACT.saveprod;
  ACT.closeedit = function (d) { ACT.food3dclear(); return close(d); };
  ACT.saveprod = function (d) { var x = saveProd(d); if (!UI.edit) ACT.food3dclear(); return x; };
  var oldRender = render;
  render = function () {
    oldRender();
    var sh = UI.sheet, s = sh && sh.sid && store(sh.sid), p = s && s.prods.find(function (x) { return x.id === sh.pid; });
    if (UI.food3d && p && valid(p.model3d)) {
      document.getElementById('ov').insertAdjacentHTML('beforeend', '<div class="food3d-scrim"><div class="food3d-dialog" role="dialog" aria-modal="true" aria-label="Visualização 3D de ' + esc(p.n) + '"><div class="food3d-title"><div><b>' + esc(p.n) + '</b><small>Arraste para girar · aproxime com dois dedos</small></div><button data-act="food3dclose" aria-label="Fechar">×</button></div>' + viewer(p) + '<p>Em celulares compatíveis, toque em “Ver na mesa” e permita o uso da câmera. O tamanho é aproximado e pode variar conforme o aparelho.</p>' + (p.model3d === '/models/coke_can.glb' ? '<small>Modelo de exemplo: simalmaii no Sketchfab, CC BY 4.0.</small>' : '') + '</div></div>');
      document.body.style.overflow = 'hidden';
    } else UI.food3d = false;
  };
  document.addEventListener('change', function (e) {
    var input = e.target, f = input.files && input.files[0];
    if (input.hasAttribute('data-food3d-photos')) {
      if (!input.files || photos.length + input.files.length > 40) { toast('Selecione até 40 fotos.'); return; }
      Array.from(input.files).forEach(function (x) { if (/^image\/(jpeg|png|webp)$/.test(x.type) && x.size <= 12e6) photos.push(URL.createObjectURL(x)); });
      render(); return;
    }
    if (!input.hasAttribute('data-food3d-upload') || !f) return;
    if (!/\.glb$/i.test(f.name) || f.size > 25e6 || f.size < 20) { toast('Selecione um GLB de até 25 MB.'); return; }
    f.slice(0, 12).arrayBuffer().then(function (buf) {
      var v = new DataView(buf);
      if (v.getUint32(0, true) !== 0x46546c67 || v.getUint32(4, true) !== 2 || v.getUint32(8, true) !== f.size) throw Error('Arquivo GLB inválido.');
      if (!window.MV_REAL || !window.MV_REAL.supabaseUrl) throw Error('Entre no painel da loja para enviar.');
      toast('Enviando modelo…');
      return window.mvApi('/api/painel/upload', { body: { contentType: 'model/gltf-binary' } }).then(function (u) {
        return fetch(window.MV_REAL.supabaseUrl + '/storage/v1/object/upload/sign/public/' + u.path + '?token=' + encodeURIComponent(u.token), { method: 'PUT', headers: { 'Content-Type': 'model/gltf-binary', 'x-upsert': 'false' }, body: f }).then(function (r) { if (!r.ok) throw Error('Falha no envio. Tente um arquivo menor.'); if (UI.edit) { UI.edit.model3d = u.url; render(); toast('Modelo carregado. Salve o item para publicar.'); } });
      });
    }).catch(function (err) { toast(err.message || 'Não foi possível abrir o modelo.'); });
  });
  var steps = wizSteps;
  wizSteps = function (w) { w.ramo = 'cardapio'; if (w.ent) w.ent.brasil = false; return steps(w).filter(function (x) { return x !== 'ramo' && x !== 'brasil'; }); };
  var np = ACT.newprod, ep = ACT.editprod;
  ACT.newprod = function (d) { ACT.food3dclear(); return np(d); };
  ACT.editprod = function (d) { ACT.food3dclear(); return ep(d); };
})();
