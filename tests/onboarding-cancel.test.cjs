const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

// Exercise the actual wizard renderer and app click dispatcher without needing
// a signed-in production account. Styling and physical touch are out of scope.
function wizard(storeCount, mode = 'painel') {
  const acts = new Set();
  const draft = { i: 0, ramo: 'cardapio', seg: '', ent: {}, pag: { pixManual: true } };
  let destination;
  const sandbox = vm.createContext({
    window: { MV_MODE: mode, addEventListener() {} },
    document: {
      addEventListener(kind, fn, useCapture) {
        if (kind === 'click' && !useCapture) acts.add(fn);
      }
    },
    location: { hash: '#cadastro', replace(path) { destination = path; } },
    ST: { stores: Array.from({ length: storeCount }, () => ({})) },
    UI: { wiz: draft, novaLoja: storeCount > 0 },
    ART: {}, ic() { return ''; }, mvLogo() { return ''; },
    nchSegBody() { return ''; },
    renderInicio() {}, renderLoja() {}, renderPedido() {},
    setInterval() {}, clearTimeout() {}
  });
  for (const name of ['painel', 'main', 'onb']) {
    vm.runInContext(readFileSync(resolve(__dirname, '../public/app/' + name + '.js'), 'utf8'), sandbox);
  }
  function clickCancel() {
    const element = {
      dataset: { act: 'wcancel' },
      classList: { contains: () => false },
      closest: (selector) => selector === '[data-act]' ? element : null
    };
    for (const handler of acts.values()) handler({ target: element, preventDefault() {} });
  }
  return { sandbox, clickCancel, destination: () => destination };
}

test('first-store Cancelar exits /painel?criar=1 instead of re-entering the wizard', () => {
  const { sandbox, clickCancel, destination } = wizard(0);
  const markup = sandbox.renderCadastro();
  assert.match(markup, /Qual é o seu cardápio/);
  assert.match(markup, /type="button" class="btn" data-act="wcancel">Cancelar<\/button>/);
  assert.match(markup, /class="logo" data-act="wcancel" href="\/painel"/);
  clickCancel();
  assert.equal(destination(), '/painel');
  assert.equal(sandbox.UI.wiz, null);
});

test('Canceling an extra store returns to the dashboard and drops the draft', () => {
  const { sandbox, clickCancel, destination } = wizard(1);
  assert.match(sandbox.renderCadastro(), /class="logo" data-act="wcancel" href="#painel"/);
  clickCancel();
  assert.equal(sandbox.location.hash, 'painel');
  assert.equal(sandbox.UI.novaLoja, false);
  assert.equal(sandbox.UI.wiz, null);
  assert.equal(destination(), undefined);
});

test('demo wizard still returns to its home', () => {
  const { sandbox, clickCancel, destination } = wizard(0, null);
  clickCancel();
  assert.equal(sandbox.location.hash, 'inicio');
  assert.equal(destination(), undefined);
});
