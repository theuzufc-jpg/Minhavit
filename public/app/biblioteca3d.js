/* Modelos ilustrativos. O cardápio mostra o GLB apenas quando o cliente abre a prévia. */
(function () {
  'use strict';
  var library = [
    ['hamburguer', 'Hambúrguer', '20deg 72deg auto', '“burger” por Myrtille'],
    ['pizza', 'Pizza', '0deg 55deg auto', '“Pizza” por erebus3d'],
    ['sushi', 'Sushi', '-25deg 58deg auto', '“Sushi” por seirogan'],
    ['acai', 'Açaí com frutas', '10deg 47deg auto'],
    ['hotdog', 'Cachorro-quente', '20deg 61deg auto'],
    ['lamen', 'Lámen', '-10deg 42deg auto'],
    ['milkshake', 'Milk-shake de morango', '22deg 70deg auto'],
    ['sorvete', 'Casquinha de sorvete', '-18deg 72deg auto'],
    ['panquecas', 'Panquecas com frutas', '12deg 59deg auto'],
    ['donut', 'Donut de chocolate', '15deg 49deg auto']
  ].map(function (row, index) {
    return { url: '/models/' + row[0] + '.glb', name: row[1], orbit: row[2], max: index > 2,
      credit: row[3] ? row[3] + ' (Sketchfab) · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>' : 'Modelo ilustrativo da Mypeddi' };
  });
  function find(url) { return library.find(function (m) { return m.url === url; }); }
  window.MypeddiModelo = find;
  if (typeof editHTML !== 'function' || window.MV_MODE !== 'painel') return;

  var draft, index, expanded;
  function rights(s, p) {
    var max = s.max === true || s.plano === 'Max', paid = max || s.plano === 'Essencial';
    var count = s.prods.filter(function (x) {
      var m = find(x.model3d);
      return p.id !== x.id && m && (!m.max || max);
    }).length;
    return {max:max, paid:paid, count:count, limit:max ? 10 : 3};
  }
  function reason(m, state) {
    if (!state.paid) return 'Assine o Essencial ou o Max para publicar modelos.';
    if (m.max && !state.max) return 'Este modelo faz parte do plano Max.';
    if (state.count >= state.limit) return 'Você já usou os ' + state.limit + ' espaços 3D do seu plano. Desvincule outro item antes de salvar.';
    return '';
  }
  function editor(s, p) {
    if (draft !== p) {
      draft = p; expanded = false;
      index = Math.max(0, library.indexOf(find(p.model3d)));
    }
    var state = rights(s, p), model = library[index], saved = find(p.model3d);
    var active = model === saved, why = reason(model, state);
    var count = state.count + (saved && (!saved.max || state.max) ? 1 : 0);
    var summary = saved ? saved.name : p.model3d ? 'Modelo próprio' : 'Escolher um modelo';
    var header = '<button type="button" data-act="lib3dtoggle" class="lib3d-head" aria-expanded="' + expanded + '">' +
      '<span><strong>Mypeddi 3D</strong><small>' + summary + '</small></span>' +
      '<b>' + (state.paid ? count + ' de ' + state.limit : 'Prévia') + '</b><span aria-hidden="true">' + (expanded ? '−' : '+') + '</span></button>';
    var preview = '';
    if (expanded) {
      preview = '<p>Escolha um modelo ilustrativo para o cliente girar ou ver na mesa. A prévia não muda com os ingredientes.</p>' +
        '<label>Biblioteca de pratos<select class="inp" data-lib3d>' + library.map(function (item, i) {
          return '<option value="' + i + '"' + (index === i ? ' selected' : '') + '>' + item.name + (item.max && !state.max ? ' · Max' : '') + '</option>';
        }).join('') + '</select></label>' +
        '<model-viewer class="lib3d-preview" src="' + model.url + '" camera-orbit="' + model.orbit + '" alt="' + model.name + '" shadow-intensity="1" camera-controls touch-action="pan-y" environment-image="neutral"></model-viewer>' +
        '<small>' + model.credit + '</small>' +
        (why ? '<p class="lib3d-warn">' + why + '</p>' : '') +
        (p.model3d && !saved ? '<p class="lib3d-warn">Seu modelo próprio está vinculado. Se quiser mantê-lo, não remova nem substitua esse arquivo.</p>' : '') +
        '<div class="food3d-actions">' +
        (!why ? '<button class="btn p" type="button" data-act="lib3duse"' + (active ? ' disabled' : '') + '>' + (active ? 'Vinculado a este item' : 'Usar neste item') + '</button>' : '') +
        (p.model3d ? '<button type="button" class="btn" data-act="lib3dremove">Remover 3D</button>' : '') +
        '</div><small>Salve o item para aplicar as alterações.</small>';
    }
    return '<section class="food3d-editor lib3d-editor">' + header + preview + '</section>';
  }
  var previous = editHTML;
  editHTML = function () {
    var html = previous.apply(this, arguments), p = UI.edit, s = store();
    if (!s || s.tipo !== 'comida' || !p) return html;
    var mark = '<div class="row" style="justify-content:space-between;margin-top:8px">';
    return html.replace(mark, function () { return editor(s,p) + mark; });
  };
  ACT.lib3dtoggle = function () { expanded = !expanded; };
  document.addEventListener('change', function (event) {
    var target = event.target;
    if (!target.matches || !target.matches('select[data-lib3d]') || draft !== UI.edit) return;
    if (!library[Number(target.value)]) return;
    index = Number(target.value);
    render();
    var select = document.querySelector('select[data-lib3d]');
    if (select) select.focus({preventScroll:true});
  });
  ACT.lib3dremove = function () {
    if (draft !== UI.edit || !draft) return;
    delete draft.model3d;
    delete draft.modelScale;
    delete draft.modelWidthCm;
    delete draft.modelHeightCm;
  };
  ACT.lib3duse = function () {
    if (draft !== UI.edit || !draft) return;
    var model = library[index], why = reason(model, rights(store(),draft));
    if (why) return toast(why);
    ACT.lib3dremove();
    draft.model3d = model.url;
  };
})();
