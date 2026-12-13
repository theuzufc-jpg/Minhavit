import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import { itemOrderable, normalizeItemHours } from "../lib/app/itemHours.ts";

const wed = { on: true, dias: [3], inicio: "11:00", fim: "14:00" };
const DateUTC = value => new Date(value);

test("normalization drops disabled windows, rejects malformed windows and canonicalizes days", () => {
  assert.equal(normalizeItemHours(undefined), undefined);
  assert.equal(normalizeItemHours({ ...wed, on: false }), undefined);
  for (const patch of [{ dias: [] }, { dias: ["3"] }, { dias: [7] }, { inicio: "24:00" }, { fim: "11:00" }]) {
    assert.equal(normalizeItemHours({ ...wed, ...patch }), undefined);
  }
  assert.deepEqual(normalizeItemHours({ ...wed, dias: [6, 2, 6, 0], ignored: "key" }), {
    on: true, dias: [0, 2, 6], inicio: "11:00", fim: "14:00",
  });
});

test("Bahia order windows include opening, exclude closing, and honor the day", () => {
  assert.equal(itemOrderable(undefined, DateUTC("2026-12-09T10:00:00Z")), true);
  assert.equal(itemOrderable(wed, DateUTC("2026-12-09T13:59:00Z")), false);
  assert.equal(itemOrderable(wed, DateUTC("2026-12-09T14:00:00Z")), true);
  assert.equal(itemOrderable(wed, DateUTC("2026-12-09T16:59:00Z")), true);
  assert.equal(itemOrderable(wed, DateUTC("2026-12-09T17:00:00Z")), false);
  assert.equal(itemOrderable(wed, DateUTC("2026-12-10T14:00:00Z")), false);
  assert.equal(itemOrderable({ ...wed, dias: undefined }), false);
});

test("overnight windows follow the previous business day across the weekly boundary", () => {
  const weekend = { on: true, dias: [6], inicio: "20:00", fim: "02:00" };
  assert.equal(itemOrderable(weekend, DateUTC("2026-12-06T00:59:00Z")), true);
  assert.equal(itemOrderable(weekend, DateUTC("2026-12-06T04:59:00Z")), true);
  assert.equal(itemOrderable(weekend, DateUTC("2026-12-06T05:00:00Z")), false);
  assert.equal(itemOrderable(weekend, DateUTC("2026-12-07T04:30:00Z")), false);
});

test("priceOrder rejects closed items on both regular and table carts and rejects closed pizza flavors", () => {
  const require = createRequire(import.meta.url);
  const ts = require("typescript");
  const source = readFileSync(new URL("../lib/app/pricing.ts", import.meta.url), "utf8");
  const exports = {};
  const loader = key => key === "@/lib/app/itemHours" ? { itemOrderable }
    : key === "@/lib/app/bancadas" ? { isBancadaId: () => false }
    : key === "@/lib/app/deliveryPayment" ? { deliveryPaymentDecision: () => ({ timing: "prepaid" }) }
    : {};
  vm.runInNewContext(ts.transpile(source, { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS }), { exports, require: loader });
  const hours = { ...wed, dias: [] }; // persisted invalid active schedule also fails closed
  const p = { id: "one", n: "Frango", preco: 1900, itemHours: hours };
  for (const opts of [{ mpOk: false }, { mpOk: false, table: 2 }]) {
    const result = exports.priceOrder({ tipo: "comida", prods: [p] }, [{ pid: "one", qtd: 1 }],
      { nome: "Cliente", tel: "11199999888", agendar: "Amanhã 12:00" }, opts);
    assert.match(result.error, /Frango.*fora do horário/);
  }
  const result = exports.priceOrder({ tipo: "comida", pz: { on: true, tams: [{ n: "Grande" }] },
    prods: [{ id: "one", n: "Queijo", pz: [1800] }, { id: "two", n: "Frango", itemHours: hours, pz: [2000] }] },
    [{ pid: "one", qtd: 1, sel: { pz: { t: 0, s: ["two"] } } }],
    { nome: "Cliente", tel: "11199999888" }, { mpOk: false, table: 2 });
  assert.match(result.error, /sabor da pizza.*fora do horário/);
});

test("product editor and storefront show correct sale windows without breaking dispatch", () => {
  const source = readFileSync(new URL("../public/app/item-hours.js", import.meta.url), "utf8");
  let now = "2026-12-09T17:00:00Z", added = 0, saved = 0, message = "";
  class Fixed extends Date { constructor() { super(now); } }
  const p = { id: "one", itemHours: wed };
  const s = { tipo: "comida", prods: [p] };
  const c = {
    Date: Fixed, UI: { edit: { itemHours: { ...wed } }, sheet: { pid: "one" } }, store: () => s,
    editHTML: () => '<div class="row" style="justify-content:space-between;margin-top:8px">Salvar</div>',
    sheetHTML: () => '<h2>Frango</h2><button class="go" data-act="mtadd">Adicionar</button><button data-act="closesheet">Fechar</button>',
    ACT: { addcart: () => added++, mtadd: () => added++, saveprod: () => saved++ },
    esc: String, toast: text => message = text, setIn() {}, render() {},
  };
  vm.runInNewContext(source, c);
  assert.match(c.editHTML(), /Quando este item aceita pedidos/);
  assert.match(c.editHTML(), /Quarta" aria-pressed="true"/);
  c.ACT["mih-day"]({ v: "3" });
  assert.equal(c.ACT.saveprod(), "nav");
  assert.equal(saved, 0);
  assert.match(message, /Selecione os dias/);
  c.ACT["mih-day"]({ v: "3" });
  c.setIn("mih.fim", "15:00");
  c.ACT.saveprod();
  assert.equal(saved, 1);
  assert.equal(c.UI.edit.itemHours.fim, "15:00");
  assert.match(c.sheetHTML(), /disabled>Fora do horário de pedidos/);
  assert.match(c.sheetHTML(), /data-act="closesheet"/);
  c.ACT.addcart();
  c.ACT.mtadd();
  assert.equal(added, 0);
  now = "2026-12-09T14:00:00Z";
  assert.match(c.sheetHTML(), /data-act="mtadd">Adicionar/);
  c.ACT.mtadd();
  assert.equal(added, 1);
});
