import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  buildAutoReply, customerOrderMessage, followUpMessage, isOptOut,
  merchantOrderMessage, normalizePhone, shouldFollowUp, verifyMetaSignature, wantsHuman,
} from "../lib/whatsapp/rules.ts";

const ctx = {
  storeName: "Magaburgue",
  menuUrl: "https://exemplo.test/loja/magaburgue",
  hoursText: "das 18:00 às 23:00",
  prepTime: "30–50 min",
  delivery: { enabled: true, minCents: 2000, freeAboveCents: 5000, fees: [{ area: "Centro", feeCents: 500, time: "30–50 min" }] },
  pickup: { enabled: true, address: "Rua A, 123", time: "20 min" },
  payment: { pix: true, card: true, cash: true },
  lastOrder: { code: "1001", status: "preparando", totalCents: 4290, trackingUrl: "https://exemplo.test/pedido/x" },
};

test("telefone brasileiro é normalizado para o formato da Meta", () => {
  assert.equal(normalizePhone("(75) 99932-9161"), "5575999329161");
  assert.equal(normalizePhone("+55 75 99932-9161"), "5575999329161");
  assert.equal(normalizePhone("005575999329161"), "5575999329161");
  assert.equal(normalizePhone("123"), null);
  assert.equal(normalizePhone(""), null);
  assert.equal(normalizePhone(null), null);
});

test("atendente responde cardápio, horário, entrega, pagamento e endereço sem IA", () => {
  assert.match(buildAutoReply("me manda o cardápio", ctx).text, /loja\/magaburgue/);
  assert.match(buildAutoReply("que horas abre?", ctx).text, /18:00/);
  const delivery = buildAutoReply("qual a taxa de entrega?", ctx);
  assert.match(delivery.text, /Centro/);
  assert.match(delivery.text, /Pedido mínimo/);
  assert.match(buildAutoReply("aceita pix?", ctx).text, /Pix/);
  assert.match(buildAutoReply("onde fica? posso retirar?", ctx).text, /Rua A, 123/);
  assert.equal(buildAutoReply("oi", ctx).intent, "greeting");
  assert.equal(buildAutoReply("xyz", ctx).intent, "fallback");
});

test("status do último pedido pelo telefone", () => {
  const r = buildAutoReply("cadê meu pedido?", ctx);
  assert.equal(r.intent, "order_status");
  assert.match(r.text, /#1001/);
  assert.match(r.text, /em preparo/);
  const sem = buildAutoReply("status do pedido", { ...ctx, lastOrder: null });
  assert.match(sem.text, /Não encontrei/);
});

test("humano e opt-out têm prioridade", () => {
  assert.equal(wantsHuman("quero falar com atendente"), true);
  assert.equal(buildAutoReply("isso é uma reclamação", ctx).handoff, true);
  assert.equal(isOptOut("parar"), true);
  assert.equal(isOptOut("quero parar de pedir"), false);
  const out = buildAutoReply("sair", ctx);
  assert.equal(out.optOut, true);
  assert.match(out.text, /não receberá mais/);
});

test("mensagens de status do pedido e aviso ao lojista", () => {
  const o = { storeName: "Magaburgue", code: "1001", customerName: "Ana Souza", totalCents: 4290, items: [{ name: "X-Bacon", quantity: 1 }], fulfillment: "entrega", trackingUrl: "https://exemplo.test/pedido/x", menuUrl: ctx.menuUrl };
  assert.match(customerOrderMessage("created", o), /Recebemos seu pedido #1001/);
  assert.match(customerOrderMessage("preparando", o), /entrou em preparo/);
  assert.match(customerOrderMessage("saiu", o), /saiu para entrega/);
  assert.match(customerOrderMessage("saiu", { ...o, fulfillment: "retirada" }), /pronto para retirar/);
  assert.match(customerOrderMessage("concluido", o), /Obrigado/);
  assert.match(customerOrderMessage("cancelado", o), /cancelado/);
  assert.match(merchantOrderMessage(o), /Novo pedido #1001/);
  assert.match(merchantOrderMessage(o), /1x X-Bacon/);
});

test("follow-up só dentro de 24h, uma vez, sem opt-out/humano/pedido", () => {
  const base = { lastInboundAt: 0, now: 3 * 3600_000, delayMinutes: 120, optedOut: false, handoff: false, alreadySent: false, hasRecentOrder: false };
  assert.equal(shouldFollowUp(base), true);
  assert.equal(shouldFollowUp({ ...base, now: 30 * 60_000 }), false);
  assert.equal(shouldFollowUp({ ...base, now: 25 * 3600_000 }), false);
  assert.equal(shouldFollowUp({ ...base, optedOut: true }), false);
  assert.equal(shouldFollowUp({ ...base, handoff: true }), false);
  assert.equal(shouldFollowUp({ ...base, alreadySent: true }), false);
  assert.equal(shouldFollowUp({ ...base, hasRecentOrder: true }), false);
  assert.match(followUpMessage(ctx), /responda "parar"/);
});

test("assinatura do webhook da Meta é validada sobre o corpo bruto", () => {
  const body = JSON.stringify({ entry: [] });
  const secret = "segredo-de-teste";
  const sig = "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
  assert.equal(verifyMetaSignature(body, sig, secret), true);
  assert.equal(verifyMetaSignature(body + " ", sig, secret), false);
  assert.equal(verifyMetaSignature(body, null, secret), false);
  assert.equal(verifyMetaSignature(body, sig, "outro"), false);
});
