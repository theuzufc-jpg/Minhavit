const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const read = name => fs.readFileSync(new URL(`file://${__dirname}/../public/app/${name}.js`), 'utf8');

function catalog() {
  const ctx = vm.createContext({window: {}, render() {}, document: {querySelector() { return null; }}});
  vm.runInContext(read('loja'), ctx);
  vm.runInContext(read('modelos'), ctx);
  vm.runInContext(read('niche-catalog'), ctx);
  return { data: JSON.parse(JSON.stringify(ctx.window.MV_NICHE_CATALOG)), templates: ctx.TPL };
}
function contrast(a, b) {
  const lum = hex => (hex.match(/[\da-f]{2}/ig) || []).map(x => parseInt(x, 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  return (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
}

test('24 perfis têm nomes, categorias, paletas com contraste e modelos reais sugeridos', () => {
  const {data, templates} = catalog();
  assert.equal(data.length, 24);
  assert.equal(new Set(data.map(x => x.id)).size, 24);
  assert.equal(new Set(data.map(x => x.group)).size, 6);
  assert.equal(new Set(data.map(x => x.templates[0])).size, 24);
  for (const x of data) {
    assert.equal(x.templates.length, 3, x.id);
    assert.ok(x.templates.every(id => templates[id].tipo === 'comida' && !templates[id].hide), x.id);
    assert.ok(contrast(x.pal.tx, x.pal.bg) >= 4.5, x.id);
    assert.equal(new Set(x.categories).size, x.categories.length, x.id);
    assert.ok(x.categories.length >= 4, x.id);
  }
});

test('48 rascunhos têm categorias válidas, preços em centavos e escolhas consistentes', () => {
  const {data} = catalog();
  const names = new Set();
  for (const x of data) {
    assert.equal(x.drafts.length, 2, x.id);
    for (const p of x.drafts) {
      assert.ok(!names.has(p.name));
      names.add(p.name);
      assert.ok(x.categories.includes(p.category));
      assert.ok(Number.isInteger(p.price) && p.price > 0);
      if (p.weight) assert.ok([100, 250].includes(p.step));
      for (const g of p.groups || []) {
        assert.ok(g.n);
        assert.equal(g.obrig, g.min > 0);
        assert.ok(g.min >= 0 && g.max >= Math.max(1, g.min));
        assert.ok(g.ops.length);
        assert.ok(g.ops.every(o => o.n && Number.isInteger(o.p) && o.p >= 0));
      }
    }
  }
  assert.equal(names.size, 48);
  const latte = data.find(x => x.id === 'cafeteria').drafts[0];
  assert.deepEqual(latte.groups.map(g => g.n), ['Temperatura', 'Tamanho', 'Leite', 'Pra acompanhar']);
  assert.equal(latte.price + latte.groups[1].ops[1].p + latte.groups[2].ops[2].p + latte.groups[3].ops[0].p, 3090);
  assert.ok(data.find(x => x.id === 'buffet-por-quilo').drafts.every(p => p.weight && p.step === 100));
});
