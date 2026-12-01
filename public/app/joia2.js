/* MINHAVIT · modelo Ateliê (semijoias, joias, beleza) com cara de site próprio:
   cabeçalho com o nome no meio, capa com foto inteira e texto por cima, selos em grade,
   categorias em círculos, mais vendidos, faixa de história, avaliações, perguntas, WhatsApp e rodapé completo. */
(function () {
  if (typeof HERO === 'undefined' || typeof BODY === 'undefined') return;
  IC.bag2 = IC.bag2 || 'M6 7h12l1 13H5zM9 7a3 3 0 0 1 6 0';
  IC.medal = IC.medal || 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13l-2 8 5-3 5 3-2-8';
  IC.gift = IC.gift || 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0';
  function cid(s) { return s.cidade ? String(s.cidade).split('/')[0] : ''; }
  function capa(s) { var b = s.banner || {}; return { t1: b.t1 || b.titulo || '', t2: b.t2 || b.sub || '' }; }
  function selos(s) {
    var L = (s.entrega && s.entrega.local) || {}, it = [['medal', 'Garantia', 'Em todas as peças']];
    if (L.gratisAcima) it.push(['truck', 'Frete grátis', 'Acima de ' + brl(L.gratisAcima)]);
    else if (s.entrega && s.entrega.brasil && s.entrega.brasil.on) it.push(['truck', 'Envio para o Brasil', 'Com rastreio']);
    else it.push(['truck', 'Entrega rápida', cid(s) ? 'Em ' + cid(s) : 'Na sua cidade']);
    it.push(['gift', 'Pronta para presente', 'Embalagem sem custo']);
    var po = typeof window.vjPixOff === 'function' ? window.vjPixOff(s) : 0;
    it.push(po ? ['pix', po + '% off no Pix', 'Desconto na hora'] : s.lp && +s.lp.parc > 1 && s.pag && s.pag.mp ? ['card', 'Até ' + s.lp.parc + 'x no cartão', 'Parcele sem complicar'] : ['shield', 'Compra segura', 'Pix ou cartão']);
    return '<div class="j2tr">' + it.map(function (x) { return '<div><span>' + ic(x[0], 20) + '</span><p><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></p></div>'; }).join('') + '</div>';
  }
  HERO.atelie = function (s) {
    var c = capa(s), kick = (s.segmento || 'Nova coleção') + (cid(s) ? ' · ' + cid(s) : '');
    return '<section class="j2h"><div class="j2hi">' + lpHeroImg(s) + '</div><div class="j2ho"><span class="j2k">' + esc(kick) + '</span><h1 class="ttl">' + esc(c.t1 || s.nome) + '</h1>' + ((c.t2 || s.bio) ? '<p>' + esc(c.t2 || s.bio) + '</p>' : '') + '<div class="j2b"><button class="j2bt" data-act="lpgo">Ver a coleção</button>' + (s.whatsapp ? '<button class="j2bt o" data-act="wa">' + waIcon(17) + ' Atendimento</button>' : '') + '</div></div></section>' + selos(s);
  };
  function cats(s) {
    var cs = lpCats(s); if (cs.length < 2) return '';
    return '<section class="wrap j2sec"><span class="j2k">Coleções</span><h2 class="sec">Compre por categoria</h2><div class="j2cc">' + cs.slice(0, 10).map(function (c) { var p = s.prods.find(function (x) { return x.cat === c.id && x.ativo !== false; }); var n = String(c.n).replace(/^\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*\s*/u, ''); return '<button data-act="lpcat" data-v="' + esc(c.id) + '"><span>' + (p ? galImg(pImgs(p)[0], n) : '') + '</span><b>' + esc(n) + '</b></button>'; }).join('') + '</div></section>';
  }
  function historia(s) {
    var ps = s.prods.filter(function (p) { return p.ativo !== false && p.img && String(p.img).indexOf('svg:') !== 0; }), p = ps[1] || ps[0];
    if (!p) return '';
    return '<section class="wrap j2sec"><div class="j2st"><div class="j2sti">' + galImg(pImgs(p)[0], p.n) + '</div><div class="j2stt"><span class="j2k">Nossa história</span><h2 class="sec">Feitas para brilhar todos os dias</h2><p>' + esc(s.bio || 'Peças escolhidas uma a uma, com acabamento de qualidade e atendimento de perto.') + '</p><button class="j2bt" data-act="lpgo">Conhecer as peças</button></div></div></section>';
  }
  function duvidas(s) {
    var q = [['Como cuidar da minha peça?', 'Guarde separada, limpe com pano macio e seco e evite perfume, cloro e água do mar direto na peça.'], ['Qual é a garantia?', 'Todas as peças têm garantia contra defeitos de fabricação. Fale com a gente no WhatsApp com a foto do pedido.'], ['Posso trocar?', 'Sim. Você tem 7 dias depois de receber para pedir a troca, com a peça sem uso e na embalagem.'], ['Como pago?', 'Pelo Pix ou no cartão, aqui mesmo no site. Você recebe a confirmação na hora.']];
    return '<section class="wrap j2sec"><span class="j2k">Ajuda</span><h2 class="sec">Dúvidas frequentes</h2><div class="j2fq">' + q.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join('') + '</div></section>';
  }
  function zap(s) {
    if (!s.whatsapp) return '';
    return '<section class="wrap j2sec"><div class="j2wa"><span class="j2k">Atendimento</span><h2 class="sec">Quer ajuda para escolher?</h2><p>Mande uma mensagem e receba fotos da peça no corpo, medidas e sugestões de presente.</p><button class="j2bt" data-act="wa">' + waIcon(18) + ' Falar no WhatsApp</button></div></section>';
  }
  function rodape(s) {
    var e = s.entrega || {}, mod = [(e.local || {}).on ? 'Entrega em ' + (cid(s) || 'na cidade') : '', (e.brasil || {}).on ? 'Envio para todo o Brasil' : '', (e.retirada || {}).on ? 'Retirada na loja' : ''].filter(Boolean);
    var cs = lpCats(s).slice(0, 6);
    return '<footer class="j2ft"><div class="wrap"><b class="ttl j2fn">' + esc(s.nome) + '</b>' + (s.bio ? '<p>' + esc(s.bio) + '</p>' : '') +
      '<div class="j2fg">' + (cs.length ? '<div><h4>Coleções</h4>' + cs.map(function (c) { return '<button data-act="lpcat" data-v="' + esc(c.id) + '">' + esc(String(c.n).replace(/^\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*\s*/u, '')) + '</button>'; }).join('') + '</div>' : '') +
      '<div><h4>Atendimento</h4>' + (s.whatsapp ? '<button data-act="wa">WhatsApp</button>' : '') + mod.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + (s.cidade ? '<span>' + esc(s.cidade) + '</span>' : '') + '</div></div>' +
      '<div class="j2pay"><span>Pix</span>' + (s.pag && (s.pag.mp || s.pag.cartaoEntrega) ? '<span>Cartão</span>' : '') + (s.pag && s.pag.dinheiro ? '<span>Dinheiro</span>' : '') + '<span>' + ic('lock', 13) + ' Compra segura</span></div></div></footer>';
  }
  BODY.atelie = function (s) {
    var all = UI.cat === 'todos' && !UI.q;
    return (all ? cats(s) + lpRow('Mais vendidos', lpBest(s), s) + historia(s) : '') + '<div id="lplist"></div>' + searchBar(s) + bySections(s, lpGrid('two')) + (all ? (typeof lpReviews === 'function' ? lpReviews(s) : '') + duvidas(s) + zap(s) + rodape(s) : '');
  };
  /* o rodapé genérico some (o modelo já tem o dele) */
  var _r = render;
  render = function () {
    _r.apply(this, arguments);
    try { document.querySelectorAll('.sf.t-atelie').forEach(function (sf) { var ft = sf.querySelector('.j2ft'); if (!ft) return; sf.classList.add('j2on'); var n = ft.parentElement === sf ? ft.nextElementSibling : ft.closest('.sf > *') && ft.closest('.sf > *').nextElementSibling; while (n) { var nx = n.nextElementSibling; if (!n.classList.contains('foot') && /WhatsApp|Entrega|Retirada/.test(n.textContent) && n.querySelector('[style*="border-radius:22px"]')) n.remove(); n = nx; } }); } catch (e) {}
  };
})();
