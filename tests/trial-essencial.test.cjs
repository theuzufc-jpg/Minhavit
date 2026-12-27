const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
function load(file, imports = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpile(read(file), { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }),
    { exports, require(name) { assert.ok(Object.hasOwn(imports, name), name); return imports[name]; } });
  return exports;
}

const plan = load("lib/app/plano.ts");
const DAY = 864e5;
const ago = (days) => new Date(Date.now() - days * DAY).toISOString();
const trial = { id: 1, slug: "loja-teste", created_at: ago(1), plan: "gratis" };
const vars = { window: { MV_MODE: "loja" }, PLANS: [{}, { f: [] }] };
vm.runInNewContext(read("public/app/teste.js"), vars);
const models = load("lib/app/model3d.ts", { "server-only": {} });
const store = load("lib/app/store.ts", {
  "./plano": plan, "./model3d": models, "server-only": {},
  "@/lib/app/reviewLinks": { directReviewLink: () => null },
  "@/lib/mp": { mpConfigured: () => false },
  "@/lib/themes": {}, "@/lib/niches.json": {},
  "@/lib/melhorenvio": { mePainel: () => ({}), meOn: () => false },
});
const expired = { ...trial, created_at: ago(19) };
const fixtures = {
  tipo: "comida",
  prods: [{ id: "burger", model3d: "/models/hamburguer.glb" }, { id: "sushi", mt:"sushi", model3d: "/models/lamen.glb" }],
  lp: { pixOff: 5 }, rec: { mesa: { on: true, qtd: 6 }, cupons: { on: true, list: [{ on: true, pub: true, cod: "PILOTO", v:10 }] }, fid: { on: true } },
  mt: { sushi: { on: true }, burger: { on: true } }, bancadas: { burger: { on: true } },
};

test("trial libera Essencial, não vira assinatura e não promove Max vencido", () => {
  assert.equal(plan.TRIAL_DAYS, 18);
  const staleMax = { ...trial, plan: "profissional", plan_paid_until: ago(4) };
  const paid = { ...trial, plan: "essencial", created_at: ago(25), plan_paid_until: ago(-1) };
  const grace = { ...paid, plan: "profissional", plan_paid_until: ago(1) };
  assert.equal(plan.planState(trial).st, "teste");
  assert.equal(plan.recursosEssencial(trial), true);
  assert.equal(plan.essencial(trial), false);
  assert.equal(plan.max(trial), false);
  assert.equal(plan.planState(staleMax).st, "teste");
  assert.equal(plan.max(staleMax), false);
  assert.equal(plan.max(paid), false);
  assert.equal(plan.recursosEssencial(paid), true);
  assert.equal(plan.max(grace), true);
  assert.equal(plan.recursosEssencial(expired), false);
  assert.equal(plan.lojaAtiva(expired), false);
  assert.equal(plan.recursosEssencial(null), false);
});

test("painel e vitrine usam a mesma permissão, sem habilitar recursos Max", () => {
  const panel = store.withServerFields(structuredClone(fixtures), trial);
  assert.equal(panel.plano, "Teste grátis");
  assert.equal(panel.assin.status, "teste");
  assert.equal(vars.essOn(panel), true);
  assert.equal(vars.assinaturaAtiva(panel), false);
  assert.equal(vars.lojaExpirada(panel), false);
  const pub = store.publicConfig(panel);
  assert.equal(vars.essOn(pub), true);
  assert.equal(pub.rec.mesa.on, true);
  assert.equal(pub.rec.fid.on, true);
  assert.equal(pub.rec.cupons.list[0].cod, "PILOTO");
  assert.equal(pub.lp.pixOff, 5);
  assert.equal(pub.prods[0].model3d, "/models/hamburguer.glb");
  assert.equal(pub.prods.find(p => p.mt === "sushi"), undefined);
  assert.equal(pub.bancadas, undefined);
  assert.equal(pub.mt.sushi, undefined);
  const lapsed = store.withServerFields(structuredClone(fixtures), expired);
  assert.equal(vars.essOn(lapsed), false);
  assert.equal(vars.lojaExpirada(lapsed), true);
  const out = store.publicConfig(lapsed);
  assert.equal(out.rec.mesa.on, false);
  assert.equal(out.rec.fid.on, false);
  assert.equal(out.rec.cupons.list.length, 0);
  assert.equal(out.lp.pixOff, 0);
  assert.equal(out.prods[0].model3d, undefined);
  assert.equal(lapsed.rec.cupons.list.length, 1);
});

test("checkout calcula o cupom e o desconto Pix durante o teste", () => {
  const { priceOrder } = load("lib/app/pricing.ts", {
    "./plano": plan,
    "@/lib/melhorenvio": {},
    "@/lib/app/montar": {},
    "@/lib/app/bancadas": { isBancadaId: () => false },
    "@/lib/app/deliveryPayment": load("lib/app/deliveryPayment.ts"),
    "@/lib/app/itemHours": load("lib/app/itemHours.ts"),
  });
  const cfg = {
    tipo: "produtos", prods: [{ id: "burger", n: "Burger", preco: 2000, ativo: true }],
    entrega: { retirada: { on: true } }, lp: { pixOff: 5 },
    receb: { modo: "chave", chave: { v: "caixa@example.test" } },
    rec: { cupons: { on: true, list: [{ on: true, cod: "PILOTO", tipo: "pct", v: 10 }] } },
  };
  const args = [[{ pid: "burger", qtd: 1 }], { nome: "Cliente", tel: "11900000000", modo: "retirada", pag: "pixmanual", cupom: "PILOTO" }, { mpOk: false }];
  const eligible = priceOrder(store.withServerFields(cfg, trial), ...args);
  assert.equal(eligible.cupom, "PILOTO", eligible.error);
  assert.equal(eligible.total, 1710);
  const ineligible = priceOrder(store.withServerFields(cfg, expired), ...args);
  assert.equal(ineligible.cupom, null, ineligible.error);
  assert.equal(ineligible.total, 2000);
});
