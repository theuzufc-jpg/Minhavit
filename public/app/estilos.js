/* MINHAVIT · layouts novos (vindos das referências que o Matheus mandou), cada um com cara de site de verdade.
   Vitrine: classica (joalheria clara), noite (joalheria escura), drop (streetwear), clean (loja limpa de roupa/beleza).
   Cardápio: escuro (delivery premium escuro), doce (doceria/açaí divertido), vidro (vidro escuro), impresso (cardápio de papel).
   Títulos da capa: Aparência › Capa e textos (lp.h1 e lp.h2). */
(function () {
  if (typeof HERO === 'undefined' || typeof BODY === 'undefined') return;
  IC.gift = IC.gift || 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0';
  IC.medal = IC.medal || 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13l-2 8 5-3 5 3-2-8';
  IC.arrow = IC.arrow || 'M5 12h14M13 6l6 6-6 6';
  IC.flame = IC.flame || 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 4 0-3 0-5 0-7z';

  /* ---------- textos e pedaços comuns ---------- */
  var DEF = { joias: 'Brilho que conta a sua história', moda: 'Estilo para todo dia', street: 'Novo drop no ar', beleza: 'Cuide de você todo dia', casa: 'Sua casa com mais aconchego', pet: 'Tudo para o seu melhor amigo', tech: 'Tecnologia que facilita', presente: 'Presentes que encantam', lanche: 'Sabor que chega quentinho', doce: 'Seu docinho começa aqui', japa: 'Fresco, bonito e do seu jeito', cafe: 'Um bom café muda o dia', comida: 'Comida boa, feita na hora' };
  function nicho(s) {
    var t = apNorm((s.segmento || '') + ' ' + (s.segId || ''));
    if (/joia|semijoia|bijou|relog|acess/.test(t)) return 'joias'; if (/street|streetwear/.test(t)) return 'street'; if (/roupa|moda|calcad|boutique|tenis/.test(t)) return 'moda';
    if (/beleza|cosmet|perfum|maquiag|natura/.test(t)) return 'beleza'; if (/casa|decor|movel|utilid/.test(t)) return 'casa'; if (/pet/.test(t)) return 'pet'; if (/celular|tech|eletr|inform/.test(t)) return 'tech';
    if (/presente|festa|personaliz/.test(t)) return 'presente'; if (/hamb|lanche|pizza|pastel|salgad|churras|espetin/.test(t)) return 'lanche'; if (/doce|bolo|confeit|acai|sorvet|gelat|brigadeir/.test(t)) return 'doce';
    if (/japon|sushi|poke|orient/.test(t)) return 'japa'; if (/cafe|padar|tapioca/.test(t)) return 'cafe'; return s.tipo === 'comida' ? 'comida' : 'moda';
  }
  function h1(s) { return (s.lp && s.lp.h1) || DEF[nicho(s)] || s.nome; }
  function h2(s) { return (s.lp && s.lp.h2) || s.bio || ''; }
  function semEmoji(n) { return String(n || '').replace(/^\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*\s*/u, ''); }
  function ativos(s) { return s.prods.filter(function (p) { return p.ativo !== false; }); }
  function imgCat(s, c) { var p = s.prods.find(function (x) { return x.cat === c.id && x.ativo !== false && x.img; }); return p ? (pImgs(p)[0] || p.img) : ''; }
  function cidade(s) { return s.cidade ? String(s.cidade).split('/')[0] : ''; }
  function heroSrc(s) { var im = heroImg(s); return im ? String(im).split('#')[0] : ''; }
  function heroTag(s, alt) { var im = heroSrc(s); return im ? '<img src="' + esc(im) + '" alt="' + esc(alt || '') + '">' : bannerHTML(s, 420); }
  function cupomPub(s) { var R = s.rec && s.rec.cupons; if (!R || !R.on || s.plano !== 'Essencial') return null; return (R.list || []).find(function (c) { return c.on && c.pub && c.tipo === 'pct'; }) || (R.list || []).find(function (c) { return c.on && c.pub; }) || null; }
  function cupomTxt(c) { return c.tipo === 'pct' ? c.v + '% OFF' : c.tipo === 'valor' ? brl(c.v) + ' OFF' : 'Frete grátis'; }
  function selosV(s) {
    var e = s.entrega, n = s.lp && +s.lp.parc, mp = s.pag && s.pag.mp, L = e.local || {};
    return [['medal', 'Qualidade garantida', 'Peças conferidas uma a uma'],
      e.brasil && e.brasil.on ? ['truck', 'Envio para o Brasil', 'Com código de rastreio'] : ['truck', L.gratisAcima ? 'Frete grátis' : 'Entrega rápida', L.gratisAcima ? 'Acima de ' + brl(L.gratisAcima) : (cidade(s) ? 'Em ' + cidade(s) : 'Na sua cidade')],
      mp && n > 1 ? ['card', 'Até ' + n + 'x no cartão', 'Ou à vista no Pix'] : ['shield', 'Compra segura', 'Pix ou cartão'],
      ['chat', 'Atendimento', 'No WhatsApp, de verdade']];
  }
  function selosHTML(s, cls) { return '<div class="' + cls + '">' + selosV(s).map(function (x) { return '<div><span>' + ic(x[0], 21) + '</span><p><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></p></div>'; }).join('') + '</div>'; }
  function rodape(s, cls) {
    var cs = lpCats(s).slice(0, 6), e = s.entrega || {};
    var at = [(e.local || {}).on ? 'Entrega em ' + (cidade(s) || 'na cidade') : '', (e.brasil || {}).on ? 'Envio para todo o Brasil' : '', (e.retirada || {}).on ? 'Retirada na loja' : ''].filter(Boolean);
    return '<footer class="esft ' + (cls || '') + '"><div class="wrap"><b class="ttl esfn">' + esc(s.nome) + '</b>' + (s.bio ? '<p>' + esc(s.bio) + '</p>' : '') + '<div class="esfg">' +
      (cs.length ? '<div><h4>' + (s.tipo === 'comida' ? 'Cardápio' : 'Loja') + '</h4>' + cs.map(function (c) { return '<button data-act="' + (s.tipo === 'comida' ? 'apcat' : 'lpcat') + '" data-id="' + esc(c.id) + '" data-v="' + esc(c.id) + '">' + esc(semEmoji(c.n)) + '</button>'; }).join('') + '</div>' : '') +
      '<div><h4>Atendimento</h4>' + (s.whatsapp ? '<button data-act="wa">WhatsApp</button>' : '') + at.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + (s.cidade ? '<span>' + esc(s.cidade) + '</span>' : '') + '</div></div>' +
      '<div class="espay"><span>Pix</span>' + (s.pag && (s.pag.mp || s.pag.cartaoEntrega) ? '<span>Cartão</span>' : '') + (s.pag && s.pag.dinheiro && s.tipo === 'comida' ? '<span>Dinheiro</span>' : '') + '<span>' + ic('lock', 13) + ' Compra segura</span></div></div></footer>';
  }
  function zap(s, cls, t1, t2) { return s.whatsapp ? '<div class="wrap"><div class="eszap ' + (cls || '') + '"><div><b>' + esc(t1) + '</b><span>' + esc(t2) + '</span></div><button data-act="wa">' + waIcon(18) + ' Chamar no WhatsApp</button></div></div>' : ''; }
  function revs(s, cls, tit) {
    var A = s.rec && s.rec.aval; if (!A || !A.on) return '';
    var l = (A.list || []).filter(function (a) { return a.vis !== false && a.nota >= 4 && a.txt; }).slice(0, 6); if (!l.length) return '';
    return '<div class="wrap"><h2 class="sec">' + esc(tit) + '</h2><div class="esrev ' + (cls || '') + '">' + l.map(function (a) { return '<div><span class="esst">' + '★★★★★'.slice(0, a.nota) + '</span><p>“' + esc(a.txt) + '”</p><b>' + esc(a.n) + '</b></div>'; }).join('') + '</div></div>';
  }
  function dupla(s, cls) {
    var ps = ativos(s).filter(function (p) { return p.img && String(p.img).indexOf('svg:') !== 0; }); if (ps.length < 2) return '';
    var a = ps[1] || ps[0], b = ps[2] || ps[0], cs = lpCats(s);
    var ca = cs.find(function (c) { return c.id === a.cat; }), cb = cs.find(function (c) { return c.id === b.cat; });
    return '<div class="wrap"><div class="esdup ' + (cls || '') + '"><button data-act="lpcat" data-v="' + esc(a.cat) + '" data-id="' + esc(a.cat) + '"><span class="esdi">' + galImg(pImgs(a)[0], a.n) + '</span><span class="esdt"><b>' + esc(ca ? semEmoji(ca.n) : 'Mais desejados') + '</b><small>' + (s.tipo === 'comida' ? 'Feitos na hora para você' : 'Peças escolhidas para você') + '</small><i>Ver agora ' + ic('arrow', 15) + '</i></span></button>' +
      '<button data-act="lpcat" data-v="' + esc(b.cat) + '" data-id="' + esc(b.cat) + '" class="cl"><span class="esdi">' + galImg(pImgs(b)[0], b.n) + '</span><span class="esdt"><b>' + esc(cb ? semEmoji(cb.n) : 'Para presentear') + '</b><small>' + (s.tipo === 'comida' ? 'Peça agora e receba rapidinho' : (s.tipo === 'comida' ? 'Peça agora e receba rapidinho' : 'Para todos os momentos')) + '</small><i>Explorar ' + ic('arrow', 15) + '</i></span></button></div></div>';
  }

  /* =================== VITRINE =================== */
  /* CLÁSSICA: joalheria clara, serifa fina, botões cor de ouro */
  HERO.classica = function (s) {
    return '<section class="ecl"><div class="ecli">' + heroTag(s, s.nome) + '</div><div class="eclt"><span class="esk">' + esc(s.segmento || 'Nova coleção') + '</span><h1 class="ttl">' + esc(h1(s)) + '</h1>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + '<button class="esbt" data-act="lpgo">Ver a coleção ' + ic('arrow', 16) + '</button></div></section>' + selosHTML(s, 'essel');
  };
  BODY.classica = function (s) {
    var all = UI.cat === 'todos' && !UI.q, cs = lpCats(s);
    var circ = cs.length > 1 ? '<div class="wrap"><h2 class="sec esct">Compre por categoria</h2><div class="escir">' + cs.slice(0, 10).map(function (c) { var im = imgCat(s, c); return '<button data-act="lpcat" data-v="' + esc(c.id) + '" data-id="' + esc(c.id) + '"><span>' + (im ? galImg(im, c.n) : '') + '</span><b>' + esc(semEmoji(c.n)) + '</b><small>Ver ' + ic('arrow', 12) + '</small></button>'; }).join('') + '</div></div>' : '';
    return (all ? circ + dupla(s, '') + lpRow('Destaques', lpBest(s), s, 'esrow') : '') + '<div id="lplist"></div>' + searchBar(s) + bySections(s, lpGrid('two')) + (all ? revs(s, '', 'O que dizem nossas clientes') + zap(s, '', 'Precisa de ajuda para escolher?', 'Mandamos fotos da peça no corpo e sugestões de presente.') + rodape(s, '') : '');
  };
  /* NOITE: joalheria escura, letra grande, peça em destaque */
  HERO.noite = function (s) {
    return '<section class="eno"><div class="enoi">' + heroTag(s, s.nome) + '</div><span class="enobig" aria-hidden="true">' + esc((s.lp && s.lp.big) || 'NOVO') + '</span><div class="enot"><span class="esk">' + esc(s.segmento || 'Coleção') + '</span><h1 class="ttl">' + esc(h1(s)) + '</h1>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + '<button class="esbt" data-act="lpgo">Comprar agora ' + ic('arrow', 16) + '</button></div></section>' + selosHTML(s, 'essel dk');
  };
  BODY.noite = function (s) {
    var all = UI.cat === 'todos' && !UI.q, cs = lpCats(s), best = lpBest(s), d = best[0];
    var tiles = cs.length > 1 ? '<div class="wrap"><div class="eshd"><span class="esk">Coleções</span><h2 class="sec">Encontre a sua peça</h2></div><div class="estil">' + cs.slice(0, 8).map(function (c) { var im = imgCat(s, c); return '<button data-act="lpcat" data-v="' + esc(c.id) + '" data-id="' + esc(c.id) + '"><span>' + (im ? galImg(im, c.n) : '') + '</span><b>' + esc(semEmoji(c.n)) + '<small>Ver ' + ic('arrow', 12) + '</small></b></button>'; }).join('') + '</div></div>' : '';
    var dest = d ? '<div class="wrap"><div class="enod"><span class="enodi">' + galImg(pImgs(d)[0], d.n) + '</span><div><span class="esk">Peça em destaque</span><h3 class="ttl">' + esc(d.n) + '</h3>' + (d.d ? '<p>' + esc(d.d) + '</p>' : '') + '<div class="enodp">' + price(d) + '</div><button class="esbt" data-act="prod" data-id="' + d.id + '">Ver a peça ' + ic('arrow', 16) + '</button><ul><li>' + ic('medal', 16) + ' Garantia</li><li>' + ic('gift', 16) + ' Embalagem para presente</li><li>' + ic('shield', 16) + ' Compra segura</li></ul></div></div></div>' : '';
    return (all ? tiles + lpRow('Novidades', best.slice(1), s, 'esrow') + dest : '') + '<div id="lplist"></div>' + searchBar(s) + bySections(s, lpGrid('two')) + (all ? revs(s, 'dk', 'Quem comprou, amou') + zap(s, 'dk', 'Atendimento personalizado', 'Tire dúvidas, peça fotos e reserve sua peça.') + rodape(s, 'dk') : '');
  };
  /* DROP: streetwear, nome gigante, faixa correndo, contador do próximo drop */
  function cdDrop(s) {
    var P = s.lp && s.lp.promo; if (!P || !P.on || !P.fim || new Date(P.fim).getTime() < Date.now()) return '';
    var ms = new Date(P.fim).getTime() - Date.now(), z = function (n) { return String(n).padStart(2, '0'); };
    return '<div class="esdrop"><div class="wrap"><div><span class="esk">Próximo drop</span><b class="ttl">' + esc(P.t1 || 'Novidade chegando') + '</b></div><div class="vjcd" data-fim="' + esc(P.fim) + '"><span><b>' + z(Math.floor(ms / 864e5)) + '</b>dias</span><i>:</i><span><b>' + z(Math.floor(ms / 36e5) % 24) + '</b>horas</span><i>:</i><span><b>' + z(Math.floor(ms / 6e4) % 60) + '</b>min</span><i>:</i><span><b>' + z(Math.floor(ms / 1e3) % 60) + '</b>seg</span></div></div></div>';
  }
  HERO.drop = function (s) {
    var nm = String(s.nome).toUpperCase(), t = (s.lp && s.lp.avisoTxt) || 'NOVO DROP';
    return '<section class="edr"><h1 class="edrbig ttl" style="--n:' + Math.max(4, nm.length) + '">' + esc(nm) + '</h1><div class="edri">' + heroTag(s, s.nome) + '</div><div class="edrt"><b class="ttl">' + esc(h1(s)) + '</b>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + '<button class="esbt" data-act="lpgo">Ver o drop ' + ic('arrow', 16) + '</button></div></section>' +
      '<div class="edrmq" aria-hidden="true"><div>' + new Array(9).join('<span>' + esc(t) + ' ✦ EDIÇÃO LIMITADA ✦ </span>') + '</div></div>' + cdDrop(s);
  };
  BODY.drop = function (s) {
    var all = UI.cat === 'todos' && !UI.q, cs = lpCats(s);
    var tiles = cs.length > 1 ? '<div class="edrc">' + cs.slice(0, 6).map(function (c) { var im = imgCat(s, c); return '<button data-act="lpcat" data-v="' + esc(c.id) + '" data-id="' + esc(c.id) + '"><span>' + (im ? galImg(im, c.n) : '') + '</span><b>' + esc(semEmoji(c.n).toUpperCase()) + '</b></button>'; }).join('') + '</div>' : '';
    var ps = ativos(s).filter(function (p) { return p.img && String(p.img).indexOf('svg:') !== 0; }), lk = ps[2] || ps[0];
    var look = lk ? '<div class="edrlk"><span>' + galImg(pImgs(lk)[0], lk.n) + '</span><div><span class="esk">Lookbook</span><b class="ttl">Feito para a rua</b><p>' + esc(s.bio || 'Peças com atitude, em edição limitada.') + '</p><button class="esbt o" data-act="lpgo">Ver tudo ' + ic('arrow', 16) + '</button></div></div>' : '';
    return (all ? tiles + lpRow('Em alta', lpBest(s), s, 'esrow') + look : '') + '<div id="lplist"></div>' + searchBar(s) + bySections(s, lpGrid('two')) + (all ? revs(s, '', 'Quem usa, aprova') + zap(s, 'neon', 'Entre para a lista', 'Saiba dos próximos drops antes de todo mundo.') + rodape(s, 'dk') : '');
  };
  /* CLEAN: loja limpa (roupa, beleza, casa) com categorias em cartão de foto */
  HERO.clean = function (s) {
    return '<section class="ecn"><div class="ecni">' + heroTag(s, s.nome) + '</div><div class="ecnt"><span class="esk">' + esc((s.lp && s.lp.kick) || 'Nova estação') + '</span><h1 class="ttl">' + esc(h1(s)) + '</h1>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + '<div class="ecnb"><button class="esbt" data-act="lpgo">Comprar agora ' + ic('arrow', 16) + '</button>' + (s.whatsapp ? '<button class="esbt o" data-act="wa">Atendimento</button>' : '') + '</div></div></section>';
  };
  BODY.clean = function (s) {
    var all = UI.cat === 'todos' && !UI.q, cs = lpCats(s);
    var tiles = cs.length > 1 ? '<div class="wrap"><div class="ecnc">' + cs.slice(0, 8).map(function (c) { var im = imgCat(s, c); return '<button data-act="lpcat" data-v="' + esc(c.id) + '" data-id="' + esc(c.id) + '"><span>' + (im ? galImg(im, c.n) : '') + '</span><b>' + esc(semEmoji(c.n)) + '<i>' + ic('arrow', 16) + '</i></b></button>'; }).join('') + '</div></div>' : '';
    var ps = ativos(s).filter(function (p) { return p.img && String(p.img).indexOf('svg:') !== 0; }), lk = ps[1] || ps[0];
    var edit = lk ? '<div class="wrap"><div class="ecned"><span>' + galImg(pImgs(lk)[0], lk.n) + '</span><div><span class="esk">Seleção da estação</span><b class="ttl">Monte o seu visual</b><p>Peças que combinam entre si e vão do dia para a noite.</p><button class="esbt o" data-act="lpgo">Ver a seleção ' + ic('arrow', 16) + '</button></div></div></div>' : '';
    return (all ? tiles + '<div class="wrap eshc"><span class="esk">Novidades</span><h2 class="sec">Acabou de chegar</h2></div>' + lpRow('', lpBest(s), s, 'esrow nt') + edit : '') + '<div id="lplist"></div>' + searchBar(s) + bySections(s, lpGrid('two')) + (all ? selosHTML(s, 'essel ln') + revs(s, '', 'Quem comprou, recomenda') + zap(s, '', 'Ficou com dúvida no tamanho?', 'Fale com a gente e receba as medidas certinhas.') + rodape(s, '') : '');
  };

  /* =================== CARDÁPIO =================== */
  function combos(s) { var c = s.cats.find(function (x) { return /combo/i.test(x.n); }); return c ? ativos(s).filter(function (p) { return p.cat === c.id; }) : []; }
  function maisPedidos(s) { var d = ativos(s).filter(function (p) { return p.dest; }); return (d.length > 1 ? d : ativos(s)).slice(0, 8); }
  function selo(p, i) { return p.promo && p.promo < p.preco ? '<em class="esbd off">-' + apPct(p) + '%</em>' : p.dest ? '<em class="esbd">Mais pedido</em>' : i === 1 ? '<em class="esbd ch">Escolha da casa</em>' : ''; }
  function fcard(p, s, i, cls) {
    return '<button class="esfc ' + (cls || '') + '" data-act="prod" data-id="' + p.id + '"><span class="esfi">' + fdImg(p) + selo(p, i) + '</span><span class="esfb"><b>' + esc(p.n) + '</b>' + (p.d ? '<small>' + esc(p.d) + '</small>' : '') + '<span class="esfp">' + (apFrom(p) ? '<small>a partir de</small>' : '') + price(p) + '</span></span><i class="esadd">+</i></button>';
  }
  function catBolas(s, cls) {
    var cs = fdCats(s); if (cs.length < 2) return '';
    return '<div class="wrap"><div class="' + cls + '">' + [{ id: 'todos', n: 'Tudo' }].concat(cs).map(function (c) { var im = c.id === 'todos' ? heroSrc(s) : imgCat(s, c); return '<button class="' + (UI.cat === c.id ? 'on' : '') + '" data-act="apcat" data-id="' + esc(c.id) + '"><span>' + (im ? galImg(im, c.n) : '<i>' + esc(semEmoji(c.n).charAt(0)) + '</i>') + '</span><b>' + esc(semEmoji(c.n)) + '</b></button>'; }).join('') + '</div></div>';
  }
  function promoFaixa(s, cls) {
    var c = cupomPub(s), cb = combos(s)[0], pr = apPromos(s)[0];
    if (c) return '<div class="wrap"><button class="espf ' + (cls || '') + '" data-act="apcat" data-id="todos"><span><small>' + (c.prim ? 'Primeira compra' : 'Cupom da casa') + '</small><b class="ttl">' + cupomTxt(c) + '</b><em>Use o cupom <strong>' + esc(c.cod) + '</strong>' + (c.min ? ' acima de ' + brl(c.min) : '') + '</em></span><i class="espfc">' + (c.tipo === 'pct' ? c.v + '%' : ic('gift', 26)) + '</i></button></div>';
    var p = cb || pr; if (!p) return '';
    return '<div class="wrap"><button class="espf ' + (cls || '') + '" data-act="prod" data-id="' + p.id + '"><span><small>' + (cb ? 'Refeição do dia' : 'Oferta especial') + '</small><b class="ttl">' + esc(p.n) + '</b><em>' + price(p) + '</em></span>' + (p.promo && p.promo < p.preco ? '<i class="espfc">-' + apPct(p) + '%</i>' : '<span class="espfi">' + fdImg(p) + '</span>') + '</button></div>';
  }
  function secoesF(s, cls) { return '<div id="aplist"></div>' + bySections(s, function (l, s, t) { return '<h2 class="sec">' + esc(t) + '</h2><div class="' + cls + '">' + l.map(function (p, i) { return fcard(p, s, i); }).join('') + '</div>'; }); }
  function infoF(s) { return '<div class="esinf">' + fdMeta(s) + '</div>'; }
  function rodapeF(s, cls) { return '<footer class="esft ' + (cls || '') + '"><div class="wrap"><b class="ttl esfn">' + esc(s.nome) + '</b>' + (s.bio ? '<p>' + esc(s.bio) + '</p>' : '') + '<div class="esfg"><div><h4>Horário</h4><span>' + esc(openTxt(s)) + '</span>' + (s.cidade ? '<span>' + esc(s.cidade) + '</span>' : '') + '</div><div><h4>Pedidos</h4>' + (s.whatsapp ? '<button data-act="wa">WhatsApp</button>' : '') + '<button data-act="info">Entrega e pagamento</button></div></div></div></footer>'; }

  /* ESCURO: delivery premium escuro */
  HERO.escuro = function (s) {
    return '<section class="eesc"><div class="wrap"><div class="eescc"><span class="eesci">' + heroTag(s, s.nome) + '</span><div class="eesct"><span class="esk sc">' + esc(s.segmento || 'Feito na hora') + '</span><h1 class="ttl">' + esc(h1(s)) + '</h1>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + '<button class="esbt" data-act="apcat" data-id="todos">Pedir agora ' + ic('arrow', 16) + '</button></div></div>' + infoF(s) + '<span class="apopen ' + (isOpen(s) ? 'on' : 'off') + '">' + esc(openTxt(s)) + '</span></div></section>';
  };
  BODY.escuro = function (s) {
    var all = UI.cat === 'todos' && !UI.q, mp = maisPedidos(s);
    return searchBar(s) + catBolas(s, 'escir') + (all && mp.length > 1 ? '<div class="wrap"><div class="eshd2"><h2 class="sec">Mais pedidos</h2><button data-act="apcat" data-id="todos">Ver tudo ' + ic('arrow', 14) + '</button></div><div class="eshz">' + mp.map(function (p, i) { return fcard(p, s, i, 'v'); }).join('') + '</div></div>' + promoFaixa(s, '') : '') + secoesF(s, 'esfg2') + (all ? rodapeF(s, 'dk') : '');
  };
  /* DOCE: doceria, açaí e sorveteria divertida */
  HERO.doce = function (s) {
    return '<section class="edo"><div class="wrap"><div class="edot"><h1 class="ttl">' + esc(h1(s)) + '</h1>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + '<button class="esbt" data-act="apcat" data-id="todos">Pedir agora ' + ic('arrow', 16) + '</button>' + infoF(s) + '</div><span class="edoi">' + heroTag(s, s.nome) + '</span></div><svg class="edodrip" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h400v14c-14 0-14 22-28 22s-14-18-28-18-14 26-30 26-14-24-28-24-16 14-30 14-12-20-26-20-14 24-30 24-14-16-28-16-16 20-30 20-12-26-28-26-14 18-28 18-12-14-26-14-14 22-30 22S14 14 0 14z"/></svg></section>';
  };
  BODY.doce = function (s) {
    var all = UI.cat === 'todos' && !UI.q, cb = combos(s), mp = cb.length > 1 ? cb : maisPedidos(s), pr = apPromos(s).slice(0, 4), F = s.rec && s.rec.fid;
    var tempo = all && pr.length ? '<div class="wrap"><div class="edolt"><div><b class="ttl">Por tempo limitado</b><span>Ofertas que acabam logo.</span></div><div class="edolti">' + pr.map(function (p) { return '<button data-act="prod" data-id="' + p.id + '"><span>' + fdImg(p) + '</span><b>' + esc(p.n) + '</b></button>'; }).join('') + '</div></div></div>' : '';
    var fid = all && F && F.on && s.plano === 'Essencial' ? '<div class="wrap"><div class="edofid">' + ic('gift', 28) + '<div><b class="ttl">Fidelidade que dá gosto</b><span>A cada ' + (F.meta || 10) + ' pedidos você ganha ' + esc(F.premio || 'um prêmio') + '.</span></div></div></div>' : '';
    return '<div class="edoband">' + catBolas(s, 'escir') + '</div>' + searchBar(s) + (all && mp.length > 1 ? '<div class="wrap"><div class="eshd2"><h2 class="sec">' + (cb.length > 1 ? 'Combos perfeitos' : 'Os queridinhos') + '</h2></div><div class="eshz">' + mp.map(function (p, i) { return fcard(p, s, i, 'v'); }).join('') + '</div></div>' : '') + tempo + (all ? promoFaixa(s, 'rs') : '') + fid + secoesF(s, 'esfg2') + (all ? rodapeF(s, 'rs') : '');
  };
  /* VIDRO: fundo escuro com a foto desfocada e cartões de vidro */
  HERO.vidro = function (s) {
    var src = heroSrc(s), t = h1(s).split(' '), a = t.slice(0, Math.ceil(t.length / 2)).join(' '), b = t.slice(Math.ceil(t.length / 2)).join(' ');
    return (src ? '<div class="evbg" style="background-image:url(\'' + esc(src).replace(/'/g, '%27') + '\')"></div>' : '') + '<section class="evh"><div class="wrap"><span class="esk">' + esc(s.segmento || 'Bem-vindo') + '</span><h1 class="ttl">' + esc(a) + ' <em>' + esc(b) + '</em></h1>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + infoF(s) + '</div></section>';
  };
  BODY.vidro = function (s) {
    var all = UI.cat === 'todos' && !UI.q, mp = maisPedidos(s);
    return searchBar(s) + catBolas(s, 'evcat') + (all ? promoFaixa(s, 'gl') : '') + (all && mp.length > 1 ? '<div class="wrap"><div class="eshd2"><h2 class="sec">Os mais pedidos</h2></div><div class="eshz">' + mp.map(function (p, i) { return fcard(p, s, i, 'v gl'); }).join('') + '</div></div>' : '') + secoesF(s, 'esfg2 gl') + (all ? rodapeF(s, 'gl') : '');
  };
  /* IMPRESSO: cardápio de papel, pratos redondos e preço em etiqueta */
  HERO.impresso = function (s) {
    return '<section class="eim"><div class="wrap"><div class="eimh"><div><span class="esk">' + esc(s.segmento || 'Cardápio') + '</span><h1 class="ttl">' + esc(s.nome) + '</h1>' + (h2(s) ? '<p>' + esc(h2(s)) + '</p>' : '') + '</div>' + logoSVG(s, 74) + '</div>' + infoF(s) + '</div></section>';
  };
  BODY.impresso = function (s) {
    var all = UI.cat === 'todos' && !UI.q;
    return fdTabs(s, 'eimtab') + searchBar(s) + (all ? promoFaixa(s, 'im') : '') + '<div id="aplist"></div>' + bySections(s, function (l, s, t) {
      var beb = /bebida|drink|suco|refri|cerve/i.test(t);
      return '<h2 class="sec eims">' + esc(semEmoji(t)) + '</h2><div class="' + (beb ? 'eimb' : 'eimg') + '">' + l.map(function (p) { return '<button class="eimc" data-act="prod" data-id="' + p.id + '"><span class="eimi">' + fdImg(p) + '</span><b>' + esc(p.n) + '</b>' + (p.d && !beb ? '<small>' + esc(p.d) + '</small>' : '') + '<span class="eimp">' + (apFrom(p) ? '<small>a partir de </small>' : '') + brl(p.promo || p.preco) + '</span></button>'; }).join('') + '</div>';
    }) + (all ? '<div class="wrap"><div class="eimct">' + (s.whatsapp ? '<button data-act="wa">' + waIcon(17) + ' ' + esc(s.whatsapp) + '</button>' : '') + (s.cidade ? '<span>' + ic('pin', 16) + ' ' + esc(s.cidade) + '</span>' : '') + '<span>' + ic('clock', 16) + ' ' + esc(openTxt(s)) + '</span></div></div>' : '');
  };

  window.ES = { h1: h1, h2: h2, selosHTML: selosHTML, rodape: rodape, zap: zap, revs: revs, dupla: dupla, promoFaixa: promoFaixa, infoF: infoF, rodapeF: rodapeF, cupomPub: cupomPub, cupomTxt: cupomTxt, semEmoji: semEmoji, imgCat: imgCat, heroTag: heroTag, heroSrc: heroSrc, maisPedidos: maisPedidos, combos: combos, ativos: ativos, cidade: cidade };
  /* ---------- registro ---------- */
  var NV = ['classica', 'noite', 'drop', 'clean'], NF = ['escuro', 'doce', 'vidro', 'impresso'];
  if (typeof LPB !== 'undefined') NV.forEach(function (b) { if (LPB.indexOf(b) < 0) LPB.push(b); });
  if (typeof FDB !== 'undefined') NF.forEach(function (b) { if (FDB.indexOf(b) < 0) FDB.push(b); });
  window.MV_NOVAS_BASES = { produtos: NV, comida: NF };
  /* os layouts novos já têm categorias, banner e mais pedidos próprios: não repete os extras do Estilo App */
  if (typeof apExtras === 'function') { var _ax = apExtras; apExtras = function (s) { var b = (TPL[s.template] || {}).base; return NV.indexOf(b) >= 0 || NF.indexOf(b) >= 0 || b === 'mix' ? '' : _ax(s); }; }
  /* miniatura no seletor de modelos: usa o desenho do layout mais parecido */
  if (typeof tplCard === 'function') {
    var MINI = { classica: 'editorial', noite: 'luxo', drop: 'street', clean: 'marca', escuro: 'noturno', doce: 'stories', vidro: 'noturno', impresso: 'cardapio' };
    var _tc = tplCard;
    tplCard = function (t, on, act) { var d = TPL[t]; if (!d || !MINI[d.base]) return _tc(t, on, act); var b0 = d.base; d.base = MINI[b0]; try { return _tc(t, on, act).replace('class="tpl', 'class="tpl tpn-' + b0); } finally { d.base = b0; } };
  }
  /* cardápio novo já nasce "vendedor": Mais vendidos, Promoções e Combos são as 3 primeiras categorias (vídeo de referência) */
  function vendedor(cats) {
    if (!cats || cats.some(function (c) { return /mais vendidos/i.test(c.n); })) return cats;
    var cb = cats.filter(function (c) { return /combo/i.test(c.n); }), pr = cats.filter(function (c) { return /promo/i.test(c.n); }), resto = cats.filter(function (c) { return !/combo|promo/i.test(c.n); });
    return [{ id: 'c' + uid(), n: '⭐ Mais vendidos' }, pr[0] || { id: 'c' + uid(), n: '🔥 Promoções' }, cb[0] || { id: 'c' + uid(), n: '🍱 Combos' }].concat(resto);
  }
  if (typeof nchCats === 'function') { var _nc = nchCats; nchCats = function (seg, tipo) { var l = _nc.apply(this, arguments); return tipo === 'comida' ? vendedor(l) : l; }; }
  if (typeof previewStore === 'function') { var _pvE = previewStore; previewStore = function (w) { var o = _pvE.apply(this, arguments); try { if (o && o.tipo === 'comida' && !(w && w.exemplo)) o.cats = vendedor(o.cats); } catch (e) {} return o; }; }
  /* Aparência › Capa e textos: título e frase da capa */
  if (typeof pAparencia === 'function') {
    var _ap = pAparencia;
    pAparencia = function (s) {
      var h = _ap(s); if (UI.apsub !== 'capa') return h;
      var b = (TPL[s.template] || {}).base; if (NV.indexOf(b) < 0 && NF.indexOf(b) < 0 && b !== 'atelie') return h;
      var box = '<div class="card escap"><h3>Textos da capa</h3><label class="lbl">Título grande<input class="inp" data-in="lp.h1" maxlength="60" value="' + esc((s.lp && s.lp.h1) || '') + '" placeholder="' + esc(h1(Object.assign({}, s, { lp: {} }))) + '"></label><label class="lbl">Frase embaixo<input class="inp" data-in="lp.h2" maxlength="120" value="' + esc((s.lp && s.lp.h2) || '') + '" placeholder="' + esc(s.bio || 'Uma frase curta sobre a loja') + '"></label>' + (b === 'noite' ? '<label class="lbl">Palavra gigante do fundo<input class="inp" data-in="lp.big" maxlength="10" value="' + esc((s.lp && s.lp.big) || '') + '" placeholder="NOVO"></label>' : '') + '<small class="mut">Deixe em branco para usar o texto padrão do modelo.</small></div>';
      var i = h.indexOf('</div></div><div class="apprev'); if (i < 0) i = h.lastIndexOf('</div></div>');
      return i > 0 ? h.slice(0, i) + box + h.slice(i) : h + box;
    };
  }
  if (typeof setIn === 'function') {
    var _si = setIn;
    setIn = function (k, v, ch) { var m = /^lp\.(h1|h2|big|kick)$/.exec(k); if (m) { var s = store(); s.lp = s.lp || {}; s.lp[m[1]] = String(v).slice(0, m[1] === 'h2' ? 120 : 60); save(); return; } return _si(k, v, ch); };
  }
})();
