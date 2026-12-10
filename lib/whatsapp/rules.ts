import { createHmac, timingSafeEqual } from "crypto";

/**
 * Regras puras da automação de WhatsApp (sem banco, sem rede, sem custo de IA).
 * Ficam separadas do servidor para serem testadas com `node --test`.
 * Ponto de extensão: uma IA paga opcional pode substituir apenas o fallback
 * de `buildAutoReply` no servidor; estas regras continuam valendo para
 * opt-out, transferência para humano e respostas factuais da loja.
 */

export type OrderEvent = "created" | "preparando" | "saiu" | "concluido" | "cancelado";

export type StoreContext = {
  storeName: string;
  menuUrl: string;
  hoursText?: string;
  prepTime?: string;
  delivery?: {
    enabled: boolean;
    minCents?: number;
    freeAboveCents?: number;
    fees?: { area: string; feeCents: number; time?: string }[];
  };
  pickup?: { enabled: boolean; address?: string; time?: string };
  payment?: { pix?: boolean; card?: boolean; cash?: boolean };
  lastOrder?: {
    code: string;
    status: string;
    totalCents?: number;
    trackingUrl?: string;
  } | null;
};

export type AutoReply = {
  intent: "opt_out" | "human" | "order_status" | "menu" | "hours" | "delivery" | "payment" | "address" | "greeting" | "fallback";
  text: string;
  /** true quando a conversa deve sair do robô e aguardar uma pessoa. */
  handoff: boolean;
  optOut: boolean;
};

/** Normaliza telefone brasileiro para o formato da Meta (só dígitos, com 55). */
export function normalizePhone(raw: unknown): string | null {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 10 || d.length === 11) d = "55" + d;
  if (d.length < 12 || d.length > 13) return null;
  if (!d.startsWith("55")) return null;
  const ddd = Number(d.slice(2, 4));
  if (ddd < 11 || ddd > 99) return null;
  return d;
}

