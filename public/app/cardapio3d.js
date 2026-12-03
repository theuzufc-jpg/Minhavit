/* MinhaVit 3D: GLB próprio, prévia e visualização em RA onde houver suporte. */
(function () {
  if (typeof editHTML !== 'function' || typeof sheetHTML !== 'function') return;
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
    var block = '<section class="food3d-editor"><span>✦ MINHAVIT 3D</span><h3>Mostre seu produto em 3D</h3><p>O cliente pode girar o modelo e tentar vê-lo no ambiente em celulares compatíveis.</p>' +
      (valid(p.model3d) ? viewer(p) + '<label class="lbl">Escala do modelo na RA (0,01 a 2)<input class="inp" type="number" min="0.01" max="2" step="0.005" data-in="edit.modelScale" value="' + scale(p) + '"></label><small>Calibre comparando com o produto real. A escala não é medida automaticamente.</small><button class="btn sm" data-act="food3dremove">Remover modelo</button>' : '<p class="food3d-empty">Este item ainda não tem modelo 3D.</p>') +
      '<div class="food3d-steps"><label class="lbl">Largura real (cm)<input class="inp" type="number" min="0.1" max="300" step="0.1" data-in="edit.modelWidthCm" value="' + esc(p.modelWidthCm || '') + '" placeholder="Meça com uma régua"></label><label class="lbl">Altura real (cm)<input class="inp" type="number" min="0.1" max="300" step="0.1" data-in="edit.modelHeightCm" value="' + esc(p.modelHeightCm || '') + '" placeholder="Meça com uma régua"></label></div>' +
      '<label class="btn p">Enviar modelo GLB<input type="file" accept=".glb,model/gltf-binary" data-food3d-upload hidden></label><small>Arquivo .glb de até 25 MB. Salve o item para publicar.</small>' +
      '<p class="food3d-note">A captura guiada funciona dentro da MinhaVit. A geração automática a partir dessas fotos ainda depende de instalar e validar o processador 3D próprio; nenhuma foto é enviada agora.</p>' +
      '<details><summary>Testar o visualizador com um exemplo</summary><p>Use apenas para experimentar. Troque pelo modelo do seu produto antes de publicar.</p><button class="btn sm" data-act="food3dsample">Usar lata de exemplo</button><small>“Coke Can”, simalmaii no Sketchfab, licença CC BY 4.0.</small></details></section>';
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
  ACT.food3dremove = function () { delete UI.edit.model3d; };
  ACT.food3dsample = function () { UI.edit.model3d = '/models/coke_can.glb'; UI.edit.modelScale = 0.045; };
  var oldRender = render;
  render = function () {
    oldRender();
    var sh = UI.sheet, s = sh && sh.sid && store(sh.sid), p = s && s.prods.find(function (x) { return x.id === sh.pid; });
    if (UI.food3d && p && valid(p.model3d)) {
      document.getElementById('ov').insertAdjacentHTML('beforeend', '<div class="food3d-scrim"><div class="food3d-dialog" role="dialog" aria-modal="true" aria-label="Visualização 3D de ' + esc(p.n) + '"><div class="food3d-title"><div><b>' + esc(p.n) + '</b><small>Arraste para girar · aproxime com dois dedos</small></div><button data-act="food3dclose" aria-label="Fechar">×</button></div>' + viewer(p) + (p.modelWidthCm && p.modelHeightCm ? '<p>Medidas informadas pela loja: ' + esc(p.modelWidthCm) + ' cm de largura × ' + esc(p.modelHeightCm) + ' cm de altura.</p>' : '') + '<p>A RA depende do aparelho e do navegador. O tamanho mostrado é aproximado. Feito com MinhaVit 3D.</p>' + (p.model3d === '/models/coke_can.glb' ? '<small>Modelo de exemplo: simalmaii no Sketchfab, CC BY 4.0.</small>' : '') + '</div></div>');
      document.body.style.overflow = 'hidden';
    } else UI.food3d = false;
  };
  document.addEventListener('change', function (e) {
    var input = e.target, f = input.files && input.files[0];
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
})();
