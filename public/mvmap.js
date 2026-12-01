/* MINHAVIT · mapa de verdade (Mapbox): rota pela rua, loja, cliente e a motinha andando ao vivo.
   Usado no app do entregador e no acompanhamento do pedido do cliente. */
(function () {
  if (window.MVMap) return;
  var V = '3.9.0', loading = null;
  var SV = {
    moto: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17a2 2 0 1 0 0 .1M19 17a2 2 0 1 0 0 .1M7 17h8l3-6h-4l-2-4H9M14 11l-2 6"/></svg>',
    loja: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/></svg>',
    cli: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg>',
    eu: ''
  };
  function css() {
    if (document.getElementById('mvmapcss')) return;
    var s = document.createElement('style'); s.id = 'mvmapcss';
    s.textContent = '.mvpin{display:flex;flex-direction:column;align-items:center;transform:translateY(-6px)}.mvpin i{width:38px;height:38px;border-radius:50% 50% 50% 6px;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(0,0,0,.28);border:3px solid #fff}.mvpin i svg{transform:rotate(45deg)}.mvpin b{margin-top:4px;background:#0B1020;color:#fff;font:700 11px/1 system-ui,sans-serif;padding:5px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
      '.mvmoto{width:46px;height:46px;position:relative;display:flex;align-items:center;justify-content:center}.mvmoto:before{content:"";position:absolute;inset:-10px;border-radius:50%;background:rgba(29,63,224,.22);animation:mvpulse 1.8s ease-out infinite}.mvmoto i{position:relative;width:44px;height:44px;border-radius:50%;background:#1D3FE0;border:3px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(29,63,224,.5)}.mvmoto u{display:none;position:absolute;top:-9px;left:50%;margin-left:-7px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:11px solid #1D3FE0;transform-origin:7px 32px;transition:transform .6s}' +
      '@keyframes mvpulse{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.5);opacity:0}}.mapboxgl-ctrl-logo{transform:scale(.8);transform-origin:0 100%}.mapboxgl-ctrl-attrib{font-size:10px!important}';
    document.head.appendChild(s);
  }
  function load() {
    if (window.mapboxgl) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://api.mapbox.com/mapbox-gl-js/v' + V + '/mapbox-gl.css'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = 'https://api.mapbox.com/mapbox-gl-js/v' + V + '/mapbox-gl.js';
      s.onload = function () { res(); }; s.onerror = function () { loading = null; rej(new Error('Não deu para carregar o mapa. Confira a internet.')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  function pin(kind, txt) {
    var d = document.createElement('div');
    if (kind === 'moto') { d.className = 'mvmoto'; d.innerHTML = '<u></u><i>' + SV.moto + '</i>'; return d; }
    d.className = 'mvpin'; d.innerHTML = '<i style="background:' + (kind === 'loja' ? '#0B1020' : '#16A34A') + '">' + SV[kind] + '</i>' + (txt ? '<b></b>' : '');
    if (txt) d.querySelector('b').textContent = txt;
    return d;
  }
  function ll(p) { return [p.lng, p.lat]; }
  function dist(a, b) { var R = 6371000, r = function (x) { return x * Math.PI / 180; }, dA = r(b.lat - a.lat), dO = r(b.lng - a.lng), h = Math.pow(Math.sin(dA / 2), 2) + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.pow(Math.sin(dO / 2), 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  function rota(tk, pts) {
    var c = pts.filter(Boolean).map(function (p) { return (+p.lng).toFixed(5) + ',' + (+p.lat).toFixed(5); }).join(';');
    return fetch('https://api.mapbox.com/directions/v5/mapbox/driving/' + c + '?geometries=geojson&overview=full&language=pt&access_token=' + encodeURIComponent(tk))
      .then(function (r) { return r.json(); }).then(function (j) { var r = j.routes && j.routes[0]; if (!r) throw new Error('sem rota'); return { geo: r.geometry, km: r.distance / 1000, min: r.duration / 60 }; });
  }
  /* imagem estática (cartões): sem carregar o mapa inteiro */
  function estatica(tk, pts, w, h) {
    var ov = pts.filter(function (p) { return p && p.lat != null; }).map(function (p) { return 'pin-l-' + (p.k === 'loja' ? 'shop+0B1020' : p.k === 'moto' ? 'scooter+1D3FE0' : 'home+16A34A') + '(' + (+p.lng).toFixed(5) + ',' + (+p.lat).toFixed(5) + ')'; });
    if (!ov.length) return '';
    var pos = ov.length === 1 ? (+pts.filter(function (p) { return p && p.lat != null; })[0].lng).toFixed(5) + ',' + (+pts.filter(function (p) { return p && p.lat != null; })[0].lat).toFixed(5) + ',15' : 'auto';
    return 'https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/' + ov.join(',') + '/' + pos + '/' + (w || 600) + 'x' + (h || 280) + '@2x?padding=60&attribution=false&logo=false&access_token=' + encodeURIComponent(tk);
  }
  function create(el, o) {
    css();
    return load().then(function () {
      mapboxgl.accessToken = o.token;
      var c = o.center || { lat: -12.97, lng: -38.5 };
      var map = new mapboxgl.Map({ container: el, style: o.style || 'mapbox://styles/mapbox/streets-v12', center: ll(c), zoom: o.zoom || 14, attributionControl: true, cooperativeGestures: !!o.coop, language: 'pt' });
      var M = { map: map, mk: {}, follow: false, ready: false, q: [], rotaGeo: null };
      map.on('load', function () {
        map.addSource('rt', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({ id: 'rt-borda', type: 'line', source: 'rt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0F2A9E', 'line-width': 9, 'line-opacity': .9 } });
        map.addLayer({ id: 'rt-linha', type: 'line', source: 'rt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#3B6BFF', 'line-width': 5.5 } });
        M.ready = true; M.q.forEach(function (f) { f(); }); M.q = [];
      });
      function when(f) { if (M.ready) f(); else M.q.push(f); }
      M.set = function (k, p, txt) {
        if (!p || p.lat == null) { if (M.mk[k]) { M.mk[k].remove(); delete M.mk[k]; } return; }
        if (!M.mk[k]) { M.mk[k] = new mapboxgl.Marker({ element: pin(k, txt), anchor: k === 'moto' ? 'center' : 'bottom' }).setLngLat(ll(p)).addTo(map); M.mk[k]._p = p; return; }
        if (k !== 'moto') { M.mk[k].setLngLat(ll(p)); return; }
        /* motinha anda suave até a posição nova */
        var m = M.mk[k], a = m._p || p, t0 = performance.now(), dur = Math.min(2500, Math.max(400, dist(a, p) * 25));
        var u = m.getElement().querySelector('u'); if (u) { if (p.h != null && isFinite(p.h)) { u.style.display = 'block'; u.style.transform = 'rotate(' + p.h + 'deg)'; } else u.style.display = 'none'; }
        cancelAnimationFrame(m._raf);
        (function step(now) { var f = Math.min(1, (now - t0) / dur), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; m.setLngLat([a.lng + (p.lng - a.lng) * e, a.lat + (p.lat - a.lat) * e]); if (f < 1) m._raf = requestAnimationFrame(step); })(t0);
        m._p = p;
        if (M.follow) map.easeTo({ center: ll(p), duration: 900 });
      };
      M.linha = function (geo) { M.rotaGeo = geo; when(function () { map.getSource('rt').setData(geo ? { type: 'Feature', geometry: geo } : { type: 'FeatureCollection', features: [] }); }); };
      M.ver = function (pts, pad) {
        var l = pts.filter(function (p) { return p && p.lat != null; }); if (!l.length) return;
        if (M.rotaGeo && M.rotaGeo.coordinates) M.rotaGeo.coordinates.forEach(function (c) { l.push({ lng: c[0], lat: c[1] }); });
        if (l.length === 1) { map.jumpTo({ center: ll(l[0]), zoom: 15.5 }); return; }
        var b = new mapboxgl.LngLatBounds(ll(l[0]), ll(l[0])); l.forEach(function (p) { b.extend(ll(p)); });
        map.fitBounds(b, { padding: pad || { top: 90, bottom: 230, left: 50, right: 50 }, maxZoom: 16.5, duration: 700 });
      };
      M.seguir = function (on, p) { M.follow = on; if (on && p) map.easeTo({ center: ll(p), zoom: Math.max(map.getZoom(), 16), duration: 700 }); };
      map.on('dragstart', function () { if (M.follow && M.onUnfollow) M.onUnfollow(); M.follow = false; });
      M.resize = function () { try { map.resize(); } catch (e) {} };
      M.remove = function () { try { map.remove(); } catch (e) {} };
      return M;
    });
  }
  window.MVMap = { load: load, create: create, rota: rota, estatica: estatica, dist: dist };
})();
