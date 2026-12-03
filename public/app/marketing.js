/* Presença digital: Instagram, avaliações, vídeos e campanha com prazo real. */
(function () {
  if (typeof HERO === 'undefined' || typeof pConfig !== 'function') return;
  function mk(s) { return s.marketing || (s.marketing = { videos: [], promo: {} }); }
  function validUrl(raw, hosts) {
    try { var u = new URL(String(raw || '').trim()); return u.protocol === 'https:' && hosts.some(function (h) { return u.hostname === h || u.hostname.endsWith('.' + h); }) ? u : null; } catch (_) { return null; }
  }
  function insta(raw) {
    var name = String(raw || '').trim().replace(/^@/, '');
    var u = validUrl(name, ['instagram.com']);
    if (u) name = u.pathname.split('/').filter(Boolean)[0] || '';
    if (!/^[\w.]{1,30}$/.test(name) || /^\d{10,}$/.test(name)) return '';
    return 'https://www.instagram.com/' + encodeURIComponent(name) + '/';
  }
  function instagramField(raw, wa) { var v = String(raw || '').trim(), digits = v.replace(/\D/g, ''), phone = String(wa || '').replace(/\D/g, ''); return (digits.length >= 10 && (digits === phone || digits === '55' + phone || /^\+?55\d{10,11}$/.test(v))) ? '' : v; }
  function google(raw) {
    var u = validUrl(raw, ['google.com', 'google.com.br', 'maps.app.goo.gl', 'g.page', 'goo.gl']);
    if (!u) return null;
    if (u.hostname === 'goo.gl' && !u.pathname.startsWith('/maps/')) return null;
    var direct = u.hostname === 'g.page' && /\/review\/?$/.test(u.pathname) || u.hostname.startsWith('search.google.') && u.pathname === '/local/writereview';
    var place = u.searchParams.get('placeid') || u.searchParams.get('query_place_id') || '';
    if (!place) { var m = u.href.match(/(?:place_id:|!1s)(ChIJ[A-Za-z0-9_-]{12,})/); if (m) place = m[1]; }
    if (/^ChIJ[A-Za-z0-9_-]{12,}$/.test(place)) return { url: 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(place), direct: true };
    return { url: u.href, direct: !!direct };
  }
  function review(s) {
    var m = mk(s), direct = google(m.reviewUrl), maps = google(m.mapsUrl);
    return direct && direct.direct ? direct : maps && maps.direct ? maps : null;
  }
  function video(raw) {
    var u = validUrl(raw, ['youtube.com', 'youtu.be', 'youtube-nocookie.com', 'vimeo.com', 'player.vimeo.com', 'supabase.co', 'supabase.in']);
    if (!u) return null;
    var id = '';
    if (/^(www\.|m\.)?youtube\.com$/.test(u.hostname) || u.hostname === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})/) || [])[1] || '';
      return /^[\w-]{11}$/.test(id) ? { kind: 'embed', url: 'https://www.youtube-nocookie.com/embed/' + id } : null;
    }
    if (u.hostname === 'youtu.be') { id = u.pathname.slice(1); return /^[\w-]{11}$/.test(id) ? { kind: 'embed', url: 'https://www.youtube-nocookie.com/embed/' + id } : null; }
    if (/vimeo\.com$/.test(u.hostname)) { id = (u.pathname.match(/\/(\d{6,12})(?:\/|$)/) || [])[1]; return id ? { kind: 'embed', url: 'https://player.vimeo.com/video/' + id } : null; }
    if (/\.(?:mp4|webm)$/i.test(u.pathname)) return { kind: 'file', url: u.href };
    return null;
  }
  function hex(s, fallback) { return /^#[0-9a-fA-F]{6}$/.test(String(s || '')) ? s : fallback; }
  function promo(s) {
    var c = mk(s).promo || {}, p = (s.prods || []).find(function (x) { return String(x.id) === String(c.product) && x.ativo !== false && x.promo > 0 && x.promo < x.preco; });
    var end = Date.parse(c.endsAt || ''), start = c.startsAt ? Date.parse(c.startsAt) : 0;
    if (!c.on || !p || !Number.isFinite(end) || end <= Date.now() || start && (start > Date.now() || !Number.isFinite(start))) return '';
    var bg = hex(c.bg, '#19264A'), fg = hex(c.fg, '#FFFFFF'), accent = hex(c.accent, '#FFD166');
    return '<section class="mk-promo wrap"><div class="mk-promo-card" style="--mk-bg:' + bg + ';--mk-fg:' + fg + ';--mk-accent:' + accent + '"><div class="mk-promo-copy"><span class="mk-eyebrow">OFERTA POR TEMPO LIMITADO</span><h2>' + esc(c.title || 'Aproveite antes que acabe') + '</h2><p>' + esc(c.subtitle || p.n) + '</p><div class="mk-timer" data-mk-count="' + end + '" aria-label="Tempo restante para a campanha"></div><button data-act="prod" data-id="' + esc(String(p.id)) + '">Ver ' + esc(p.n) + ' · ' + brl(p.promo) + ' →</button></div><div class="mk-promo-image">' + prodImg(p.img, p.n) + '</div></div></section>';
  }
  function social(s) {
    var m = mk(s), ig = insta(m.instagram), g = review(s), vs = (m.videos || []).slice(0, 3).map(function (v) { var x = video(v.url); return x ? { title: v.title || 'Conheça nossa loja', media: x } : null; }).filter(Boolean);
    if (!ig && !g && !vs.length) return '';
    return '<section class="mk-social wrap">' + (vs.length ? '<div class="mk-section-head"><span>VEJA DE PERTO</span><h2>Um pouco mais da nossa loja</h2></div><div class="mk-videos">' + vs.map(function (v) { return '<article class="mk-video"><div class="mk-video-frame">' + (v.media.kind === 'file' ? '<video controls playsinline preload="none" src="' + esc(v.media.url) + '" aria-label="' + esc(v.title) + '"></video>' : '<iframe loading="lazy" src="' + esc(v.media.url) + '" title="' + esc(v.title) + '" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>') + '</div><b>' + esc(v.title) + '</b></article>'; }).join('') + '</div>' : '') + (ig || g ? '<div class="mk-links">' + (ig ? '<a href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer"><span class="mk-ig"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.4"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.8" cy="6.4" r="1.1" fill="currentColor" stroke="none"/></svg></span><span><b>Veja nosso Instagram</b><small>Fotos, novidades e bastidores</small></span></a>' : '') + (g ? '<a href="' + esc(g.url) + '" target="_blank" rel="noopener noreferrer"><span class="mk-google">G</span><span><b>' + (g.direct ? 'Avalie no Google' : 'Encontre no Google Maps') + '</b><small>' + (typeof g.rating === 'number' && typeof g.count === 'number' ? '<span class="mk-rating">★ ' + g.rating.toFixed(1).replace('.', ',') + ' · ' + g.count.toLocaleString('pt-BR') + ' avaliações no Google</span>' : g.direct ? 'Conte como foi sua experiência' : 'Veja o perfil e as avaliações da loja') + '</small></span><span aria-hidden="true">↗</span></a>' : '') + '</div>' : '') + '</section>';
  }
  Object.keys(HERO).forEach(function (key) {
    var old = HERO[key]; HERO[key] = function (s) { return old(s) + promo(s) + social(s); };
  });
  var oldSteps = wizSteps;
  wizSteps = function (w) { var a = oldSteps(w), i = a.indexOf('cidade'); if (i >= 0) a.splice(i, 0, 'social'); return a; };
  var oldCadastro = renderCadastro;
  renderCadastro = function () {
    var h = oldCadastro(), w = UI.wiz, steps = w && wizSteps(w);
    if (!w || steps[w.i] !== 'social') return h;
    var box = document.createElement('div'); box.innerHTML = h;
    var body = box.querySelector('.obbody'); if (!body) return h;
    body.innerHTML = '<h1 class="obh">Onde seus clientes te encontram?</h1><p class="mut obp">Esses links aparecem na sua loja. Você pode deixar em branco e configurar depois.</p><label class="lbl obl">Instagram da loja<input class="inp obi" data-in="wiz.instagram" value="' + esc(instagramField(w.instagram, w.wa)) + '" placeholder="@sualoja ou link do perfil" name="mv_instagram_perfil" autocapitalize="none" spellcheck="false" autocomplete="new-password"></label><label class="lbl obl">Página no Google Maps<input class="inp obi" data-in="wiz.googleMaps" value="' + esc(w.googleMaps || '') + '" placeholder="Cole o link da sua loja no Maps" autocomplete="off"></label><p class="mut" style="font-size:13px">Depois de criar a loja, buscamos o link direto de avaliação, a nota e o total de avaliações no Google. Confira o estabelecimento encontrado nos Ajustes.</p>';
    return box.innerHTML;
  };
  document.addEventListener('focusin', function (e) { if (!e.target.matches || !e.target.matches('[data-in="wiz.instagram"]')) return; var w = UI.wiz; if (!w) return; var clean = instagramField(e.target.value, w.wa); if (clean !== e.target.value) { e.target.value = clean; w.instagram = clean; } });
  var previousSetIn = setIn;
  setIn = function (key, value, changed) { if (key === 'wiz.instagram') { UI.wiz.instagram = instagramField(value, UI.wiz.wa); return; } return previousSetIn(key, value, changed); };
  var oldPreview = previewStore;
  previewStore = function (w) { var s = oldPreview(w); if (w) { s.marketing = Object.assign({}, s.marketing || {}, { instagram: instagramField(w.instagram, w.wa), mapsUrl: w.googleMaps || '', videos: [], promo: {} }); } return s; };

  function field(label, path, value, placeholder) { return '<label class="lbl mk-field">' + label + '<input class="inp" data-in="mk.' + path + '" value="' + esc(String(value || '')) + '" placeholder="' + esc(placeholder || '') + '"></label>'; }
  var oldConfig = pConfig;
  pConfig = function (s) {
    var m = mk(s), c = m.promo || (m.promo = {}), g = review(s), ds = c.endsAt ? new Date(c.endsAt) : null;
    var dt = ds && !isNaN(ds.getTime()) ? new Date(ds.getTime() - ds.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
    var products = (s.prods || []).filter(function (p) { return p.ativo !== false && p.promo > 0 && p.promo < p.preco; });
    var videos = m.videos || (m.videos = []);
    return oldConfig(s) + '<div class="mk-panel"><div class="mk-panel-title"><span>✦ PRESENÇA DIGITAL</span><h2>Mostre o melhor da sua loja</h2><p>Instagram, avaliações e vídeos aparecem no seu cardápio.</p></div><div class="mk-panel-grid"><section class="card mk-panel-card"><h3>◎ Instagram</h3><p>Coloque o @ da loja ou o link do perfil.</p>' + field('Perfil do Instagram', 'instagram', m.instagram, '@sualoja') + (insta(m.instagram) ? '<a href="' + esc(insta(m.instagram)) + '" target="_blank" rel="noopener noreferrer">Abrir perfil ↗</a>' : '') + '</section><section class="card mk-panel-card"><h3>★ Avaliações no Google</h3><p>Cole a página da sua loja no Maps e solicite o link direto. Vamos prepará-lo e enviar pelo WhatsApp cadastrado. Depois, cole o link abaixo para mostrar o botão no cardápio.</p>' + field('Link da página no Google Maps', 'mapsUrl', m.mapsUrl, 'https://maps.app.goo.gl/...') + field('Link direto de avaliações (opcional)', 'reviewUrl', m.reviewUrl, 'https://search.google.com/local/writereview?placeid=...') + '<button class="btn mk-lookup" data-act="mkrequest">Solicitar link de avaliação</button>' + (m.reviewRequest && m.reviewRequest.mapsUrl === m.mapsUrl ? '<p class="mk-state">' + (m.reviewRequest.status === 'pendente' ? 'Pedido recebido. O link chegará no WhatsApp cadastrado.' : 'Link enviado. Cole no campo acima e salve.') + '</p>' : '') + (g ? '<p class="mk-state">Botão de avaliação pronto para o cardápio.</p>' : '') + '</section></div><section class="card mk-panel-card"><h3>▶ Vídeos da loja</h3><p>Até 3 vídeos de apresentação, preparo, produtos ou bastidores. Use YouTube, Vimeo ou envie MP4/WEBM até 25 MB.</p><div class="mk-video-fields">' + [0, 1, 2].map(function (i) { var v = videos[i] || {}; return '<div class="mk-video-edit"><b>Vídeo ' + (i + 1) + '</b>' + field('Título', 'videos.' + i + '.title', v.title, 'Ex.: Conheça nossa loja') + field('Link do vídeo', 'videos.' + i + '.url', v.url, 'YouTube, Vimeo ou MP4') + '<label class="btn sm">Enviar vídeo<input type="file" accept="video/mp4,video/webm" data-mk-upload="' + i + '" hidden></label>' + (v.url ? '<button class="btn sm" data-act="mkremovevideo" data-v="' + i + '">Remover</button>' : '') + '</div>'; }).join('') + '</div></section><section class="card mk-panel-card"><h3>◷ Promoção com contagem regressiva</h3><p>O relógio usa uma data real e some automaticamente quando ela passa. Escolha um produto com preço promocional cadastrado.</p><label class="mk-toggle"><span>Exibir campanha na loja</span><button class="sw' + (c.on ? ' on' : '') + '" data-act="mkpromo" aria-label="Exibir campanha"></button></label><div class="mk-panel-grid">' + field('Título da campanha', 'promo.title', c.title, 'Ex.: Só até domingo') + field('Texto de apoio', 'promo.subtitle', c.subtitle, 'Ex.: Sua escolha favorita por menos') + '<label class="lbl mk-field">Termina em<input class="inp" type="datetime-local" data-in="mk.promo.endsAt" value="' + esc(dt) + '"></label><label class="lbl mk-field">Produto em promoção<select class="inp" data-in="mk.promo.product"><option value="">Selecione um produto</option>' + products.map(function (p) { return '<option value="' + esc(String(p.id)) + '"' + (String(c.product || '') === String(p.id) ? ' selected' : '') + '>' + esc(p.n) + ' · ' + brl(p.promo) + '</option>'; }).join('') + '</select></label>' + [['bg', 'Fundo', '#19264A'], ['fg', 'Texto', '#FFFFFF'], ['accent', 'Destaque', '#FFD166']].map(function (x) { return '<label class="lbl mk-field">' + x[1] + '<input class="mk-color" type="color" data-in="mk.promo.' + x[0] + '" value="' + hex(c[x[0]], x[2]) + '"></label>'; }).join('') + '</div>' + (!products.length ? '<p class="mk-state">Cadastre um preço promocional em Produtos ou Cardápio para ativar esta campanha.</p>' : '') + '</section><button class="btn p mk-save" data-act="mksave">Salvar e atualizar a loja</button></div>';
  };
  var oldSet = setIn;
  setIn = function (key, value, changed) {
    if (key.indexOf('mk.') !== 0) return oldSet(key, value, changed);
    var parts = key.split('.').slice(1), m = mk(store()), obj = m;
    for (var i = 0; i < parts.length - 1; i++) obj = obj[parts[i]] || (obj[parts[i]] = /^\d+$/.test(parts[i + 1]) ? [] : {});
    var field = parts[parts.length - 1];
    obj[field] = key === 'mk.promo.endsAt' ? (value ? new Date(value).toISOString() : '') : value;
    if (key === 'mk.mapsUrl') delete m.google;
    save(); if (changed) render();
  };
  document.addEventListener('change', function (e) {
    var key = e.target.getAttribute && e.target.getAttribute('data-in');
    if (key && key.indexOf('mk.') === 0 && e.target.tagName !== 'SELECT' && e.target.type !== 'color' && e.target.type !== 'datetime-local') setIn(key, e.target.value, true);
    var index = e.target.getAttribute && e.target.getAttribute('data-mk-upload');
    if (index == null) return;
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/^(video\/mp4|video\/webm)$/.test(file.type) || file.size > 25 * 1024 * 1024) { toast('Use MP4 ou WEBM de até 25 MB.'); return; }
    if (window.MV_IS_DEMO || !window.mvApi || !window.MV_REAL || !window.MV_REAL.supabaseUrl) { toast('O envio de vídeos está disponível no painel da sua loja.'); return; }
    var sid = store().id; toast('Enviando vídeo…');
    window.mvApi('/api/painel/upload', { body: { contentType: file.type } }).then(function (u) {
      return fetch(window.MV_REAL.supabaseUrl + '/storage/v1/object/upload/sign/public/' + u.path + '?token=' + encodeURIComponent(u.token), { method: 'PUT', headers: { 'Content-Type': file.type, 'x-upsert': 'false' }, body: file }).then(function (r) { if (!r.ok) throw new Error('Não foi possível enviar o vídeo.'); return u.url; });
    }).then(function (url) { if (store().id !== sid) return; var v = mk(store()).videos; v[index] = v[index] || {}; v[index].url = url; save(); render(); toast('Vídeo enviado.'); }).catch(function (err) { toast(err.message || 'Falha ao enviar vídeo.'); });
  });
  ACT.mkrequest = function () {
    var url = String(mk(store()).mapsUrl || '').trim();
    if (!url) { toast('Cole a página da sua loja no Google Maps.'); return 'nav'; }
    if (!window.mvApi || !window.mvSync || !window.mvReload) { toast('Entre no painel para solicitar o link.'); return 'nav'; }
    toast('Enviando solicitação…');
    window.mvSync().then(function (ok) {
      if (!ok) throw new Error('Não foi possível salvar o link do Maps.');
      return window.mvApi('/api/painel/review-request', { body: { mapsUrl: url } });
    }).then(function () { return window.mvReload(); }).then(function () {
      toast('Solicitação recebida. Enviaremos o link no WhatsApp cadastrado.');
    }).catch(function (err) { toast(err.message || 'Não foi possível solicitar o link.'); });
    return 'nav';
  };
  ACT.mkpromo = function () { var p = mk(store()).promo; p.on = !p.on; save(); };
  ACT.mkremovevideo = function (d) { var v = mk(store()).videos; v[+d.v] = { title: '', url: '' }; save(); };
  ACT.mksave = function () { save(); toast('Salvando alterações da loja…'); };
  function tick() {
    document.querySelectorAll('[data-mk-count]').forEach(function (el) {
      var left = Math.max(0, Math.floor((Number(el.getAttribute('data-mk-count')) - Date.now()) / 1000));
      if (!left) { var card = el.closest('.mk-promo'); if (card) card.remove(); return; }
      var days = Math.floor(left / 86400), hrs = Math.floor(left / 3600) % 24, mins = Math.floor(left / 60) % 60, secs = left % 60;
      el.innerHTML = [[days, 'DIAS'], [hrs, 'HORAS'], [mins, 'MIN'], [secs, 'SEG']].map(function (x) { return '<span><b>' + String(x[0]).padStart(2, '0') + '</b><small>' + x[1] + '</small></span>'; }).join('');
    });
  }
  setInterval(tick, 1000);
  tick();
})();