export const brl = (cents: number) =>
  (Math.round(cents) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

const has = (text: string, words: string[]) => words.some((w) => new RegExp(`(^|\\W)${w}(\\W|$)`).test(text));

export function isOptOut(raw: string): boolean {
  const t = norm(raw);
  return ["parar", "sair", "cancelar mensagens", "nao quero receber", "remover meu numero", "stop"].includes(t);
}

export function wantsHuman(raw: string): boolean {
  const t = norm(raw);
  return has(t, ["atendente", "humano", "pessoa", "reclamacao", "reclamar", "problema", "errado", "atrasado", "nao chegou", "gerente", "responsavel"]);
}

const STATUS_LABEL: Record<string, string> = {
  novo: "recebido e aguardando confirmação/preparo",
  preparando: "em preparo",
  saiu: "saiu para entrega",
  concluido: "concluído/entregue",
  cancelado: "cancelado",
};

export function buildAutoReply(rawText: string, ctx: StoreContext): AutoReply {
  const t = norm(rawText);
  const name = ctx.storeName || "nossa loja";
  const menu = ctx.menuUrl ? `\nCardápio e pedido: ${ctx.menuUrl}` : "";

  if (isOptOut(rawText)) {
    return {
      intent: "opt_out", handoff: false, optOut: true,
      text: `Tudo bem, você não receberá mais mensagens automáticas de ${name}. Se precisar, é só chamar aqui.`,
    };
  }
  if (wantsHuman(rawText)) {
    return {
      intent: "human", handoff: true, optOut: false,
      text: `Entendido. Vou chamar uma pessoa da equipe de ${name} para continuar com você por aqui. Só um instante.`,
    };
  }
  if (has(t, ["pedido", "status", "rastrear", "acompanhar", "onde esta", "cade meu"])) {
    if (ctx.lastOrder) {
      const label = STATUS_LABEL[ctx.lastOrder.status] || ctx.lastOrder.status;
      const total = ctx.lastOrder.totalCents ? ` Total: ${brl(ctx.lastOrder.totalCents)}.` : "";
      const link = ctx.lastOrder.trackingUrl ? `\nAcompanhe: ${ctx.lastOrder.trackingUrl}` : "";
      return { intent: "order_status", handoff: false, optOut: false, text: `Seu pedido #${ctx.lastOrder.code} está ${label}.${total}${link}` };
    }
    return { intent: "order_status", handoff: false, optOut: false, text: `Não encontrei um pedido recente neste número. Você pode pedir pelo cardápio:${menu || " peça o link à loja."}` };
  }
  if (has(t, ["cardapio", "menu", "pedir", "pedido online", "link", "preco", "precos", "valor", "valores", "promocao", "combo", "lanche", "pizza", "hamburguer"])) {
    return { intent: "menu", handoff: false, optOut: false, text: `Claro! Veja o cardápio completo de ${name}, monte seu pedido e pague pelo link:${menu}` };
  }
  if (has(t, ["horario", "abre", "fecha", "aberto", "fechado", "funciona", "funcionamento"])) {
    const hours = ctx.hoursText ? `Nosso horário: ${ctx.hoursText}.` : "Confira o horário atualizado no cardápio.";
    const prep = ctx.prepTime ? ` Tempo médio de preparo: ${ctx.prepTime}.` : "";
    return { intent: "hours", handoff: false, optOut: false, text: `${hours}${prep}${menu}` };
  }
  if (has(t, ["entrega", "entregam", "delivery", "taxa", "frete", "bairro", "minimo", "tempo de entrega"])) {
    const d = ctx.delivery;
    if (!d?.enabled) {
      const pickup = ctx.pickup?.enabled ? ` Trabalhamos com retirada${ctx.pickup.address ? ` em ${ctx.pickup.address}` : ""}.` : "";
      return { intent: "delivery", handoff: false, optOut: false, text: `No momento não fazemos entrega.${pickup}${menu}` };
    }
    const parts: string[] = [];
    if (d.fees?.length) {
      const list = d.fees.slice(0, 8).map((f) => `${f.area}: ${f.feeCents ? brl(f.feeCents) : "grátis"}${f.time ? ` (${f.time})` : ""}`).join("; ");
      parts.push(`Taxas de entrega — ${list}.`);
    } else parts.push("A taxa de entrega é calculada no cardápio pelo seu bairro.");
    if (d.minCents) parts.push(`Pedido mínimo para entrega: ${brl(d.minCents)}.`);
    if (d.freeAboveCents) parts.push(`Frete grátis em pedidos a partir de ${brl(d.freeAboveCents)}.`);
    return { intent: "delivery", handoff: false, optOut: false, text: `${parts.join(" ")}${menu}` };
  }
  if (has(t, ["pix", "pagamento", "pagar", "cartao", "dinheiro", "troco"])) {
    const p = ctx.payment || {};
    const ways = [p.pix ? "Pix" : "", p.card ? "cartão" : "", p.cash ? "dinheiro" : ""].filter(Boolean);
    const text = ways.length
      ? `Aceitamos ${ways.join(", ")}. No cardápio você escolhe a forma de pagamento ao finalizar.${menu}`
      : `As formas de pagamento aparecem ao finalizar o pedido no cardápio.${menu}`;
    return { intent: "payment", handoff: false, optOut: false, text };
  }
  if (has(t, ["endereco", "onde fica", "retirada", "retirar", "buscar", "localizacao"])) {
    if (ctx.pickup?.enabled && ctx.pickup.address) {
      return { intent: "address", handoff: false, optOut: false, text: `Você pode retirar em: ${ctx.pickup.address}.${ctx.pickup.time ? ` Tempo estimado: ${ctx.pickup.time}.` : ""}${menu}` };
    }
    return { intent: "address", handoff: false, optOut: false, text: `Veja endereço e opções de retirada/entrega no cardápio:${menu}` };
  }
  if (has(t, ["oi", "ola", "bom dia", "boa tarde", "boa noite", "eai", "opa"])) {
    return {
      intent: "greeting", handoff: false, optOut: false,
      text: `Oi! Você está falando com ${name}. Posso ajudar com cardápio, horário, entrega, pagamento e status do pedido.${menu}\nSe preferir uma pessoa, responda "atendente".`,
    };
  }
  return {
    intent: "fallback", handoff: false, optOut: false,
    text: `Oi! Sou o atendimento automático de ${name}. Posso ajudar com cardápio, horário, entrega, pagamento e status do pedido.${menu}\nSe preferir uma pessoa, responda "atendente".`,
  };
}

export type OrderMessageInput = {
  storeName: string;
  code: string;
  customerName?: string;
  totalCents?: number;
  items?: { name: string; quantity: number }[];
  fulfillment?: string;
  trackingUrl?: string;
  menuUrl?: string;
};

const firstName = (n?: string) => String(n || "").trim().split(/\s+/)[0] || "";

export function customerOrderMessage(event: OrderEvent, o: OrderMessageInput): string {
  const hi = firstName(o.customerName) ? `Oi, ${firstName(o.customerName)}! ` : "Oi! ";
  const track = o.trackingUrl ? `\nAcompanhe: ${o.trackingUrl}` : "";
  switch (event) {
    case "created":
      return `${hi}Recebemos seu pedido #${o.code} em ${o.storeName}.${o.totalCents ? ` Total: ${brl(o.totalCents)}.` : ""}${track}`;
    case "preparando":
      return `${hi}Seu pedido #${o.code} entrou em preparo em ${o.storeName}.${track}`;
    case "saiu":
      return o.fulfillment === "retirada"
        ? `${hi}Seu pedido #${o.code} está pronto para retirar em ${o.storeName}.${track}`
        : `${hi}Seu pedido #${o.code} saiu para entrega. Daqui a pouco chega aí.${track}`;
    case "concluido":
      return `${hi}Pedido #${o.code} concluído. Obrigado pela preferência!${o.menuUrl ? `\nQuando quiser pedir de novo: ${o.menuUrl}` : ""}`;
    case "cancelado":
      return `${hi}Seu pedido #${o.code} em ${o.storeName} foi cancelado. Se precisar de ajuda, responda "atendente".`;
  }
}

export function merchantOrderMessage(o: OrderMessageInput): string {
  const items = (o.items || []).slice(0, 12).map((i) => `${i.quantity}x ${i.name}`).join(", ");
  return `Novo pedido #${o.code} em ${o.storeName}${o.customerName ? ` — ${o.customerName}` : ""}.${items ? `\nItens: ${items}` : ""}${o.totalCents ? `\nTotal: ${brl(o.totalCents)}` : ""}\nAbra o painel da Mypeddi para confirmar e preparar.`;
}

export function followUpMessage(ctx: StoreContext): string {
  return `Oi! Vi que você chamou ${ctx.storeName} e ainda não finalizou um pedido. Quer ver o cardápio e pedir pelo link?${ctx.menuUrl ? `\n${ctx.menuUrl}` : ""}\nSe não quiser receber este tipo de mensagem, responda "parar".`;
}

/**
 * Follow-up só dentro da janela de atendimento de 24h aberta pelo cliente,
 * uma única vez por conversa e nunca após opt-out/humano/pedido recente.
 */
export function shouldFollowUp(input: {
  lastInboundAt: number | null;
  now: number;
  delayMinutes: number;
  optedOut: boolean;
  handoff: boolean;
  alreadySent: boolean;
  hasRecentOrder: boolean;
}): boolean {
  if (input.lastInboundAt == null || input.optedOut || input.handoff || input.alreadySent || input.hasRecentOrder) return false;
  const ageMs = input.now - input.lastInboundAt;
  return ageMs >= input.delayMinutes * 60_000 && ageMs < 24 * 60 * 60_000;
}

/** Valida X-Hub-Signature-256 da Meta sobre o corpo bruto do webhook. */
export function verifyMetaSignature(rawBody: string, signatureHeader: string | null, appSecret: string): boolean {
  if (!signatureHeader?.startsWith("sha256=") || !appSecret) return false;
  const expected = createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex");
  const got = signatureHeader.slice("sha256=".length).trim().toLowerCase();
  if (got.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}
