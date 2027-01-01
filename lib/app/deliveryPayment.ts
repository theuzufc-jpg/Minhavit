type DeliveryConfig = {
  pag?: { entregaNaPorta?: unknown; dinheiro?: unknown; cartaoEntrega?: unknown };
  receb?: { modo?: unknown; chave?: { v?: unknown } };
};

export type DeliveryPayment = { timing: "prepaid" | "handover" } | { error: string };

/** Local orders are prepaid unless the merchant explicitly opts into handover. */
export function deliveryPaymentDecision(cfg: DeliveryConfig, method: string, mpOnline: boolean): DeliveryPayment {
  if (method === "pix" || method === "cartao") {
    return mpOnline === true ? { timing: "prepaid" } : { error: "O pagamento online não está disponível. Escolha outra forma de pagamento." };
  }
  if (method === "pixmanual") {
    const key = cfg.receb?.chave?.v;
    return cfg.receb?.modo === "chave" && typeof key === "string" && key.trim()
      ? { timing: "prepaid" }
      : { error: "A loja ainda não configurou uma chave Pix para pagamento antecipado." };
  }
  if (method === "dinheiro" || method === "cartaoentrega") {
    const accepted = method === "dinheiro" ? cfg.pag?.dinheiro === true : cfg.pag?.cartaoEntrega === true;
    return cfg.pag?.entregaNaPorta === true && accepted
      ? { timing: "handover" }
      : { error: "Esta loja exige pagamento antecipado para delivery. Escolha uma opção online disponível." };
  }
  if (method === "pixzap") {
    return { error: "No delivery, o Pix é gerado no checkout e precisa ser confirmado antes do preparo. Escolha Pix na loja." };
  }
  return { error: "Escolha uma forma de pagamento disponível para sua entrega." };
}

type DeliveryOrder = {
  fulfillment?: string | null;
  pay_method?: string | null;
  pay_status?: string | null;
  doc?: { entrega?: { tipo?: string; mesa?: unknown }; pag?: { metodo?: string }; cancelado?: boolean } | null;
};

export function deliveryOrderMode(order: DeliveryOrder) {
  // Database fulfillment is authoritative; only fallback to an older document where absent.
  if (order.fulfillment ? order.fulfillment !== "entrega" : order.doc?.entrega?.tipo !== "local" || order.doc?.entrega?.mesa) return null;
  const method = order.doc?.pag?.metodo ?? order.pay_method;
  if (["dinheiro", "cartaoentrega", "cartao_entrega"].includes(method || "")) return "handover";
  if (["pixmanual", "pixzap", "pix_chave"].includes(method || "")) return "manual-pix";
  return "provider";
}

export function deliveryReadyForKitchen(order: DeliveryOrder) {
  const mode = deliveryOrderMode(order);
  if(["pixmanual","pix","cartao","pixzap"].includes(order.doc?.pag?.metodo||"") && order.pay_status!=="pago")return false;
  return mode === null || order.pay_status === "pago" || (mode === "handover" && order.pay_status === "na_entrega");
}

/** Minimum payment evidence for moving a local delivery into preparation or completing its handover. */
export function deliveryStageError(order: DeliveryOrder, stage: number, evidence: { bankVerified?: unknown; receivedAtHandover?: unknown } = {}) {
  const mode = deliveryOrderMode(order);
  if (mode === null || stage < 1) return null;
  if (order.pay_status === "pago") return null;
  if (mode === "handover") {
    if (stage < 4) return order.pay_status === "na_entrega" ? null : "O pagamento deste delivery não está disponível.";
    return evidence.receivedAtHandover === true && order.pay_status === "na_entrega" ? null : "Confirme que recebeu o pagamento antes de concluir a entrega.";
  }
  if (mode === "manual-pix" && stage === 1 && evidence.bankVerified === true && (order.pay_status === "aguardando" || order.pay_status === "comprovante_enviado")) return null;
  return mode === "manual-pix" ? "Confira o Pix no seu banco antes de liberar este pedido para preparo." : "Aguarde a confirmação do pagamento online antes de liberar este delivery.";
}
