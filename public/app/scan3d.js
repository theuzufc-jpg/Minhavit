/* Captura guiada local. Fotos só saem do aparelho quando houver um processador 3D configurado. */
(function () {
  if (typeof ACT === 'undefined' || typeof editHTML !== 'function') return;
  var phases = [
    { name: 'Volta 1 · altura da mesa', count: 8, tip: 'Ande devagar em volta da comida, mantendo a câmera na mesma altura.' },
    { name: 'Volta 2 · 45 graus acima', count: 8, tip: 'Levante um pouco o celular e dê outra volta sem mover o prato.' },
    { name: 'Volta 3 · vista superior', count: 4, tip: 'Fotografe de cima, movendo-se entre quatro lados.' },
    { name: 'Detalhes', count: 4, tip: 'Aproxime-se do alimento sem cortar partes importantes.' }
  ];
  var scan = null;
  function phase(n) { return n < 8 ? 0 : n < 16 ? 1 : n < 20 ? 2 : 3; }
  function stop() { if (!scan) return; clearTimeout(scan.timer); if (scan.stream) scan.stream.getTracks().forEach(function (t) { t.stop(); }); scan.stream = null; scan.running = false; }
  function dispose() { stop(); if (scan) scan.photos.forEach(function (p) { URL.revokeObjectURL(p.url); }); scan = null; }
  function escText(s) { return esc(String(s || '')); }
  function screen() {
    if (!scan) return '';
    var n = scan.photos.length, q = phase(Math.min(n, 23)), info = phases[q], isReady = n === 24;
    return '<div class="mvscan" role="dialog" aria-modal="true" aria-label="MinhaVit 3D - captura guiada"><div class="mvscan-panel"><header><b>✦ MinhaVit 3D</b><button data-act="scanClose" aria-label="Fechar a captura">×</button></header>' +
      (scan.step === 'intro' ? '<div class="mvscan-intro"><span>📸</span><h2>Fotografe seu produto por todos os lados</h2><p>24 fotos guiadas, feitas com a câmera dentro da MinhaVit. O produto fica parado; você anda ao redor.</p><ol><li>Use fundo simples e luz da janela.</li><li>Se quiser referência de tamanho, use uma régua. Não fotografe cartão bancário.</li><li>Mostre apenas o produto, sem mãos ou outros itens.</li></ol><button class="btn p" data-act="scanStart">Abrir câmera</button><small>As fotos ficam neste aparelho durante a captura. A geração automática ainda depende de um servidor 3D próprio.</small></div>' :
      '<div class="mvscan-stage"><div class="mvscan-progress"><b>' + (isReady ? '24 fotos capturadas' : 'Foto ' + (n + 1) + ' de 24') + '</b><span>' + escText(info.name) + '</span><div><i style="width:' + Math.round(n / 24 * 100) + '%"></i></div></div><div class="mvscan-camera"><video id="mvscan-video" autoplay muted playsinline></video><div class="mvscan-ring" aria-hidden="true"></div><span id="mvscan-alert">' + escText(scan.message || (isReady ? 'Confira as fotos abaixo.' : info.tip)) + '</span></div><div class="mvscan-controls">' + (isReady ? '<button class="btn p" data-act="scanReview">Conferir fotos</button>' : scan.running ? '<button class="btn" data-act="scanPause">Pausar</button><button class="btn" data-act="scanManual">Capturar mesmo assim</button>' : '<button class="btn p" data-act="scanContinue">' + (n ? 'Continuar' : 'Começar fotos') + '</button>') + (n && !scan.running ? '<button class="btn" data-act="scanRetake">Refazer última</button>' : '') + '</div><div class="mvscan-thumbs">' + scan.photos.map(function (p, i) { return '<img src="' + p.url + '" alt="Foto ' + (i + 1) + '">'; }).join('') + '</div>' + (isReady ? '<p class="mvscan-honest">Captura concluída. A qualidade e o tamanho real ainda precisam ser conferidos; as fotos não foram enviadas para geração.</p>' : '<p class="mvscan-honest">A checagem de luz e nitidez é uma estimativa. A posição de cada ângulo depende de você seguir as instruções.</p>') + '</div>') + '</div></div>';
  }
  function draw() {
    var old = document.querySelector('.mvscan'); if (old) old.remove();
    if (!scan) return;
    document.body.insertAdjacentHTML('beforeend', screen());
    var v = document.getElementById('mvscan-video'); if (v && scan.stream) { v.srcObject = scan.stream; v.play().catch(function () {}); }
  }
  function message(t) { if (!scan) return; scan.message = t; var e = document.getElementById('mvscan-alert'); if (e) e.textContent = t; }
  function progress() {
    if (!scan) return;
    var n = scan.photos.length, root = document.querySelector('.mvscan'); if (!root) return;
    var count = root.querySelector('.mvscan-progress b'), label = root.querySelector('.mvscan-progress span'), bar = root.querySelector('.mvscan-progress i'), thumbs = root.querySelector('.mvscan-thumbs');
    if (count) count.textContent = 'Foto ' + (n + 1) + ' de 24';
    if (label) label.textContent = phases[phase(n)].name;
    if (bar) bar.style.width = Math.round(n / 24 * 100) + '%';
    if (thumbs) { var p = scan.photos[n - 1]; thumbs.insertAdjacentHTML('beforeend', '<img src="' + p.url + '" alt="Foto ' + n + '">'); }
  }
  function brightness(ctx, w, h) {
    var pix = ctx.getImageData(0, 0, w, h).data, sum = 0, edges = 0, count = 0;
    for (var y = 4; y < h - 4; y += 8) for (var x = 4; x < w - 4; x += 8) {
      var k = (y * w + x) * 4, a = (pix[k] * 3 + pix[k + 1] * 6 + pix[k + 2]) / 10;
      var b = (pix[k + 32] * 3 + pix[k + 33] * 6 + pix[k + 34]) / 10;
      sum += a; edges += Math.abs(a - b); count++;
    }
    return { light: sum / count, edge: edges / count };
  }
  function snap() {
    if (!scan || !scan.running || !scan.stream) return;
    var v = document.getElementById('mvscan-video'); if (!v || v.readyState < 2) { scan.timer = setTimeout(snap, 1000); return; }
    var canvas = document.createElement('canvas'), w = Math.min(960, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth);
    if (!w || !h) { scan.timer = setTimeout(snap, 1000); return; }
    canvas.width = w; canvas.height = h; var ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(v, 0, 0, w, h);
    var quality = brightness(ctx, w, h);
    if (!scan.manual && quality.light < 45) { message('Está escuro. Aproxime-se da janela e tente de novo.'); scan.timer = setTimeout(snap, 1200); return; }
    if (!scan.manual && quality.edge < 4) { message('Poucos detalhes visíveis. Aproxime-se e mantenha o celular firme.'); scan.timer = setTimeout(snap, 1200); return; }
    scan.manual = false;
    canvas.toBlob(function (blob) {
      if (!scan || !scan.running || !blob) return;
      scan.photos.push({ blob: blob, url: URL.createObjectURL(blob) });
      var n = scan.photos.length;
      if (n === 24 || n === 8 || n === 16 || n === 20) { scan.running = false; message(n === 24 ? 'Captura concluída. Confira as 24 fotos.' : 'Etapa concluída. Reposicione o celular para a próxima volta.'); draw(); }
      else { message(phases[phase(n)].tip); progress(); scan.timer = setTimeout(snap, 1200); }
    }, 'image/jpeg', .78);
  }
  var edit = editHTML;
  editHTML = function () {
    var html = edit(), p = UI.edit;
    if (!p) return html;
    return html.replace('<section class="food3d-editor">', '<section class="food3d-editor"><button class="btn p mvscan-entry" data-act="scanOpen">📸 Capturar 24 fotos com a câmera da MinhaVit</button>');
  };
  ACT.scanOpen = function () { dispose(); scan = { step: 'intro', photos: [], stream: null, running: false, timer: null, message: '' }; draw(); return 'nav'; };
  ACT.scanStart = function () {
    if (!scan) return 'nav';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { message('Este navegador não oferece acesso à câmera. Abra em HTTPS num celular compatível.'); return 'nav'; }
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } } }).then(function (stream) {
      if (!scan) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      scan.stream = stream; scan.step = 'camera'; scan.message = phases[0].tip; draw();
    }).catch(function () { if (scan) { scan.step = 'camera'; draw(); message('Permita a câmera no navegador e tente novamente.'); } });
    return 'nav';
  };
  ACT.scanContinue = function () { if (!scan) return 'nav'; if (!scan.stream) { ACT.scanStart(); return 'nav'; } scan.running = true; draw(); scan.timer = setTimeout(snap, 500); return 'nav'; };
  ACT.scanPause = function () { if (scan) { scan.running = false; clearTimeout(scan.timer); draw(); } return 'nav'; };
  ACT.scanManual = function () { if (scan && scan.running) { clearTimeout(scan.timer); scan.manual = true; snap(); } return 'nav'; };
  ACT.scanRetake = function () { if (scan && scan.photos.length) { var p = scan.photos.pop(); URL.revokeObjectURL(p.url); draw(); } return 'nav'; };
  ACT.scanReview = function () { if (scan && scan.photos.length === 24) { stop(); draw(); } return 'nav'; };
  ACT.scanClose = function () { if (scan && scan.photos.length && !window.confirm('Descartar as fotos desta captura? Elas ainda não foram enviadas.')) return 'nav'; dispose(); draw(); return 'nav'; };
  window.addEventListener('pagehide', dispose);
  document.addEventListener('visibilitychange', function () { if (document.hidden && scan && scan.running) ACT.scanPause(); });
  var renderScan = render;
  render = function () { renderScan.apply(this, arguments); if (scan && !UI.edit) dispose(); if (scan) draw(); };
})();
