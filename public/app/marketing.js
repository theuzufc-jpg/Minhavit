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
    var m = mk(s), direct = reviewTarget(m.reviewUrl);
    if (!direct) return null;
    var g = m.google;
    var hasScore = g && reviewTarget(g.reviewUrl) === direct &&
      typeof g.rating === 'number' && g.rating >= 1 && g.rating <= 5 &&
      Number.isInteger(g.count) && g.count > 0;
    return hasScore ? { url: direct, rating: g.rating, count: g.count } : { url: direct };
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
  var MAX_PROMOS = 20, drafts = Object.create(null), rendered = '';
  function campaigns(s) {
    var m = s.marketing || {};
    // An explicitly saved empty list wins over the old field.
    return Array.isArray(m.promos) ? m.promos.slice(0, MAX_PROMOS) : m.promo && Object.keys(m.promo).length ? [Object.assign({ id: 'legacy' }, m.promo)] : [];
  }
  function promoProducts(s) {
    return (s.prods || []).filter(function (p) { return p.ativo !== false && Number(p.promo) > 0 && Number(p.promo) < Number(p.preco); });
  }
  function activePromos(s, now) {
    var products = promoProducts(s), used = new Set();
    return campaigns(s).map(function (c) {
      if (!c || c.on !== true) return null;
      var end = Date.parse(c.endsAt || ''), start = c.startsAt ? Date.parse(c.startsAt) : -Infinity;
      if (!Number.isFinite(end) || !(start <= now && now < end)) return null;
      var p = products.find(function (x) { return String(x.id) === String(c.product); });
      if (!p || used.has(String(p.id))) return null;
      used.add(String(p.id)); return { c: c, p: p, end: end };
    }).filter(Boolean);
  }
  function timerParts(end, now) {
    var left = Math.max(0, Math.ceil((end - now) / 1000));
    return [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
  }
  function promo(s, inTab) {
    var now = Date.now(), items = activePromos(s, now);
    if (!items.length) return '';
    return '<section class="mk-promo' + (inTab ? ' mk-promo-in-tab' : ' wrap') + '" aria-label="Promoções por tempo limitado" tabindex="-1">' +
      (inTab ? '' : '<header class="mk-promo-head"><span>' + ic('clock', 20) + '</span><div><h2>Promoções</h2><p>Ofertas por tempo limitado</p></div></header>') +
      '<div class="mk-promo-stack">' + items.map(function (row) {
        var c = row.c, p = row.p, end = row.end, bg = hex(c.bg, '#19264A'), fg = hex(c.fg, '#FFFFFF'), accent = hex(c.accent, '#FFD166');
        var timer = timerParts(end, now).map(function (n, i) { return '<span><b>' + String(n).padStart(2, '0') + '</b><small>' + ['DIAS','HORAS','MIN','SEG'][i] + '</small></span>'; }).join('');
        return '<article class="mk-promo-card' + (p.img ? '' : ' mk-promo-no-image') + '" style="--mk-bg:' + bg + ';--mk-fg:' + fg + ';--mk-accent:' + accent + '"><div class="mk-promo-copy"><span class="mk-eyebrow">OFERTA POR TEMPO LIMITADO</span><h3>' + esc(c.title || p.n) + '</h3>' +
          (c.subtitle ? '<p>' + esc(c.subtitle) + '</p>' : '') + '<div class="mk-timer" data-mk-count="' + end + '" role="timer" aria-label="Tempo restante">' + timer + '</div><button data-act="prod" data-id="' + esc(String(p.id)) + '"><span>Ver ' + esc(p.n) + '</span><b>' + brl(p.promo) + (p.porPeso ? ' / kg' : '') + ' →</b></button></div>' + (p.img ? '<div class="mk-promo-image">' + prodImg(p.img, p.n) + '</div>' : '') + '</article>';
      }).join('') + '</div></section>';
  }
  function social(s) {
    var m = mk(s), ig = insta(m.instagram), g = review(s), vs = (m.videos || []).slice(0, 3).map(function (v) { var x = video(v.url); return x ? { title: v.title || 'Conheça nossa loja', media: x } : null; }).filter(Boolean);
    if (!ig && !g && !vs.length) return '';
    return '<section class="mk-social wrap">' + (vs.length ? '<div class="mk-section-head"><span>VEJA DE PERTO</span><h2>Um pouco mais da nossa loja</h2></div><div class="mk-videos">' + vs.map(function (v) { return '<article class="mk-video"><div class="mk-video-frame">' + (v.media.kind === 'file' ? '<video controls playsinline preload="none" src="' + esc(v.media.url) + '" aria-label="' + esc(v.title) + '"></video>' : '<iframe loading="lazy" src="' + esc(v.media.url) + '" title="' + esc(v.title) + '" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>') + '</div><b>' + esc(v.title) + '</b></article>'; }).join('') + '</div>' : '') + (ig || g ? '<div class="mk-links">' + (ig ? '<a href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer"><span class="mk-ig"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.4"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.8" cy="6.4" r="1.1" fill="currentColor" stroke="none"/></svg></span><span><b>Veja nosso Instagram</b><small>Fotos, novidades e bastidores</small></span></a>' : '') + (g ? '<a href="' + esc(g.url) + '" target="_blank" rel="noopener noreferrer"><span class="mk-google">G</span><span><b>' + 'Avalie no Google' + '</b><small>' + (typeof g.rating === 'number' && typeof g.count === 'number' ? '<span class="mk-rating">★ ' + g.rating.toFixed(1).replace('.', ',') + ' · ' + g.count.toLocaleString('pt-BR') + ' avaliações no Google</span>' : 'Conte como foi sua experiência') + '</small></span><span aria-hidden="true">↗</span></a>' : '') + '</div>' : '') + '</section>';
  }
  Object.keys(HERO).forEach(function (key) {
    var old = HERO[key]; HERO[key] = function (s) { return old(s) + promo(s, false) + social(s); };
  });
  // v2's shared renderer replaced the original root and omitted its food layout class.
  if (typeof sfCls === 'function') {
    var previousStoreClasses = sfCls;
    sfCls = function (s) { return previousStoreClasses(s) + (s && s.tipo === 'comida' ? ' foodmenu' : ''); };
  }
  var oldTop = topBar;
  topBar = function (s) {
    var h = oldTop(s);
    if (!activePromos(s, Date.now()).length || (UI.apTab && UI.apTab !== 'inicio') || UI.mvOrderHistory || UI.ckStep) return h;
    return h + '<div class="wrap mk-promo-nav"><button type="button" data-act="mkviewpromos">' + ic('clock', 17) + ' Promoções <span aria-hidden="true">↓</span></button></div>';
  };
  ACT.mkviewpromos = function (_, event) {
    var link = event && event.target.closest('.mk-promo-nav'), root = link && link.closest('.sf'), section = root && root.querySelector('.mk-promo');
    if (section) { section.focus({ preventScroll: true }); section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    return 'nav';
  };
  if (typeof apPromoTab === 'function' && typeof apPromos === 'function') {
    var oldPromoTab = apPromoTab;
    apPromoTab = function (s) {
      var offers = promo(s, true);
      if (!offers) return oldPromoTab(s);
      var shown = new Set(activePromos(s, Date.now()).map(function (r) { return String(r.p.id); }));
      var remaining = apPromos(s).filter(function (p) { return !shown.has(String(p.id)); });
      var h = oldPromoTab(s);
      var head = '<h1 class="ttl aptt">Promoções</h1>';
      h = h.replace(head, head + offers);
      var i = h.indexOf('<div class="aprows">'), j = h.indexOf('<div class="apempty">');
      var pos = i >= 0 ? i : j;
      return pos < 0 ? h : h.slice(0, pos) + (remaining.length ? '<h2 class="sec">Outras ofertas</h2><div class="aprows">' + remaining.map(function (p) { return apRow(p, s); }).join('') + '</div>' : '') + '</div>';
    };
  }
  var oldSteps = wizSteps;
  wizSteps = function (w) { var a = oldSteps(w), i = a.indexOf('cidade'); if (i >= 0) a.splice(i, 0, 'social'); return a; };
  var oldCadastro = renderCadastro;
  renderCadastro = function () {
    var h = oldCadastro(), w = UI.wiz, steps = w && wizSteps(w);
    if (!w || steps[w.i] !== 'social') return h;
    var box = document.createElement('div'); box.innerHTML = h;
    var body = box.querySelector('.obbody'); if (!body) return h;
    body.innerHTML = '<h1 class="obh">Onde seus clientes te encontram?</h1><p class="mut obp">Esses links aparecem na sua loja. Você pode deixar em branco e configurar depois.</p><label class="lbl obl">Instagram da loja<input class="inp obi" data-in="wiz.instagram" value="' + esc(instagramField(w.instagram, w.wa)) + '" placeholder="@sualoja ou link do perfil" name="mv_instagram_perfil" autocapitalize="none" spellcheck="false" autocomplete="new-password"></label><label class="lbl obl">Página no Google Maps<input class="inp obi" data-in="wiz.googleMaps" value="' + esc(w.googleMaps || '') + '" placeholder="Cole o link da sua loja no Maps" autocomplete="off"></label><p class="mut" style="font-size:13px">Depois de criar a loja, você pode solicitar e acompanhar o link direto de avaliação em Ajustes.</p>';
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
    var m = mk(s), g = review(s);
    var videos = m.videos || (m.videos = []);
    return oldConfig(s) + '<div class="mk-panel"><div class="mk-panel-title"><span>✦ PRESENÇA DIGITAL</span><h2>Mostre o melhor da sua loja</h2><p>Instagram, avaliações e vídeos aparecem no seu cardápio.</p></div><div class="mk-panel-grid"><section class="card mk-panel-card"><h3>◎ Instagram</h3><p>Coloque o @ da loja ou o link do perfil.</p>' + field('Perfil do Instagram', 'instagram', m.instagram, '@sualoja') + (insta(m.instagram) ? '<a href="' + esc(insta(m.instagram)) + '" target="_blank" rel="noopener noreferrer">Abrir perfil ↗</a>' : '') + '</section><section class="card mk-panel-card"><h3>★ Avaliações no Google</h3><p>O botão e as estrelas do Google só aparecem com um link direto de avaliação ativo. O endereço comum do Maps serve só para solicitar o link direto.</p>' + field('Link da página no Google Maps', 'mapsUrl', m.mapsUrl, 'https://maps.app.goo.gl/...') + field('Link direto de avaliações (opcional)', 'reviewUrl', m.reviewUrl, 'https://search.google.com/local/writereview?placeid=...') + '<button type="button" class="btn mk-lookup" data-act="mkrequest" aria-haspopup="dialog">' + (m.reviewRequest ? 'Acompanhar link de avaliação' : 'Solicitar link de avaliação') + '</button>' + (g ? '<p class="mk-state">Botão de avaliação pronto para o cardápio.</p>' : '') + '</section></div><section class="card mk-panel-card"><h3>▶ Vídeos da loja</h3><p>Até 3 vídeos de apresentação, preparo, produtos ou bastidores. Use YouTube, Vimeo ou envie MP4/WEBM até 25 MB.</p><div class="mk-video-fields">' + [0, 1, 2].map(function (i) { var v = videos[i] || {}; return '<div class="mk-video-edit"><b>Vídeo ' + (i + 1) + '</b>' + field('Título', 'videos.' + i + '.title', v.title, 'Ex.: Conheça nossa loja') + field('Link do vídeo', 'videos.' + i + '.url', v.url, 'YouTube, Vimeo ou MP4') + '<label class="btn sm">Enviar vídeo<input type="file" accept="video/mp4,video/webm" data-mk-upload="' + i + '" hidden></label>' + (v.url ? '<button class="btn sm" data-act="mkremovevideo" data-v="' + i + '">Remover</button>' : '') + '</div>'; }).join('') + '</div></section><section class="card mk-panel-card"><h3>Promoções do cardápio</h3><p>Crie campanhas e configure os temporizadores que aparecem no cardápio.</p><button class="btn mk-lookup" data-act="tab" data-v="promocoes">Gerenciar promoções</button></section><button class="btn p mk-save" data-act="mksave">Salvar e atualizar a loja</button></div>';
  };
  function draft(s) {
    return drafts[s.id] || (drafts[s.id] = campaigns(s).map(function (p) { return Object.assign({}, p, { id: p.id || 'of-' + uid() }); }));
  }
  function dateInput(val) {
    var d = new Date(val || '');
    return Number.isFinite(d.getTime()) ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
  }
  function campaignField(label, i, key, type, value, attrs) {
    return '<label class="lbl mk-field">' + label + '<input class="' + (type === 'color' ? 'mk-color' : 'inp') + '" type="' + type + '" data-in="mkcamp.' + i + '.' + key + '" value="' + esc(value || '') + '"' + (attrs || '') + '></label>';
  }
  function campaignsPanel(s) {
    var list = draft(s), products = promoProducts(s);
    return '<div class="mk-panel mk-campaigns-panel"><header class="mk-panel-title"><span>CARDÁPIO · OFERTAS</span><h2>Promoções com temporizador</h2><p>Configure ofertas independentes. Elas aparecem uma abaixo da outra no app e no computador.</p></header>' +
      '<div class="mk-campaign-actions"><span>' + list.length + ' de ' + MAX_PROMOS + ' campanhas</span><button type="button" class="btn p" data-act="mkaddpromo"' + (list.length >= MAX_PROMOS ? ' disabled' : '') + '>＋ Nova promoção</button></div>' +
      '<p class="mk-state">Use produtos com preço promocional cadastrado. O prazo da campanha controla a exibição da oferta; para programar o preço do produto, use a opção de dia e horário em Operação.</p>' +
      (!products.length ? '<p class="mk-state">Ainda não há produtos com preço promocional. Adicione um no <button class="btn sm" data-act="tab" data-v="catalogo">Cardápio</button> antes de publicar.</p>' : '') +
      (!list.length ? '<section class="card"><h3>Nenhuma campanha cadastrada</h3><p>Use Nova promoção para escolher um produto e configurar a contagem.</p></section>' : '') +
      list.map(function (c, i) {
        var end = Date.parse(c.endsAt || ''), start = Date.parse(c.startsAt || ''), now = Date.now();
        var productExists = products.some(function (p) { return String(p.id) === String(c.product || ''); });
        var status = !c.on ? 'Pausada' : !Number.isFinite(end) || !productExists ? 'Incompleta' : end <= now ? 'Encerrada' : start > now ? 'Agendada' : 'Ativa';
        return '<section class="card mk-panel-card mk-campaign-card"><div class="mk-campaign-head"><div><small>CAMPANHA ' + (i + 1) + '</small><h3>' + esc(c.title || 'Nova promoção') + '</h3></div><span class="mk-state">' + status + '</span></div>' +
          '<div class="mk-panel-grid">' + campaignField('Título da oferta', i, 'title', 'text', c.title, ' maxlength="80" placeholder="Ex.: Só até domingo"') + campaignField('Texto de apoio', i, 'subtitle', 'text', c.subtitle, ' maxlength="160" placeholder="Ex.: Seu combo favorito por menos"') +
          campaignField('Começa em (opcional)', i, 'startsAt', 'datetime-local', dateInput(c.startsAt)) + campaignField('Termina em', i, 'endsAt', 'datetime-local', dateInput(c.endsAt)) +
          '<label class="lbl mk-field">Produto em promoção<select class="inp" data-in="mkcamp.' + i + '.product"><option value="">Selecione um produto</option>' +
          (c.product && !productExists ? '<option value="' + esc(c.product) + '" selected>Produto sem promoção disponível</option>' : '') +
          products.map(function (p) { return '<option value="' + esc(String(p.id)) + '"' + (String(c.product || '') === String(p.id) ? ' selected' : '') + '>' + esc(p.n) + ' · ' + brl(p.promo) + '</option>'; }).join('') +
          '</select></label><div class="mk-colors">' + [['bg', 'Fundo', '#19264A'], ['fg', 'Texto', '#FFFFFF'], ['accent', 'Destaque', '#FFD166']].map(function (x) { return campaignField(x[1], i, x[0], 'color', hex(c[x[0]], x[2])); }).join('') + '</div></div>' +
          '<div class="mk-campaign-actions"><button type="button" class="btn sm" aria-pressed="' + !!c.on + '" data-act="mkpromo" data-v="' + i + '">' + (c.on ? 'Pausar' : 'Ativar') + '</button><button type="button" class="btn sm mk-remove-promo" data-act="mkdelpromo" data-v="' + i + '">Remover</button></div></section>';
      }).join('') + '<button type="button" class="btn p mk-save" data-act="mksavepromos">Salvar promoções</button></div>';
  }
  if (typeof XT !== 'undefined' && typeof TABS !== 'undefined') {
    XT.promocoes = campaignsPanel;
    TABS.splice(TABS.findIndex(function (t) { return t[0] === 'catalogo'; }) + 1, 0, ['promocoes', 'Promoções', 'clock']);
  }
  if (typeof pCatalogo === 'function') {
    var oldCatalog = pCatalogo;
    pCatalogo = function (s) { return '<section class="card mk-promo-shortcut"><div><b>Promoções com temporizador</b><p>Adicione várias ofertas, cada uma com seu prazo.</p></div><button class="btn sm" data-act="tab" data-v="promocoes">Gerenciar promoções →</button></section>' + oldCatalog(s); };
  }
  var oldSet = setIn;
  setIn = function (key, value, changed) {
    if (key.indexOf('mkcamp.') === 0) {
      var d = key.split('.'), row = draft(store())[+d[1]], k = d[2];
      if (!row) return;
      if (k === 'startsAt' || k === 'endsAt') {
        var date = new Date(value);
        row[k] = value && Number.isFinite(date.getTime()) ? date.toISOString() : '';
      } else row[k] = value;
      if (changed) render();
      return;
    }
    if (key.indexOf('mk.') !== 0) return oldSet(key, value, changed);
    var parts = key.split('.').slice(1), m = mk(store()), obj = m;
    for (var i = 0; i < parts.length - 1; i++) obj = obj[parts[i]] || (obj[parts[i]] = /^\d+$/.test(parts[i + 1]) ? [] : {});
    var field = parts[parts.length - 1];
    obj[field] = value;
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
  var reviewDialog, reviewState;
  var reviewEndpoint = '/api/painel/review-request';
  function reviewAction(label, action, cls, disabled) {
    return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-mk-review-act="' + action + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button>';
  }
  function reviewTarget(raw) {
    var u = validUrl(raw, ['search.google.com', 'g.page']);
    if (!u || u.port || u.username || u.password) return '';
    var place = u.searchParams.get('placeid') || '';
    if (u.hostname === 'search.google.com' && u.pathname === '/local/writereview' && /^ChIJ[A-Za-z0-9_-]{12,}$/.test(place)) {
      return 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(place);
    }
    return u.hostname === 'g.page' && /^\/r\/[A-Za-z0-9_-]{5,}\/review\/?$/.test(u.pathname) ? 'https://g.page' + u.pathname.replace(/\/$/, '') : '';
  }
  function reviewDetails(d) {
    var r = d.request, link = r && r.status === 'enviado' && reviewTarget(r.reviewUrl);
    var active = link && reviewTarget(d.activeReviewUrl) === link;
    var legacy = r && r.status === 'enviado' && !link;
    var pending = r && r.status === 'pendente';
    var form = d.form || !pending && !link;
    var status = d.busy ? d.busy === 'refresh' ? 'Consultando status…' : d.busy === 'activate' ? 'Ativando no cardápio…' : 'Enviando solicitação…'
      : d.error || (active ? 'O botão já está publicado no seu cardápio.' : link ? 'Link conferido. Abra para testar antes de ativar.' : pending ? 'Solicitação em análise. Volte aqui para acompanhar.' : legacy ? 'Uma solicitação anterior foi finalizada. Você pode solicitar um novo link para receber aqui.' : '');
    var content = '<div class="mk-review-head"><div><span>MYPEDDI · PRESENÇA DIGITAL</span><h2 id="mk-review-title" tabindex="-1">Link de avaliação no Google</h2></div><button type="button" class="mk-review-close" data-mk-review-act="close" aria-label="Fechar">×</button></div>' +
      '<p id="mk-review-desc">O link abre diretamente a avaliação da sua loja no Google. Você decide quando exibir o botão no cardápio.</p>' +
      '<ol class="mk-review-steps"><li><b>Copie a página da loja.</b> No Google Maps, abra seu estabelecimento e toque em Compartilhar → Copiar link.</li><li><b>Solicite por aqui.</b> Cole o endereço e acompanhe a análise nesta tela.</li><li><b>Confira e ative.</b> Teste o link e publique o botão no cardápio quando estiver certo.</li></ol>' +
      '<p class="mk-review-status' + (d.error ? ' error' : '') + '" role="status" aria-live="polite" aria-atomic="true"' + (status ? '' : ' hidden') + '>' + esc(status) + '</p>';
    if (form) {
      return content + '<form class="mk-review-form" novalidate><label class="lbl">Link da sua loja no Google Maps<input id="mk-review-maps" class="inp" type="url" inputmode="url" maxlength="2048" placeholder="https://maps.app.goo.gl/..." value="' + esc(d.url) + '"' + (d.busy ? ' disabled' : '') + (d.invalid ? ' aria-invalid="true"' : '') + '></label><div class="mk-review-actions">' +
        (pending || link ? reviewAction('Voltar', 'back') : '') + '<button type="submit" class="btn p"' + (d.busy ? ' disabled' : '') + '>Enviar solicitação</button></div></form>';
    }
    if (link) {
      content += '<a class="mk-review-link" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">Conferir link no Google ↗</a>';
    }
    return content + '<div class="mk-review-actions">' +
      (pending ? reviewAction('Atualizar status', 'refresh', 'p', d.busy) : !active ? reviewAction('Ativar no cardápio', 'activate', 'p', d.busy) : '') +
      reviewAction('Pedir outro link', 'new', '', d.busy) + '</div>';
  }
  function paintReview(focus) {
    if (!reviewDialog || !reviewState) return;
    reviewDialog.innerHTML = reviewDetails(reviewState);
    if (focus) {
      var target = reviewDialog.querySelector(focus === 'input' ? '#mk-review-maps' : '#mk-review-title');
      if (target) target.focus({ preventScroll: true });
    }
  }
  function closeReview() {
    if (reviewDialog && reviewDialog.open) reviewDialog.close();
  }
  function reviewOp(kind) {
    var d = reviewState;
    if (!d || d.busy) return;
    d.error = ''; d.invalid = false;
    if (kind === 'request' && (!d.url.trim() || !google(d.url))) {
      d.error = 'Cole um link válido da sua loja no Google Maps.';
      d.invalid = true; paintReview('input'); return;
    }
    if (!window.mvApi) { d.error = 'Entre no painel da loja para continuar.'; paintReview('title'); return; }
    d.busy = kind; paintReview('title');
    var change = kind === 'request' ? { body: { mapsUrl: d.url.trim() } } :
      kind === 'activate' ? { body: { action: 'activate', requestedAt: d.request && d.request.requestedAt } } : undefined;
    var sync = change && window.mvSync ? window.mvSync() : Promise.resolve(true);
    sync.then(function (ok) {
      if (!ok) throw new Error('Não foi possível salvar as alterações da loja. Tente de novo.');
      return window.mvApi(reviewEndpoint, change);
    }).then(function (data) {
      if (change && window.mvReload && ST.stores.length && store().id === d.storeId) window.mvReload().catch(function () {});
      if (reviewState !== d) return;
      d.request = data.request || null;
      if ('activeReviewUrl' in data) d.activeReviewUrl = data.activeReviewUrl || '';
      d.form = false;
    }).catch(function (err) {
      if (reviewState === d) d.error = err.message || 'Não foi possível continuar. Tente de novo.';
    }).finally(function () {
      if (reviewState !== d) return;
      d.busy = ''; paintReview('title');
    });
  }
  function createReviewDialog() {
    var el = document.createElement('dialog');
    el.className = 'mk-review-dialog';
    el.setAttribute('aria-labelledby', 'mk-review-title');
    el.setAttribute('aria-describedby', 'mk-review-desc');
    el.addEventListener('close', function () {
      reviewState = null;
      var trigger = document.querySelector('[data-act="mkrequest"]');
      if (trigger) trigger.focus({ preventScroll: true });
    });
    el.addEventListener('input', function (e) {
      if (reviewState && e.target.id === 'mk-review-maps') reviewState.url = e.target.value;
    });
    el.addEventListener('submit', function (e) { e.preventDefault(); reviewOp('request'); });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mk-review-act]'), act = b && b.getAttribute('data-mk-review-act');
      if (!act || !reviewState) return;
      if (act === 'close') closeReview();
      else if (act === 'new' || act === 'back') {
        reviewState.form = act === 'new'; reviewState.error = ''; reviewState.invalid = false;
        paintReview(act === 'new' ? 'input' : 'title');
      } else reviewOp(act);
    });
    document.body.appendChild(el);
    return el;
  }
  ACT.mkrequest = function () {
    if (reviewDialog && reviewDialog.open) return 'nav';
    var s = store(), m = mk(s);
    reviewState = { storeId: s.id, request: m.reviewRequest || null, activeReviewUrl: m.reviewUrl || '', url: String(m.mapsUrl || m.reviewRequest && m.reviewRequest.mapsUrl || '') };
    reviewDialog = reviewDialog || createReviewDialog();
    paintReview();
    reviewDialog.showModal();
    reviewDialog.querySelector('#mk-review-title').focus({ preventScroll: true });
    // A request may have been completed by Mypeddi since this panel was loaded.
    if (reviewState.request && window.mvApi) reviewOp('refresh');
    return 'nav';
  };
  ACT.mkaddpromo = function () {
    var list = draft(store());
    if (list.length >= MAX_PROMOS) return;
    var color = [['#19264A', '#FFFFFF', '#FFD166'], ['#173B31', '#FFFFFF', '#BFF080'], ['#591B2C', '#FFFFFF', '#FFD0A3']][list.length % 3];
    list.push({ id: 'of-' + uid(), on: false, bg: color[0], fg: color[1], accent: color[2] });
  };
  ACT.mkpromo = function (d) { var p = draft(store())[+d.v]; if (p) p.on = !p.on; };
  ACT.mkdelpromo = function (d) { draft(store()).splice(+d.v, 1); };
  ACT.mksavepromos = function () {
    var s = store(), list = draft(s), products = promoProducts(s);
    for (var i = 0; i < list.length; i++) {
      var c = list[i], end = Date.parse(c.endsAt || ''), start = c.startsAt ? Date.parse(c.startsAt) : -Infinity;
      if (!c.on) continue;
      if (!Number.isFinite(end) || !(start < end)) { toast('Confira o prazo da campanha ' + (i + 1) + '.'); return 'nav'; }
      if (end > Date.now() && !products.some(function (p) { return String(p.id) === String(c.product || ''); })) {
        toast('Escolha um produto com preço promocional na campanha ' + (i + 1) + '.'); return 'nav';
      }
      for (var j = 0; j < i; j++) {
        var p = list[j], pStart = p.startsAt ? Date.parse(p.startsAt) : -Infinity, pEnd = Date.parse(p.endsAt || '');
        if (p.on && p.product === c.product && Math.max(Date.now(), start, pStart) < Math.min(end, pEnd)) {
          toast('O mesmo produto não pode ter duas campanhas no mesmo horário.'); return 'nav';
        }
      }
    }
    var m = mk(s);
    m.promos = list.map(function (c) { return Object.assign({}, c); });
    delete m.promo;
    save();
    if (window.mvSync) {
      toast('Salvando promoções…');
      window.mvSync().then(function (ok) { if (ok) { toast('Promoções salvas e cardápio atualizado.'); render(); } }).catch(function () { toast('Não foi possível salvar. Tente de novo.'); });
      return 'nav';
    }
    toast('Promoções salvas.');
  };
  ACT.mkremovevideo = function (d) { var v = mk(store()).videos; v[+d.v] = { title: '', url: '' }; save(); };
  ACT.mksave = function () { save(); toast('Salvando alterações da loja…'); };
  var oldRender = render;
  render = function () {
    var h = oldRender();
    if (window.MV_MODE === 'loja' && ST.stores.length) rendered = promotionKey();
    if (reviewState && (view() !== 'painel' || !ST.stores.length || store().id !== reviewState.storeId)) closeReview();
    return h;
  };
  function promotionKey() {
    return activePromos(store(), Date.now()).map(function (row) { return row.p.id + '/' + row.end; }).join('|');
  }
  function tick() {
    var now = Date.now();
    document.querySelectorAll('[data-mk-count]').forEach(function (el) {
      var end = Number(el.getAttribute('data-mk-count'));
      if (end <= now) {
        var card = el.closest('.mk-promo-card'), section = card && card.closest('.mk-promo'), root = section && section.closest('.sf');
        if (card) card.remove();
        if (section && !section.querySelector('.mk-promo-card')) { section.remove(); var nav = root && root.querySelector('.mk-promo-nav'); if (nav) nav.remove(); }
        return;
      }
      var parts = timerParts(end, now);
      el.querySelectorAll('b').forEach(function (b, i) { var n = String(parts[i]).padStart(2, '0'); if (b.textContent !== n) b.textContent = n; });
    });
    if (window.MV_MODE !== 'loja' || !ST.stores.length || UI.ckStep || UI.sheet || UI.mvOrderHistory) return;
    var focus = document.activeElement;
    if (!(focus && /INPUT|SELECT|TEXTAREA/.test(focus.tagName)) && rendered !== promotionKey()) render();
  }
  setInterval(tick, 1000);
  function refreshMarketingView() {
    if (ST.stores.length && (window.MV_MODE === 'loja' ||
      window.MV_MODE === 'painel' && view() === 'painel' && UI.tab === 'config')) render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refreshMarketingView);
  else refreshMarketingView();
})();
