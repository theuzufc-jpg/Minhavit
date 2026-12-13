/* Organização do painel no celular: início com o que importa primeiro,
   cabeçalho compacto e seções longas recolhidas (toque no título para abrir). */
(function () {
  'use strict';
  if (window.MV_MODE !== 'painel') return;
  var mq = matchMedia('(max-width: 760px)');
  var KEY = 'mo-open-v1';
  var LONG_TABS = ['config', 'operacao', 'entregas', 'aparencia', 'plano', 'recursos'];
  var open = {}, big = {};
  try { open = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { open = {}; }
  function saveOpen() { try { sessionStorage.setItem(KEY, JSON.stringify(open)); } catch (e) {} }
  function tab() { return (window.UI && UI.tab) || 'inicio'; }
  function title(el) { var h = el.querySelector(':scope > h3, :scope > h2'); return h ? h.textContent.trim().slice(0, 60) : ''; }

  function organize() {
    document.body.classList.toggle('mo-p', mq.matches);
    if (!mq.matches) return;
    var main = document.querySelector('#app main.main');
    if (!main) return;
    var t = tab();
    main.dataset.moTab = t;
    // Cabeçalho da loja
    var head = Array.prototype.find.call(main.children, function (e) { return e.classList.contains('row') && e.querySelector('h1'); });
    if (head) { head.classList.add('mo-head'); head.classList.toggle('mo-head-sm', t !== 'inicio'); }
    // Início: números e pedidos antes das novidades
    main.classList.toggle('mo-home', !!main.querySelector(':scope > .kpis'));
    // Recursos: configurações de cada recurso ligado ficam atrás de um botão
    if (t === 'recursos') Array.prototype.forEach.call(main.querySelectorAll('.ecard, .aprec'), function (c) {
      var isE = c.classList.contains('ecard');
      var headEl = isE ? c.querySelector(':scope > .ehead') : c.firstElementChild;
      if (!headEl) return;
      var k = 'recursos:' + (headEl.textContent || '').trim().slice(0, 40);
      var rest = Array.prototype.filter.call(c.children, function (x) { return x !== headEl && !x.classList.contains('mo-cfg'); });
      if (!rest.length) return;
      if (!big[k]) { var hgt = rest.reduce(function (a, x) { return a + x.offsetHeight; }, 0); if (hgt < 160) return; big[k] = 1; }
      c.classList.add('mo-fold'); c.dataset.moKey = k;
      rest.forEach(function (x) { x.classList.add('mo-fold-body'); });
      var b = c.querySelector(':scope > .mo-cfg');
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'mo-cfg'; headEl.insertAdjacentElement('afterend', b); }
      var on = !!open[k];
      c.classList.toggle('mo-open', on);
      b.textContent = on ? 'Fechar configurações' : 'Ver configurações';
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    // Seções longas viram sanfona
    if (LONG_TABS.indexOf(t) < 0) return;
    var cards = main.querySelectorAll('.card, .mk-panel-card');
    Array.prototype.forEach.call(cards, function (c) {
      if (c.dataset.moDone) return;
      c.dataset.moDone = '1';
      var k = title(c);
      if (!k || c.parentElement.closest('.mo-acc')) return;
      if (c.querySelectorAll(':scope > *').length < 3 || c.offsetHeight < 230) return;
      c.classList.add('mo-acc');
      c.dataset.moKey = t + ':' + k;
      var h = c.querySelector(':scope > h3, :scope > h2');
      h.classList.add('mo-acc-h');
      h.setAttribute('role', 'button');
      h.setAttribute('tabindex', '0');
      var p = h.nextElementSibling;
      if (p && p.tagName === 'P') p.classList.add('mo-keep');
      setOpen(c, !!open[c.dataset.moKey]);
    });
  }
  function setOpen(c, on) {
    c.classList.toggle('mo-open', on);
    var h = c.querySelector('.mo-acc-h');
    if (h) h.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function toggle(h) {
    var c = h.closest('.mo-acc'); if (!c) return;
    var on = !c.classList.contains('mo-open');
    setOpen(c, on);
    if (on) open[c.dataset.moKey] = 1; else delete open[c.dataset.moKey];
    saveOpen();
  }
  document.addEventListener('click', function (e) {
    var cfg = e.target.closest && e.target.closest('.mo-cfg');
    if (cfg && mq.matches) { e.preventDefault(); e.stopPropagation(); var c = cfg.closest('.mo-fold'); var k = c.dataset.moKey; if (open[k]) delete open[k]; else open[k] = 1; saveOpen(); organize(); return; }
    var h = e.target.closest && e.target.closest('.mo-acc-h');
    if (h && mq.matches) { e.preventDefault(); e.stopPropagation(); toggle(h); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('mo-acc-h')) { e.preventDefault(); toggle(e.target); }
  });
  var pending = false;
  function schedule() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; organize(); }); }
  function start() {
    var app = document.getElementById('app');
    if (!app) return;
    new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    if (mq.addEventListener) mq.addEventListener('change', schedule);
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
