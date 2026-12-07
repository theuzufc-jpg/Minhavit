import test from "node:test";
import assert from "node:assert/strict";
import { deliveryPaymentDecision as decision } from "../lib/app/deliveryPayment.ts";

const manual = { receb: { modo: "chave", chave: { v: "fake-test@example.test" } } };

test("pagamento antecipado é padrão, inclusive em lojas antigas com dinheiro ligado", () => {
  const cfg = { ...manual, pag: { dinheiro: true, cartaoEntrega: true } };
  assert.deepEqual(decision(cfg, "pixmanual", false), { timing: "prepaid" });
  assert.match(decision(cfg, "dinheiro", false).error, /antecipado/);
  assert.match(decision(cfg, "cartaoentrega", false).error, /antecipado/);
  assert.match(decision({ ...cfg, fechar: "whats" }, "pixzap", false).error, /checkout/);
  assert.match(decision(cfg, "comanda", false).error, /disponível/);
});

test("aceitar na entrega requer consentimento explícito e método habilitado", () => {
  const cfg = { pag: { entregaNaPorta: true, dinheiro: true, cartaoEntrega: false } };
  assert.deepEqual(decision(cfg, "dinheiro", false), { timing: "handover" });
  assert.match(decision(cfg, "cartaoentrega", false).error, /antecipado/);
  assert.match(decision({ pag: { ...cfg.pag, entregaNaPorta: "true" } }, "dinheiro", false).error, /antecipado/);
  assert.match(decision({ pag: { ...cfg.pag, dinheiro: "false" } }, "dinheiro", false).error, /antecipado/);
  assert.deepEqual(decision({ pag: { ...cfg.pag, cartaoEntrega: true } }, "cartaoentrega", false), { timing: "handover" });
});

test("Mercado Pago só vale conectado, Pix manual só vale com chave cadastrada", () => {
  for (const m of ["pix", "cartao"]) {
    assert.deepEqual(decision({}, m, true), { timing: "prepaid" });
    assert.match(decision({}, m, false).error, /online/);
  }
  assert.match(decision({ receb: { modo: "chave", chave: { v: " " } } }, "pixmanual", false).error, /chave/);
  assert.match(decision({ receb: { modo: "mp", chave: { v: "fake-test@example.test" } } }, "pixmanual", true).error, /chave/);
});

test("comprovante ou Pix pelo WhatsApp não libera cozinha e só o provedor confirma Pix online", async () => {
  const { deliveryOrderMode, deliveryReadyForKitchen, deliveryStageError } = await import("../lib/app/deliveryPayment.ts");
  const pending = { fulfillment: "entrega", pay_status: "comprovante_enviado", doc: { pag: { metodo: "pixzap" } } };
  assert.equal(deliveryOrderMode(pending), "manual-pix");
  assert.equal(deliveryReadyForKitchen(pending), false);
  assert.match(deliveryStageError(pending, 1), /Pix no seu banco/);
  assert.equal(deliveryStageError(pending, 1, { bankVerified: true }), null);
  assert.match(deliveryStageError(pending, 2, { bankVerified: true }), /Pix no seu banco/);
  assert.match(deliveryStageError({ ...pending, doc: { pag: { metodo: "pix" } } }, 1, { bankVerified: true }), /pagamento online/);
  assert.equal(deliveryReadyForKitchen({ ...pending, pay_status: "pago" }), true);
  assert.equal(deliveryStageError({ ...pending, pay_status: "pago" }, 4), null);
});

test("entrega presencial fica disponível, mas só finaliza com recebimento explicitamente confirmado", async () => {
  const { deliveryOrderMode, deliveryReadyForKitchen, deliveryStageError } = await import("../lib/app/deliveryPayment.ts");
  const handover = { fulfillment: "entrega", pay_method: "dinheiro", pay_status: "na_entrega" };
  assert.equal(deliveryOrderMode(handover), "handover");
  assert.equal(deliveryReadyForKitchen(handover), true);
  assert.equal(deliveryStageError(handover, 2), null);
  assert.match(deliveryStageError(handover, 4), /recebeu/);
  assert.match(deliveryStageError(handover, 4, { receivedAtHandover: "true" }), /recebeu/);
  assert.equal(deliveryStageError(handover, 4, { receivedAtHandover: true }), null);
  assert.equal(deliveryStageError({ fulfillment: "mesa", pay_status: "aguardando" }, 4), null);
  assert.equal(deliveryStageError({ fulfillment: "retirada", pay_status: "na_entrega" }, 4), null);
});

test("vitrine só oferece pagamento no recebimento após a opção do lojista", async () => {
  const { readFile } = await import("node:fs/promises");
  const vm = await import("node:vm");
  const script = await readFile(new URL("../public/app/loja.js", import.meta.url), "utf8");
  const checkout = script.slice(script.indexOf("function renderCheckout(s) {"), script.indexOf("function placeOrder() {"));
  const ctx = vm.createContext({ UI: { cart: [], ck: { modo: "local" }, ckStep: "form" }, ckTotals: () => ({ sub: 1000, fr: 500, tot: 1500 }),
    slots: () => [], isOpen: () => true, topBar: () => "", brl: c => `R$ ${c}`, ic: () => "", esc: String });
  vm.runInContext(checkout, ctx);
  const cfg = { id: "x", tipo: "comida", cidade: "Nova Cipó/BA", receb: manual.receb, pag: { pixManual: true, dinheiro: true, cartaoEntrega: true },
    entrega: { local: { on: true, bairros: [] }, brasil: { on: false }, retirada: { on: true, endereco: "Loja", tempo: "5 min" } } };
  let html = ctx.renderCheckout(cfg);
  assert.match(html, /data-v="pixmanual"/);
  assert.match(html, /antes de começar o preparo/);
  assert.doesNotMatch(html, /data-v="dinheiro"|data-v="cartaoentrega"/);
  cfg.pag.entregaNaPorta = true;
  html = ctx.renderCheckout(cfg);
  assert.match(html, /data-v="dinheiro"/);
  assert.match(html, /data-v="cartaoentrega"/);
  assert.match(html, /Pague ao receber o pedido/);
  ctx.UI.ck.modo = "retirada";
  delete cfg.pag.entregaNaPorta;
  assert.match(ctx.renderCheckout(cfg), /data-v="dinheiro"/);
});
