/* Desktop features. The server still calculates price, availability and payment. */
(function () {
  'use strict';
  if (!window.matchMedia) return;
  var wide = matchMedia('(min-width:1024px)');
  if (window.MV_MODE === 'painel') {
    var originalHome = pInicio;
    pInicio = function (s) {
      var page = originalHome(s);
      if (!wide.matches || s.tipo !== 'comida') return page;
      var orders = ordersOf(s.id).filter(function (o) { return !o.cancelado && o.etapa < 4; });
      var program = s.rec && s.rec.fid;
      var loyalty = '';
      if (program && program.on && program.meta > 0) {
        var counts = new Map();
        histAll(s).forEach(function (row) {
          var phone = row.cli.tel;
          if (phone && row.total >= (program.min || 0)) counts.set(phone, (counts.get(phone)||0)+1);
        });
        var ready=0, near=0;
        counts.forEach(function (n,tel) {
          var balance=n-((program.resg||{})[tel]||0)*program.meta;
          if (balance>=program.meta) ready++;
          else if (balance===program.meta-1) near++;
        });
        loyalty='<p class="deskRewards">Fidelidade · Histórico carregado · Prêmio disponível para <b>'+ready+'</b> cliente(s) · A um selo da meta: <b>'+near+'</b></p>';
      }
      return '<section class="deskQueue" aria-label="Fila de pedidos">' +
        colNames(s).slice(0, 4).map(function (label, stage) {
          var pending = orders.filter(function (o) { return o.etapa === stage; })
            .sort(function (a,b) { return new Date(a.criado) - new Date(b.criado); });
          var first = pending[0];
          var act = first ? 'data-act="odet" data-id="' + esc(first.id) + '"' : 'data-act="tab" data-v="pedidos"';
          return '<button ' + act + '>' + esc(label) + '<b>' + pending.length + '</b><small>' +
            (first ? 'Abrir mais antigo · #' + esc(first.num) : 'Ver pedidos') + '</small></button>';
        }).join('') + '</section>' + loyalty + page;
    };
    if (wide.matches && ST.stores.length && UI.tab === "inicio" && view() === "painel") render();
    return;
  }
  var data = window.MV_REAL || {}, s = data.store;
  if (window.MV_MODE !== 'loja' || !s || data.mesa || data.balcao || s.tipo !== 'comida') return;
  var key = window.MV_IS_DEMO ? 'mp:demo-bag:2:' + s.id + ':' + location.pathname + location.search : 'mp:bag:1:' + s.id;
  var items = function () { return UI.cart.filter(function (i) { return i.sid === s.id; }); };
  var originalCart = cartHTML;
  cartHTML = function () {
    var html = originalCart(), phone = waNum(s.whatsapp), bag = items();
    if (!wide.matches || !phone || !bag.length || window.MV_IS_DEMO) return html;
    var msg = ['Olá, ' + s.nome + '! Tenho uma dúvida sobre esta sacola:'].concat(bag.map(function (i) {
      return i.qtd + ' × ' + i.n + (i.ops && i.ops.length ? ' (' + i.ops.join(', ') + ')' : '');
    }), ['Subtotal sem frete: ' + brl(cartTotal(s))]).join('\n');
    return html.replace('>Continuar</button>', '>Continuar</button><a class="deskWA" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + phone + '?text=' + encodeURIComponent(msg) + '">Tirar dúvida pelo WhatsApp →</a>');
  };
  if (!wide.matches) return;
  // Only restore an unchanged configuration in the same tab. Never store contact,
  // address, payment details or free-text instructions.
  function product(id) { return s.prods.find(function (p) { return p.id === id && p.ativo !== false; }); }
  function snapshot() {
    try {
      var bag = items();
      if (!wide.matches || !bag.length || bag.some(function (i) {return i.obs || !product(i.pid);})) {
        sessionStorage.removeItem(key);return;
      }
      sessionStorage.setItem(key, JSON.stringify({at:Date.now(),rows:bag.map(function (i) {
        return {pid:i.pid,qtd:i.qtd,sel:i.sel,v:i.v,ops:i.ops,extra:i.extra,price:i.preco,version:JSON.stringify(product(i.pid))};
      })}));
    } catch (_) {}
  }
  function recover() {
    try {
      var saved = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (!saved || items().length || Date.now()-saved.at>1800000 || !Array.isArray(saved.rows) || !saved.rows.length) return;
      var bag = saved.rows.map(function (i) {
        var p=product(i.pid);
        if (!p || i.version!==JSON.stringify(p) || !Number.isSafeInteger(i.qtd) || i.qtd<1 ||
            !Number.isSafeInteger(i.price) || !Number.isSafeInteger(i.extra) || !Array.isArray(i.ops) ||
            i.ops.some(function (x) {return typeof x!=='string';})) throw Error('invalid bag');
        return {key:uid(),sid:s.id,pid:p.id,n:p.n,img:p.img,qtd:i.qtd,preco:i.price,extra:i.extra,sel:i.sel||{},v:i.v,ops:i.ops,obs:''};
      });
      UI.cart=UI.cart.concat(bag);
      render();
      toast('Recuperamos sua sacola. Confira os itens antes de pedir.');
    } catch (_) {}
  }
  window.addEventListener('pagehide',snapshot);
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',recover,{once:true});
  else recover();
})();
