/* Geração de comida 3D pelo painel, revisão e publicação de GLB. */
(function () {
  if (typeof editHTML !== 'function' || typeof sheetHTML !== 'function') return;
  var photos = [], angles = ['Frente', 'Lado direito', 'Costas', 'De cima'], polling = false, busy = false, lastPoll = 0;
  function clearPhotos() { photos.forEach(function (p) { URL.revokeObjectURL(p.url); }); photos = []; }
  function jobHTML(p) {
    var j = p.modelJob;
    if (!j) return '';
    var pending = ['preparando', 'aguardando', 'processando', 'importando', 'erro_importacao'].indexOf(j.status) >= 0;
    if (j.status === 'pronto' && valid(j.modelUrl)) return '<div class="food3d-result"><b>Modelo gerado! Confira antes de publicar.</b>' + viewer({ model3d: j.modelUrl, n: p.n, modelScale: 1 }) + '<small>Gire o modelo e confira formato, ingredientes e proporções. O tamanho na mesa é uma aproximação.</small><button class="btn p" data-act="food3dpublish">Aprovar e publicar neste prato</button></div>';
    if (pending) return '<div class="food3d-result" role="status"><b>' + (j.status === 'erro_importacao' ? 'Falha ao salvar o modelo' : 'Criando o modelo da comida…') + '</b><div class="food3d-bar"><span style="width:' + Math.max(3, Math.min(100, Number(j.progress) || 3)) + '%"></span></div><small>' + (j.status === 'erro_importacao' ? esc(j.error || 'Toque em atualizar para tentar novamente.') : (Number(j.progress) || 0) + '% · Pode fechar esta tela e voltar depois. Não envie outra geração agora.') + '</small><button class="btn sm" data-act="food3drefresh">Atualizar andamento</button></div>';
    return '<div class="food3d-note">' + esc(j.error || 'Não foi possível gerar este modelo. Escolha novas fotos e tente novamente.') + '</div>';
  }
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
      '<div class="food3d-guide"><h4>Crie o 3D aqui mesmo</h4><p>Coloque só a comida em um fundo simples, com luz uniforme. Fotografe ao redor sem mover o prato. Evite mãos, pessoas, pratos vizinhos e objetos no fundo. O resultado é gerado por IA e pode precisar de ajustes.</p><div class="food3d-steps">' + angles.map(function (a, i) { return '<span>' + (i + 1) + '. ' + a + '</span>'; }).join('') + '</div><small>Escolha de 1 a 4 fotos da mesma comida. A primeira deve mostrar a frente. Use as outras na sequência indicada.</small><div class="food3d-actions"><label class="btn sm">Tirar foto<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" data-food3d-photos hidden></label><label class="btn sm">Escolher da galeria<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-food3d-photos hidden></label></div><small>' + photos.length + ' de 4 fotos selecionadas</small>' + (photos.length ? '<div class="food3d-photos">' + photos.map(function (x, i) { return '<div><img src="' + esc(x.url) + '" alt="' + esc(angles[i]) + '"><small>' + esc(angles[i]) + '</small></div>'; }).join('') + '</div><button class="btn sm" data-act="food3dclear">Limpar fotos</button>' : '') + (p.isNew ? '<p class="food3d-note">Salve o prato primeiro. Depois, abra este editor para gerar o modelo.</p>' : window.MV_IS_DEMO ? '<p class="food3d-note">Entre no painel da sua loja para gerar um modelo real.</p>' : window.MV_REAL && !window.MV_REAL.food3dAvailable ? '<p class="food3d-note">A geração aguarda a ativação da MINHAVIT. As fotos não serão enviadas enquanto estiver indisponível.</p>' : '<button class="btn p" data-act="food3dgenerate" ' + (!photos.length || busy ? 'disabled' : '') + '>' + (busy ? 'Enviando fotos…' : 'Gerar comida em 3D') + '</button><small>Uma geração por loja a cada 24 horas nesta fase. O modelo só aparece para seus clientes depois da sua aprovação.</small>') + jobHTML(p) + '</div>' +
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
  ACT.food3dclear = clearPhotos;
  function remember(job, id) { if (!job || !UI.edit || UI.edit.id !== id) return; var sheet = document.querySelector('#ov .sheet'), top = sheet ? sheet.scrollTop : 0; UI.edit.modelJob = job; render(); sheet = document.querySelector('#ov .sheet'); if (sheet) sheet.scrollTop = top; }
  function refresh() {
    var id = UI.edit && UI.edit.id;
    if (!id || UI.edit.isNew || polling || !window.mvApi || window.MV_IS_DEMO) return;
    polling = true; lastPoll = Date.now();
    window.mvApi('/api/painel/food3d?productId=' + encodeURIComponent(id)).then(function (r) { remember(r.job, id); }).catch(function (e) { toast(e.message || 'Não foi possível atualizar o 3D.'); }).finally(function () { polling = false; });
  }
  ACT.food3drefresh = refresh;
  function jpeg(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 1024 / Math.max(w, h)); if (w < 300 || h < 300) { reject(Error('Use fotos com pelo menos 300 pixels de largura e altura.')); return; } var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); var data = c.toDataURL('image/jpeg', 0.72); if (data.length > 1100000) reject(Error('Uma foto ficou grande demais. Escolha uma menor.')); else resolve(data); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(Error('Não foi possível abrir uma das fotos.')); }; img.src = url;
    });
  }
  ACT.food3dgenerate = function () {
    var p = UI.edit; if (!p || p.isNew || busy || !photos.length || !window.mvApi || !window.MV_REAL || !window.MV_REAL.food3dAvailable) return;
    if (p.modelJob && ['preparando', 'aguardando', 'processando', 'importando'].indexOf(p.modelJob.status) >= 0) { toast('Espere a geração atual terminar.'); return; }
    busy = true; var id = p.id; render();
    window.mvSync().then(function (ok) { if (!ok) throw Error('Salve as alterações da loja e tente novamente.'); return Promise.all(photos.map(function (x) { return jpeg(x.file); })); }).then(function (images) { return window.mvApi('/api/painel/food3d', { body: { productId: id, images: images } }); }).then(function (r) { remember(r.job, id); clearPhotos(); toast('Geração iniciada. Acompanhe aqui o andamento.'); }).catch(function (e) { toast(e.message || 'Não foi possível iniciar a geração.'); }).finally(function () { busy = false; render(); });
  };
  ACT.food3dpublish = function () { var p = UI.edit; if (!p || !p.modelJob || !valid(p.modelJob.modelUrl) || busy) return; var id = p.id, url = p.modelJob.modelUrl; busy = true; window.mvReload().then(function () { var target = store().prods.find(function (x) { return x.id === id; }); if (!target) throw Error('Este prato não existe mais.'); target.model3d = url; target.modelScale = 1; return window.mvSync(); }).then(function (ok) { if (!ok) throw Error('Não foi possível salvar. Atualize e tente novamente.'); UI.edit = null; clearPhotos(); render(); toast('Modelo 3D publicado no cardápio.'); }).catch(function (e) { toast(e.message || 'Não foi possível publicar o modelo.'); }).finally(function () { busy = false; }); };
  var close = ACT.closeedit, saveProd = ACT.saveprod;
  ACT.closeedit = function (d) { clearPhotos(); return close(d); };
  ACT.saveprod = function (d) { var x = saveProd(d); if (!UI.edit) clearPhotos(); return x; };
  setInterval(function () { var p = UI.edit; if (p && p.modelJob && ['preparando', 'aguardando', 'processando', 'importando', 'erro_importacao'].indexOf(p.modelJob.status) >= 0 && Date.now() - lastPoll > 7000 && document.visibilityState === 'visible') refresh(); }, 7500);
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
      if (!input.files || photos.length + input.files.length > 4) { toast('Selecione até 4 fotos da mesma comida.'); return; }
      Array.from(input.files).forEach(function (x) { if (/^image\/(jpeg|png|webp)$/.test(x.type) && x.size <= 12e6) photos.push({ file: x, url: URL.createObjectURL(x) }); else toast('Use fotos JPG, PNG ou WebP de até 12 MB.'); });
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
  ACT.newprod = function (d) { clearPhotos(); return np(d); };
  ACT.editprod = function (d) { clearPhotos(); var x = ep(d); setTimeout(refresh, 0); return x; };
})();
