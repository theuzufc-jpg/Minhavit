/* MINHAVIT — o app de verdade: troca as partes simuladas do protótipo por dados e pagamentos reais.
   Carregado por último. Modos: painel (lojista), loja (vitrine pública) e pedido (acompanhamento). */
(function () {
  var R = window.MV_REAL || {}, M = window.MV_MODE, HOST = location.host;

  /* ---------- utilidades ---------- */
  function api(url, opt) {
    opt = opt || {};
    return fetch(url, { method: opt.method || (opt.body ? 'POST' : 'GET'), headers: opt.body ? { 'Content-Type': 'application/json' } : {}, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store', credentials: 'same-origin', signal: opt.signal })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.status === 401 && M === 'painel') { location.href = '/entrar'; }
          if (!r.ok) throw new Error(j.error || 'Algo deu errado. Tente de novo.');
          return j;
        });
      });
  }
  window.mvApi = api;
  function storeUrl(s) { return location.origin + '/loja/' + (s || store()).slug; }
  function digits(t) { return String(t || '').replace(/\D/g, ''); }
  function waLink(tel, txt) { var n = waNum(tel); if (!n) return ''; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(txt || ''); }
  function typing() { var a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); }
  function qrImg(d, size) { return '<img class="mvqr" src="/api/app/qr?d=' + encodeURIComponent(d) + '" width="' + (size || 210) + '" height="' + (size || 210) + '" alt="QR Code">'; }

  /* tira do app tudo o que era só da demonstração */
  function clean(h) {
    if (!h) return h;
    return String(h)
      .split('minhavit.com.br/').join(HOST + '/loja/')
      .replace(/<button[^>]*data-act="simorder"[^>]*>[\s\S]*?<\/button>/g, '<button class="btn p" data-act="simorder">' + ic('plus', 18) + ' Lançar pedido</button>')
      .replace(/(<button[^>]*?)>Simular pagamento aprovado<\/button>/g, '$1 disabled>Aguardando pagamento</button>')
      .replace(/<button[^>]*data-act="adv"[^>]*>Simular pagamento<\/button>/g, '<span class="pill warn">Aguardando pagamento</span>')
      .replace(/<button[^>]*data-act="pxlate"[^>]*>Simular: Pix caiu depois<\/button>/g, '')
      .replace(/<div class="card" style="border-style:dashed"><h3>Demonstração<\/h3>[\s\S]*?<\/div><\/div>/g, '')
      .replace(/<div class="bx" style="border-style:dashed"><strong>Demonstração<\/strong>[\s\S]*?<\/div><\/div>/g, '')
      .replace(/<p[^>]*>Demonstração: nenhum pagamento real é feito\.<\/p>/g, '')
      .replace(/<small[^>]*>Demonstração: nenhuma cobrança é feita\.<\/small>/g, '')
      .replace(/<button class="btn p" data-act="plpaid"[^>]*>Simular: paguei<\/button>/g, '<div class="pwait6" style="justify-content:center"><span class="dot6"></span> Aguardando o Pix… o plano ativa sozinho.</div>')
      .replace(/<a class="btn" href="#entregador">App do entregador<\/a>/g, '')
      .replace(/<a href="#entregador">[\s\S]*?<\/a>/g, '')
      .replace(/ Na demonstração, a aprovação chega em alguns segundos\./g, '');
  }
  Object.keys(VIEWS).forEach(function (k) { var f = VIEWS[k]; VIEWS[k] = function () { return clean(f.apply(this, arguments)); }; });
  var _render = render;
  render = function () {
    _render();
    var ov = document.getElementById('ov'); if (!ov || !ov.innerHTML) return;
    var h = ov.innerHTML, c = clean(h); if (c === h) return;
    var sh = ov.querySelector('.sheet'), sc = sh ? sh.scrollTop : 0;
    ov.innerHTML = c;
    sh = ov.querySelector('.sheet'); if (sh && sc) sh.scrollTop = sc;
  };
  demoMenu = function () { return ''; };

  /* lojas de exemplo continuam disponíveis só para modelos e produtos de exemplo */
  store = function (id) {
    id = id || UI.storeId;
    return ST.stores.find(function (s) { return s.id === id; }) || (window.MV_DEMO.stores.find(function (s) { return s.id === id; })) || ST.stores[0] || window.MV_DEMO.stores[0];
  };
  var _prev = previewStore;
  previewStore = function (w) { var keep = ST.stores; ST.stores = window.MV_DEMO.stores.concat(keep); try { return _prev(w); } finally { ST.stores = keep; } };

  /* QR Code de verdade (Pix, mesas e mensalidade) */
  window.__qr = null;
  qrSVG = function (seed) {
    if (window.__qr) return qrImg(window.__qr);
    if (M === 'painel' && UI.tab === 'recursos') { var n = Math.round((seed - 3) / 7); return qrImg(storeUrl() + '?mesa=' + n); }
    return '<div style="width:210px;height:210px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:#fff;color:#999;font-size:13px;text-align:center;margin:0 auto">Gerando QR…</div>';
  };
  pixCode = function (s, o) { return (o && o.pixCopy) || ''; };

  ACT.share = function () { var u = storeUrl(); if (navigator.share) navigator.share({ title: store().nome, url: u }).catch(function () {}); else copyTxt(u, 'Link da loja copiado'); };
  ACT.copylink = function () { copyTxt(storeUrl(), 'Link da loja copiado'); };
  ACT.wa = function () { var s = store(), l = waLink(s.whatsapp, 'Olá! Vim pela loja ' + s.nome + ' na Mypeddi.'); if (l) window.open(l, '_blank'); else toast('A loja ainda não cadastrou o WhatsApp'); return 'nav'; };
  VIEWS.entregador = function () { return '<div class="wiz"><div class="card" style="text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center"><h2>App do entregador</h2><p class="mut">Está chegando. Por enquanto, os pedidos de entrega aparecem no painel e você avisa o cliente pelo WhatsApp.</p><button class="btn p" data-act="tab" data-v="pedidos" onclick="location.hash=\'painel\'">Voltar ao painel</button></div></div>'; };
  VIEWS.inicio = function () {
    if (M === 'painel') { setTimeout(function () { location.hash = ST.stores.length ? 'painel' : 'cadastro'; }, 0); return ''; }
    if (M === 'loja') { setTimeout(function () { location.hash = 'loja'; }, 0); return ''; }
    setTimeout(function () { location.hash = 'pedido'; }, 0); return '';
  };

  /* impressão da comanda de verdade */
  ACT.comprint = function () {
    var p = document.querySelector('.cmd .paper'); if (!p) return;
    var w = window.open('', '_blank', 'width=420,height=700'); if (!w) { toast('Permita janelas para imprimir'); return; }
    w.document.write('<html><head><title>Comanda</title><link rel="stylesheet" href="/app/base.css"><link rel="stylesheet" href="/app/v3.css"><style>body{background:#fff;margin:0;padding:8px}.paper{box-shadow:none!important;margin:0 auto}</style></head><body>' + p.outerHTML + '<script>setTimeout(function(){print();},400)<\/script></body></html>');
    w.document.close(); UI.comanda = null;
  };

  /* fotos: no painel sobem para o armazenamento; na vitrine viram imagem leve para enviar */
  function shrink(f, max, cb) {
    var r = new FileReader();
    r.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c); }; im.onerror = function () { toast('Não deu para abrir essa imagem'); }; im.src = r.result; };
    r.readAsDataURL(f);
  }
  resizeFile = function (f, cb, kind) {
    if (M !== 'painel') { shrink(f, 1400, function (c) { cb(c.toDataURL('image/jpeg', .82)); }); return; }
    function send(blob) {
      if(!blob){toast('Não foi possível preparar a foto.');return;}
      var ct = blob.type;
      api('/api/painel/upload', { body: { contentType: ct } }).then(function (u) {
        return fetch(R.supabaseUrl + '/storage/v1/object/upload/sign/public/' + u.path + '?token=' + encodeURIComponent(u.token), { method: 'PUT', headers: { 'Content-Type': ct, 'x-upsert': 'false' }, body: blob })
          .then(function (r) { if (!r.ok) throw new Error('Não deu para enviar a foto.'); cb(u.url); });
      }).catch(function (e) { toast(e.message); });
    }
    if(kind==='logo'||kind==='banner'){
      if(!['image/jpeg','image/png','image/webp'].includes(f.type)){toast('Use uma foto JPG, PNG ou WebP.');return;}
      if(f.size<=6*1024*1024){send(f);return;} // Preserve pixels and transparency on typical uploads.
      shrink(f, 2560, function(c){c.toBlob(function(b){if(b&&b.size>6*1024*1024){toast('A foto é grande demais. Use um arquivo de até 6 MB.');return;}send(b);}, f.type, .95);});
      return;
    }
    shrink(f, 1800, function(c){c.toBlob(send,'image/jpeg',.9);});
  };

  if (M === 'painel') painel(); else cliente();
  render();

  /* =================================================================== */
  /* PAINEL DO LOJISTA                                                    */
  /* =================================================================== */
  function painel() {
    if (R.store) UI.storeId = R.store.id;
    try { var u0 = JSON.parse(sessionStorage.getItem('mv-ui') || 'null'); if (u0 && u0.tab) UI.tab = u0.tab; } catch (e) {}
    var snap = { store: R.store ? JSON.stringify(R.store) : null, orders: {} };
    ST.orders.forEach(function (o) { snap.orders[o.id] = JSON.stringify(o); });
    var saveT = null, saving = false, pendingSave = null;

    window.mvReload = function () { return reloadStore(); };
    function reloadStore() { return api('/api/app/me').then(function (r) { if (r.store) { ST.stores = [r.store]; snap.store = JSON.stringify(r.store); R.mpAvailable = r.mpAvailable; R.plansAvailable = r.plansAvailable; } render(); }); }
    function sync() {
      var s = ST.stores[0];
      if (saving) return pendingSave ? pendingSave.then(function (ok) { return ok && sync(); }) : Promise.resolve(false);
      if (s) {
        var js = JSON.stringify(s);
        if (js !== snap.store) {
          saving = true; var sent = js;
          pendingSave = api('/api/app/store', { method: 'PUT', body: { config: s } }).then(function (r) {
            saving = false; var cur = ST.stores[0];
            var unchanged = JSON.stringify(cur) === sent;
            ['slug', 'plano', 'max', 'assin', 'pag'].forEach(function (k) { cur[k] = r.store[k]; }); if (r.store.receb) { cur.receb = cur.receb || r.store.receb; cur.receb.mpOk = r.store.receb.mpOk; cur.receb.modo = r.store.receb.modo; }
            cur.revision = r.store.revision;
            snap.store = unchanged ? JSON.stringify(cur) : sent;
            if (JSON.stringify(cur) !== snap.store) return sync();
            return true;
          }).catch(function (e) { saving = false; toast(e.message); reloadStore(); return false; });
          return pendingSave;
        }
      }
      ST.orders.forEach(function (o) {
        var j = JSON.stringify(o); if (snap.orders[o.id] === j || !o.dbId) return;
        snap.orders[o.id] = j;
        busyOrders.add(o.id);
        api('/api/app/order', { method: 'PATCH', body: { id: o.id, doc: o } }).then(function(r){
          if(JSON.stringify(o)===j){Object.assign(o,r.order);snap.orders[o.id]=JSON.stringify(o);}
        }).catch(function (e) { last=0;toast(e.message); }).finally(function(){busyOrders.delete(o.id);pollOrders();});
      });
      return Promise.resolve(true);
    }
    window.mvSync = function () { clearTimeout(saveT); return sync(); };
    save = function () { clearTimeout(saveT); saveT = setTimeout(sync, 600); try { sessionStorage.setItem('mv-ui', JSON.stringify({ tab: UI.tab })); } catch (e) {} };
    ACT.rcsave = function () {
      var s = store(), k = recebOf(s).chave;
      if (!String(k.v || '').trim() || !String(k.nome || '').trim()) { toast('Preencha a chave Pix e o nome do recebedor.'); return; }
      clearTimeout(saveT);
      toast('Salvando dados do Pix…');
      sync().then(function (ok) { if (ok) toast('Dados do Pix salvos na loja.'); });
      return 'nav';
    };
    window.addEventListener('beforeunload', function () { if (saveT) { clearTimeout(saveT); sync(); } });

    /* O painel continua mostrando os pedidos ao vivo, sem perder o que chegou durante uma edição. */
    var busyOrders = new Set(), retryPoll=false;
    window.mvRefreshOrders=pollOrders;
    window.mvAccepted=function(o){snap.orders[o.id]=JSON.stringify(o);};
    var last = Number(R.ordersSince) || Date.now() - 60000, polling = false, ordersNeedRender = false;
    function renderPendingOrders() {
      if (ordersNeedRender && !document.hidden && !typing() && !UI.edit) {
        ordersNeedRender = false;
        render();
      }
    }
    function pollOrders() {
      renderPendingOrders();
      if (!ST.stores.length || document.hidden) return;
      if(polling){retryPoll=true;return;}
      polling = true;
      var request = new AbortController();
      var timeout = setTimeout(function () { request.abort(); }, 15000);
      api('/api/app/orders?since=' + last, { signal: request.signal }).then(function (r) {
        if (document.hidden || !Array.isArray(r.orders) || !Number.isFinite(r.now)) return;
        if(r.storeId!==store().id){window.mvOffline=true;return;}
        window.mvOffline=false;
        var changed = false, novos = [], eventos=[], skipped=false;
        r.orders.forEach(function (d) {
          var i = ST.orders.findIndex(function (x) { return x.id === d.id; }), loc = i >= 0 ? ST.orders[i] : null;
          if(busyOrders.has(d.id) || (loc && snap.orders[d.id] !== JSON.stringify(loc))){skipped=true;return;} // alteração local ainda sendo salva
          if (loc && JSON.stringify(loc) === JSON.stringify(d)) return;
          if (!loc) {
            ST.orders.push(d);
            if (!d.cancelado) {
              novos.push(d); UI.fresh[d.id] = 1;
              // Mantém o destaque até a decisão.
            }
          }
          else {
            if(!d.cancelado && (d.comp?.t!==loc.comp?.t || d.avisoPix!==loc.avisoPix || (d.pag?.status==="pago"&&loc.pag?.status!=="pago"))) eventos.push(d);
            ST.orders[i] = d;
          }
          if(d.cancelado||d.etapa>1)delete UI.fresh[d.id];
          snap.orders[d.id] = JSON.stringify(d); changed = true;
        });
        if(!skipped) last = r.now;
        ordersNeedRender = ordersNeedRender || changed;
        renderPendingOrders();
        var som = recOf(store()).som;
        if ((novos.length||eventos.length) && som.on && !document.hidden) {
          beep(eventos.length?'sino':som.tipo); window.mvLastBell=Date.now();
        }
        if(eventos.length) toast('Pagamento atualizado · #'+eventos[0].num);
        showOrderAlert(store(), novos);
      }).catch(function () {window.mvOffline=true;}).finally(function () { clearTimeout(timeout); polling = false;
        if(retryPoll){retryPoll=false;setTimeout(pollOrders,180);}
      });
    }
    document.addEventListener('visibilitychange', pollOrders);
    document.addEventListener('focusout', function () { setTimeout(renderPendingOrders, 0); });
    window.addEventListener('pageshow', pollOrders);
    window.addEventListener('online', pollOrders);
    // Chrome/Safari permitem áudio após a primeira interação real com o painel.
    function soundUnlock(e) {
      if (e.isTrusted && ST.stores.length && recOf(store()).som.on) unlockBeep();
    }
    document.addEventListener('pointerup', soundUnlock, { passive: true });
    document.addEventListener('keydown', soundUnlock);
    setInterval(pollOrders, 5000);
    pollOrders();

    /* cadastro guiado → cria a loja de verdade */
    var HAS = {}; (R.imgs || []).forEach(function (x) { HAS[x] = 1; });
    function fixImg(p, s) {
      var ok = function (x) { return !x || x.indexOf('img/') !== 0 || HAS[x.split('#')[0]]; };
      if (p.imgs) p.imgs = p.imgs.filter(ok);
      if (!ok(p.img)) p.img = (p.imgs && p.imgs[0]) || ('svg:' + (s.tipo === 'comida' ? 'copo' : 'garrafa') + ':' + s.pal.p);
    }
    ACT.wcreate = function () {
      if (saving) return 'nav';
      var w=UI.wiz;
      var s = previewStore(w);
      if(s.entrega?.local && ['fixa','gratis'].includes(w.taxa)){
        var fee=w.taxa==='gratis'?0:Math.max(0,cents(w.taxaValor??'5,00'));
        Object.assign(s.entrega.local,{taxaModo:'fixa',fixa:fee,bairros:[{n:(w.cidade||'Cidade').split('/')[0]+' (toda a cidade)',taxa:fee,tempo:'30–50 min'}]});
      }
      s.codigoParceiro=w.codigoParceiro||'';
      if(w.exemplo)(s.prods||[]).forEach(p=>{p.ativo=false;delete p.mt;});
      if(w.exemplo && !s.prods?.length){toast('Modelo indisponível. Escolha outro segmento ou comece vazio.');return 'nav';}
       delete s.id; s.slug = slugify(UI.wiz.slug || s.nome);
      (s.prods || []).forEach(function (p) { fixImg(p, s); });
      if (s.banner && s.banner.img && s.banner.img.indexOf('img/') === 0 && !HAS[s.banner.img]) s.banner = { tipo: 'padrao' };
      recebOf(s); syncPag(s); recOf(s);
      saving = true; toast('Criando sua loja…');
      if (!UI.wiz.exemplo) { s.prods = []; s.cats = typeof nchCats === 'function' ? nchCats(UI.wiz.seg, s.tipo) : []; if (UI.wiz.seg === 'pizza' && typeof pzDef === 'function') s.pz = pzDef(); }
      var logoData = s.logo && typeof s.logo.img === 'string' && s.logo.img.indexOf('data:') === 0 ? s.logo.img : null; if (logoData) delete s.logo.img;
      api('/api/app/store', { body: { config: s } }).then(function (r) {
        saving = false; try { sessionStorage.setItem('mv-bemvindo', '1'); } catch (e) {} ST.stores = [r.store]; UI.storeId = r.store.id; snap.store = JSON.stringify(r.store);
        UI.wiz = null; UI.tab = 'inicio'; UI.bemvindo = true; location.hash = 'painel'; render();

        if (logoData) fetch(logoData).then(function (x) { return x.blob(); }).then(function (blob) {
          var ct = blob.type === 'image/png' ? 'image/png' : 'image/jpeg';
          return api('/api/painel/upload', { body: { contentType: ct } }).then(function (u) {
            return fetch(R.supabaseUrl + '/storage/v1/object/upload/sign/public/' + u.path + '?token=' + encodeURIComponent(u.token), { method: 'PUT', headers: { 'Content-Type': ct, 'x-upsert': 'false' }, body: blob }).then(function (x) { if (!x.ok) throw new Error(); var st = ST.stores[0]; st.logo = Object.assign({}, st.logo || {}, { img: u.url }); save(); render(); });
          });
        }).catch(function () { toast('A loja foi criada, mas a logo não subiu. Envie de novo em Aparência › Logo.'); });
      }).catch(function (e) { saving = false; toast(e.message); });
      return 'nav';
    };

    /* navegação para fora do painel */
    ACT.openstore = function () { window.open(storeUrl(), '_blank'); return 'nav'; };
    ACT.seeorder = function (d) { var o = ST.orders.find(function (x) { return x.id === d.id; }); if (o && o.token) window.open('/pedido/' + o.token, '_blank'); return 'nav'; };
    ACT.simorder = function () { window.open(storeUrl() + '?balcao=1', '_blank'); return 'nav'; };
    ACT.mesatest = function (d) { window.open(storeUrl() + '?mesa=' + d.v, '_blank'); return 'nav'; };
    ACT.mesaprint = function () {
      var s = store(), n = recOf(s).mesa.qtd, w = window.open('', '_blank'); if (!w) { toast('Permita janelas para imprimir'); return; }
      var cells = ''; for (var i = 1; i <= n; i++) cells += '<div style="border:1px solid #ddd;border-radius:12px;padding:12px;text-align:center;break-inside:avoid"><b style="font-size:18px">' + esc(s.nome) + '</b><img src="/api/app/qr?d=' + encodeURIComponent(storeUrl() + '?mesa=' + i) + '" style="width:100%;display:block"><div style="font-size:26px;font-weight:800">Mesa ' + i + '</div><small>Aponte a câmera e peça aqui</small></div>';
      w.document.write('<html><head><title>QR das mesas</title></head><body style="font-family:system-ui;margin:12px"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">' + cells + '</div><script>setTimeout(function(){print()},800)<\/script></body></html>'); w.document.close();
    };

    /* Mercado Pago de verdade */
    ACT.mpcon = function () {
      if (!R.mpAvailable) { toast('O Mercado Pago entra no ar em breve. Por enquanto use o Pix na sua chave.'); return; }
      if (!confirm('Pedidos pagos online (Pix ou cartão) a partir de R$ 20 têm a taxa de R$ 0,49 da Mypeddi, além da taxa do Mercado Pago. Dinheiro e cartão na entrega continuam sem taxa. Você concorda?')) return;
      api('/api/painel/store', { method: 'PATCH', body: { acceptFee: true } }).then(function () { location.href = '/api/mp/connect'; }).catch(function (e) { toast(e.message); });
      return 'nav';
    };
    ACT.mpoff = function () {
      if (!confirm('Desconectar o Mercado Pago? O Pix na sua chave continua funcionando.')) return;
      api('/api/mp/connect', { method: 'DELETE' }).then(function () { toast('Mercado Pago desconectado.'); reloadStore(); }).catch(function (e) { toast(e.message); });
      return 'nav';
    };
    ACT.mpcreate = function () { window.open('https://www.mercadopago.com.br/hub/registration/landing', '_blank'); return 'nav'; };
    var _rcv = ACT.rcvmodo;
    ACT.rcvmodo = function (d) { if (d.v === 'auto') { toast('A conta automática chega em breve. Use o Mercado Pago ou o Pix na sua chave.'); return; } return _rcv(d); };
    ACT.autocreate = function () { toast('A conta automática chega em breve.'); };
    ACT.mecon = function () { toast('A geração de etiquetas pelo Melhor Envio chega em breve. Por enquanto o frete é calculado pela região do CEP.'); };
    var mp = new URLSearchParams(location.search).get('mp');
    if (mp) { var mpMsg = { ok: 'Mercado Pago conectado! Pix e cartão confirmam sozinhos.', negado: 'A autorização foi cancelada no Mercado Pago. Tente novamente.', expirou: 'A autorização expirou. Toque em Conectar Mercado Pago novamente.', sessao: 'Sua sessão mudou durante a conexão. Entre novamente na mesma conta e tente de novo.', credenciais: 'O Mercado Pago recusou a conexão. Confira a URL de retorno e as credenciais do aplicativo.', erro: 'Não foi possível concluir a conexão. Tente novamente.' }; setTimeout(function () { toast(mpMsg[mp] || mpMsg.erro); }, 300); history.replaceState(null, '', '/painel#painel'); UI.tab = 'config'; }

    /* mensalidade por Pix (vai para a conta da plataforma) */
    var planPoll = null, planBusy = false;
    ACT.planpay = function (d) {
      if (!R.plansAvailable) { toast('O pagamento da mensalidade pelo app chega em breve.'); return; }
      var p = paidPlan(d.v), an = !!UI.anual;
      if (planBusy || UI.payPlan || !planPaymentAllowed(store(), p)) return 'nav';
      var amount = an ? p.a : p.m;
      planBusy = true;
      UI.fnCard = null;
      toast('Gerando o Pix…');
      api('/api/painel/plano', { body: { plan: p.n.toLowerCase(), anual: an, amount: amount } }).then(function (r) {
        if (r.amount !== amount || !r.id || !r.copy) throw new Error('Confira o valor do plano e tente gerar o Pix novamente.');
        var invoice = UI.payPlan = { plano: p.n, anual: an, real: r };
        render();
        clearInterval(planPoll);
        planPoll = setInterval(function () {
          api('/api/painel/plano?id=' + encodeURIComponent(r.id)).then(function (x) {
            if (UI.payPlan !== invoice) return;
            if (x.status === 'approved') {
              clearInterval(planPoll); UI.payPlan = null;
              toast('Pagamento confirmado · plano ' + p.n + ' ativo'); reloadStore();
            } else if (['cancelled', 'expired', 'rejected'].indexOf(x.status) >= 0) {
              clearInterval(planPoll); UI.payPlan = null; render(); toast('Pix encerrado. Você pode gerar outro código.');
            }
          }).catch(function () {});
        }, 5000);
      }).catch(function (e) { toast(e.message); }).finally(function () { planBusy = false; });
      return 'nav';
    };
    ACT.pmclose = function () { clearInterval(planPoll); UI.payPlan = null; };
    ACT.plpaid = function () { toast('Assim que o Pix cair, o plano ativa sozinho.'); };
    ACT.plsim = ACT.cardsave = function () {};
    ACT.plano = ACT.upok = ACT.planfree = function () { UI.upsell = null; UI.tab = 'plano'; };
    ACT.cardopen = function () { toast('Selecione uma opção de pagamento em Meu plano.'); };
    // Sempre usar os dados da cobrança real, inclusive quando o teste já expirou.
    planModal = function () {
      var invoice = UI.payPlan, P = invoice && invoice.real;
      if (!P || !P.copy) return '';
      var img = P.qr ? '<img class="mvqr" src="data:image/png;base64,' + esc(P.qr) + '" width="210" height="210" alt="QR Code do Pix">' : qrImg(P.copy);
      return '<div class="scrim" data-act="pmclose"><div class="ups" data-stop="1" style="text-align:center;align-items:center" role="dialog" aria-label="Pagamento do plano por Pix">' +
        '<button class="x" data-act="pmclose" aria-label="Fechar">' + ic('x', 20) + '</button><small class="mut" style="margin-top:18px">Mypeddi · ' + esc(invoice.plano) + (invoice.anual ? ' anual' : ' mensal') + '</small>' +
        '<h2>Pague ' + brl(P.amount) + ' com Pix</h2>' + img +
        '<button class="btn p" data-act="copy" data-v="' + esc(P.copy) + '">' + ic('copy', 18) + ' Copiar código Pix</button>' +
        '<div class="pwait6" role="status"><span class="dot6"></span> Aguardando confirmação do Pix</div></div></div>';
    };
    VIEWS.painel = function () { return clean(ST.stores.length ? renderPainel() : (setTimeout(function () { location.hash = 'cadastro'; }, 0), '')); };

    /* Menu: atalhos extras do app real */
    var _menu = pMenu;
    pMenu = function (s) {
      var x = [['/parceiros','chart','#edf1ff','#1d3fe0','Indicações','Parceiro Mypeddi e Indique e Ganhe'],['/suporte','store','#edf1ff','#1d3fe0','Academia Mypeddi','Vídeos, dúvidas e suporte'],['/caixa', 'cash', '#E3F6EC', '#0F7B4D', 'Caixa do dia', 'Abrir, fechar, sangria e suprimento'], ['/extrato', 'chart', '#EAEFFF', '#1D3FE0', 'Extrato e planilha', 'Recebimentos por forma de pagamento · baixar CSV']];
      var extra = x.map(function (i) { return '<a href="' + i[0] + '"><span class="eic" style="background:' + i[2] + ';color:' + i[3] + '">' + ic(i[1], 22) + '</span><span><b>' + i[4] + '</b><small>' + i[5] + '</small></span>' + ic('back', 18) + '</a>'; }).join('') +
        '<button data-act="logout"><span class="eic" style="background:#FDECEA;color:#B42318">' + ic('x', 22) + '</span><span><b>Sair</b><small>' + esc(R.email || '') + '</small></span></button>';
      return _menu(s).replace(/<\/div>$/, extra + '</div>');
    };
    XT.menu = function (s) { return pMenu(s); };
    ACT.logout = function () { fetch('/api/auth/logout', { method: 'POST' }).finally(function () { location.href = '/entrar'; }); return 'nav'; };
  }

  /* =================================================================== */
  /* VITRINE E ACOMPANHAMENTO (cliente)                                   */
  /* =================================================================== */
  function cliente() {
    var s0 = ST.stores[0]; UI.storeId = s0.id;
    if (M === 'loja') { UI.mesa = R.mesa || 0; }
    if (M === 'pedido') { UI.orderId = R.order.id; }
    var KEYP = 'mv-pedidos-' + s0.slug;
    function remember() {
      if (M !== 'loja') return;
      try { localStorage.setItem(KEYP, JSON.stringify(ST.orders.filter(function (o) { return o.token; }).slice(-20))); } catch (e) {}
    }
    function put(doc) {
      var i = ST.orders.findIndex(function (x) { return x.id === doc.id || (x.token && x.token === doc.token); });
      if (i >= 0) { var keep = ST.orders[i]; if (keep.comp && keep.comp.checking && !(doc.comp && doc.comp.verdict)) doc.comp = keep.comp; ST.orders[i] = doc; } else ST.orders.push(doc);
      remember(); return doc;
    }
    function cur() { return ST.orders.find(function (x) { return x.id === UI.orderId; }); }

    /* guarda as escolhas do produto para o servidor recalcular */
    var _add = addToCart;
    addToCart = function () {
      var sh = UI.sheet, n = UI.cart.length; _add();
      if (sh && UI.cart.length > n) { var it = UI.cart[UI.cart.length - 1]; it.sel = JSON.parse(JSON.stringify(sh.sel || {})); it.v = sh.v; }
    };
    if (typeof _newOrder === 'function') newOrderFrom = _newOrder; // sem som de "pedido novo" no celular do cliente
    function restoreSel(o, from) { if (!o) return; for (var j = from; j < UI.cart.length; j++) { var it = UI.cart[j], src = o.itens[j - from]; if (src) { it.sel = src.sel || {}; it.v = src.v; } } }

    /* finalizar: o servidor confere preços, frete, cupom, estoque e gera o Pix */
    var pending = null, busy = false;
    var _place = placeOrder;
    var tentativa, signature;
    placeOrder = function () {
      if(window.MV_IS_DEMO){ACT.checkout();return;}
      if (busy) return;
      var s = store();
      pending = { cart: UI.cart.filter(function (i) { return i.sid === s.id; }).map(function (i) { return { pid: i.pid, qtd: i.qtd, sel: i.sel || {}, v: i.v, obs: i.obs || '', gramas: i.gramas }; }), cartUI: JSON.parse(JSON.stringify(UI.cart)), ck: JSON.parse(JSON.stringify(UI.ck || {})) };
      _place();
    };
    save = function () {
      remember();
      var o = ST.orders.find(function (x) { return !x.token && !x.__env; });
      if (!o || !pending) return;
      o.__env = 1; busy = true; var p = pending; pending = null;
      var ck = p.ck; ck.mesa = UI.mesa || 0;
      var wait = document.createElement('div'); wait.className = 'mvbusy'; wait.textContent = 'Enviando seu pedido…'; document.body.appendChild(wait);
      var key=JSON.stringify([p.cart,ck]);
      if(signature!==key||!tentativa){signature=key;tentativa=window.crypto?.randomUUID?.();}
      api('/api/app/orders', { body: { tentativa:tentativa, slug: s0.slug, cart: p.cart, ck: ck, source: R.balcao ? 'balcao' : 'loja' } }).then(function (r) {
        if (!r || !r.order) throw new Error('Não foi possível registrar o pedido. Tente de novo.');
        busy = false; wait.remove();
        tentativa=null; var doc = r.order, i = ST.orders.indexOf(o); ST.orders[i] = doc; if (UI.orderId === o.id) UI.orderId = doc.id;
        remember();
        if (doc.pag.metodo === 'cartao' && doc.checkoutUrl) { location.href = doc.checkoutUrl; return; }
        render();
      }).catch(function (e) {
        busy = false; wait.remove();
        ST.orders = ST.orders.filter(function (x) { return x !== o; });
        UI.cart = p.cartUI; UI.ck = Object.assign(p.ck, { err: e.message }); UI.orderId = null; UI.ckStep = 'form';
        toast(e.message); location.hash = 'loja'; render();
      });
    };

    /* telas de pagamento com o Pix real */
    var _p6 = pay6;
    pay6 = function (s) {
      var o = cur();
      if (o && !o.token) return '<div class="ck c6" style="text-align:center"><h1>Enviando seu pedido…</h1><p class="pt6">Só um instante.</p></div>';
      window.__qr = o && o.pixCopy; try { return _p6(s); } finally { window.__qr = null; }
    };
    var _pay = payHTML;
    payHTML = function (s) {
      var o = cur();
      if (UI.ckStep === 'cartao') return '<div class="ck" style="text-align:center;align-items:center"><h1 style="font-size:26px">Abrindo o pagamento seguro…</h1><p style="color:var(--mt)">Você vai pagar no Mercado Pago e volta para cá.</p>' + (o && o.checkoutUrl ? '<a class="go" href="' + esc(o.checkoutUrl) + '" style="display:flex;align-items:center;justify-content:center;width:100%;max-width:420px;min-height:54px;border-radius:16px;background:var(--p);color:var(--on);font-weight:800;text-decoration:none">Pagar com cartão</a>' : '') + '</div>';
      window.__qr = o && o.pixCopy; try { return _pay(s); } finally { window.__qr = null; }
    };

    /* Comprovante é apenas apoio à conferência; o lojista confirma no banco. */
    checkComp = function (o, img) {
      if (!o.token) return;
      o.comp = { img: img, checking: true }; render();
      api('/api/app/pedido/' + o.token, { body: { action: 'comp', image: img } }).then(function (r) {
        var d = put(r.order); UI.orderId = d.id;
        toast('Comprovante enviado. A loja vai confirmar o Pix no banco.');
        if (UI.ckStep === 'pixchave') { UI.ckStep = null; UI.ck = {}; go('pedido'); }
        render();
      }).catch(function (e) { o.comp = null; toast(e.message); render(); });
    };

    ACT.declarePix=function(){
      var o=cur();if(!o?.token)return 'nav';
      api('/api/app/pedido/'+o.token,{body:{action:'aviso'}}).then(function(r){put(r.order);UI.ckStep=null;go('pedido');render();}).catch(function(e){toast(e.message);});
      return 'nav';
    };
    document.addEventListener('change',function(e){
      if(!e.target.matches?.('[data-mv-proof]'))return;
      var f=e.target.files[0],o=cur();if(!f||!o)return;
      if(f.size>3000000){toast('Escolha uma imagem ou PDF de até 3 MB.');return;}
      var reader=new FileReader();reader.onload=function(){checkComp(o,reader.result);};reader.readAsDataURL(f);
    },true);
    ACT.pxquit = function () {
      var o = cur(); if (o && o.token) api('/api/app/pedido/' + o.token, { body: { action: 'quit' } }).then(function (r) { put(r.order); }).catch(function () {});
      if (o) { o.cancelado = true; o.naoPago = 'desistiu'; }
      UI.ckStep = null; UI.ck = {}; toast('Pedido cancelado. Nada foi cobrado.');
    };
    var _swap = ACT.pxswap;
    ACT.pxswap = function (d) {
      var o = cur(); if (o && o.token) api('/api/app/pedido/' + o.token, { body: { action: 'swap' } }).then(function (r) { put(r.order); }).catch(function () {});
      if (M === 'pedido') { try { if (o) sessionStorage.setItem('mv-again', JSON.stringify(o.itens)); } catch (e) {} location.href = '/loja/' + s0.slug; return 'nav'; }
      var n = UI.cart.length, r = _swap(d); restoreSel(o, n);
      return r;
    };
    var _again = ACT.pxagain;
    ACT.pxagain = function (d) {
      var o = ST.orders.find(function (x) { return x.id === d.id; }), n = UI.cart.length;
      if (M === 'pedido') { try { sessionStorage.setItem('mv-again', JSON.stringify(o.itens)); } catch (e) {} location.href = '/loja/' + s0.slug; return 'nav'; }
      var r = _again(d); restoreSel(o, n); return r;
    };
    try { var ag = JSON.parse(sessionStorage.getItem('mv-again') || 'null'); if (ag && M === 'loja') { sessionStorage.removeItem('mv-again'); ag.forEach(function (i) { UI.cart.push({ key: uid(), sid: s0.id, pid: i.pid, n: i.n, img: i.img, qtd: i.qtd, preco: i.preco, extra: i.extra || 0, ops: i.ops || [], obs: i.obs || '', sel: i.sel || {}, v: i.v }); }); } } catch (e) {}
    ACT.pxnew = function () {
      var o = cur(); if (!o || !o.token) return;
      if (o.cancelado || o.naoPago || o.pag.metodo !== 'pixmanual') { toast('Faça um novo pedido para reservar o estoque novamente.'); return ACT.pxswap({}); }
      api('/api/app/pedido/' + o.token, { body: { action: 'renew' } }).then(function (r) { put(r.order); UI.ckStep = 'pixchave'; render(); }).catch(function (e) { toast(e.message); });
    };
    ACT.pxreopen = function () { var o = cur(); if (!o) return; UI.ckStep = o.pag.metodo === 'pixmanual' ? 'pixchave' : 'pix'; go('loja'); return 'nav'; };
    ACT.approve = function () {};
    ACT.paycard = function () { var o = cur(); if (o && o.checkoutUrl) location.href = o.checkoutUrl; };

    /* avaliação depois de receber */
    ACT.rvsend = function () {
      var rv = UI.rv, o = ST.orders.find(function (x) { return x.id === (rv && rv.oid); });
      if (!rv || !rv.nota) { toast('Escolha de 1 a 5 estrelas'); return; }
      if (!o || !o.token) return;
      api('/api/app/pedido/' + o.token, { body: { action: 'review', nota: rv.nota, txt: rv.txt || '', img: rv.img || '' } }).then(function (r) {
        put(r.order); var s = store(); recOf(s).aval.list.unshift({ n: o.cliente.n.split(' ')[0], nota: rv.nota, txt: rv.txt || '', img: '', t: Date.now(), vis: true, resp: '' });
        UI.rv = null; toast('Obrigado pela avaliação!'); render();
      }).catch(function (e) { toast(e.message); });
    };

    /* cupom que não aparece na loja: confere no servidor */
    var _cup = ACT.cupom;
    ACT.cupom = function (d) {
      var cod = String((d && d.v) || (UI.ck && UI.ck.cupomTxt) || '').trim().toUpperCase(); if (!cod) return _cup(d);
      if (cupFind(store(), cod)) return _cup(d);
      api('/api/app/cupom?slug=' + encodeURIComponent(s0.slug) + '&cod=' + encodeURIComponent(cod)).then(function (r) {
        if (r.cupom) { recOf(store()).cupons.list.push(Object.assign(r.cupom, { pub: false })); }
        _cup(d); render();
      }).catch(function () { _cup(d); render(); });
      return 'nav';
    };

    if (M === 'pedido') { ACT.openstore = function () { location.href = '/loja/' + s0.slug; return 'nav'; }; }

    /* acompanha os pedidos com o servidor (pagamento, preparo, entrega) */
    function poll() {
      var list = ST.orders.filter(function (o) { return o.token && (o.etapa < 4 && !(o.cancelado && o.naoPago)); });
      if (M === 'pedido') list = ST.orders.filter(function (o) { return o.token; });
      list.slice(-5).forEach(function (o) {
        api('/api/app/pedido/' + o.token).then(function (r) {
          var d = r.order, was = o.pag && o.pag.status;
          if (JSON.stringify(d) === JSON.stringify(o)) return;
          put(d);
          if (UI.orderId===d.id && d.naoPago==='expirado' && (UI.ckStep==='pix'||UI.ckStep==='pixchave'))UI.ckStep='pixexp';
          if (UI.orderId === d.id && was !== 'pago' && d.pag.status === 'pago' && (UI.ckStep === 'pix' || UI.ckStep === 'pixchave')) {
            UI.ckStep = 'pixok'; render(); setTimeout(function () { if (UI.ckStep === 'pixok') { UI.ckStep = null; UI.ck = {}; go('pedido'); } }, 2200); return;
          }
          if (!typing() && !UI.sheet) render();
        }).catch(function () {});
      });
    }
    setInterval(function () { if (!document.hidden) poll(); }, 5000);
    setTimeout(poll, 800);
    if (M === 'loja' && R.balcao) setTimeout(function () { toast('Modo balcão: o pedido entra direto no seu painel.'); }, 600);
  }
})();
