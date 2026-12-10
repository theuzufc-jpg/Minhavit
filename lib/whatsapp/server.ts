/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { appUrl } from "@/lib/mp";
import { decryptWhatsappToken } from "./crypto";
import {
  buildAutoReply, customerOrderMessage, followUpMessage, merchantOrderMessage,
  normalizePhone, shouldFollowUp, type OrderEvent, type StoreContext,
} from "./rules";

/**
 * Automação de WhatsApp da Mypeddi (Cloud API oficial da Meta).
 *
 * Princípios:
 * - Desligada/sem conexão = comportamento atual preservado (tudo vira no-op).
 * - Pedido nunca quebra por falha do WhatsApp: mensagens vão para a outbox
 *   com idempotência (dedupe_key) e retry; o cron processa o que sobrar.
 * - Atendente padrão é por regras, sem custo de IA. Uma IA paga opcional
 *   pode ser ligada depois apenas no fallback de `buildAutoReply`.
 */

export type WhatsappSettings = {
  enabled: boolean;
  autoReply: boolean;
  orderNotifications: boolean;
  merchantNotifications: boolean;
  merchantPhone: string;
  followUpEnabled: boolean;
  followUpDelayMinutes: number;
  /** Nomes de templates aprovados na Meta por evento (opcional). */
  templates: Partial<Record<OrderEvent, string>>;
  templateLanguage: string;
};

export const DEFAULT_SETTINGS: WhatsappSettings = {
  enabled: true,
  autoReply: true,
  orderNotifications: true,
  merchantNotifications: true,
  merchantPhone: "",
  followUpEnabled: true,
  followUpDelayMinutes: 120,
  templates: {},
  templateLanguage: "pt_BR",
};

export function normalizeSettings(raw: any): WhatsappSettings {
  const s = raw && typeof raw === "object" ? raw : {};
  const bool = (v: any, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
  const templates: Record<string, string> = {};
  if (s.templates && typeof s.templates === "object") {
    for (const k of ["created", "preparando", "saiu", "concluido", "cancelado"]) {
      const v = String(s.templates[k] ?? "").trim().slice(0, 80);
      if (v) templates[k] = v;
    }
  }
  return {
    enabled: bool(s.enabled, DEFAULT_SETTINGS.enabled),
    autoReply: bool(s.autoReply, DEFAULT_SETTINGS.autoReply),
    orderNotifications: bool(s.orderNotifications, DEFAULT_SETTINGS.orderNotifications),
    merchantNotifications: bool(s.merchantNotifications, DEFAULT_SETTINGS.merchantNotifications),
    merchantPhone: normalizePhone(s.merchantPhone) || "",
    followUpEnabled: bool(s.followUpEnabled, DEFAULT_SETTINGS.followUpEnabled),
    followUpDelayMinutes: Math.max(15, Math.min(1200, Math.floor(Number(s.followUpDelayMinutes) || DEFAULT_SETTINGS.followUpDelayMinutes))),
    templates,
    templateLanguage: String(s.templateLanguage || "pt_BR").slice(0, 12),
  };
}

export function publicConnection(conn: any) {
  if (!conn) return null;
  return {
    connected: true,
    active: !!conn.active,
    phoneNumberId: conn.phone_number_id,
    wabaId: conn.waba_id || "",
    displayPhoneNumber: conn.display_phone_number || "",
    hasToken: !!conn.access_token_enc,
    settings: normalizeSettings(conn.settings),
    lastError: conn.last_error || null,
    lastVerifiedAt: conn.last_verified_at || null,
    updatedAt: conn.updated_at || null,
  };
}

async function getConnection(db: any, filter: { storeId?: number; phoneNumberId?: string }) {
  try {
    let q = db.from("whatsapp_connections").select("*");
    q = filter.storeId ? q.eq("store_id", filter.storeId) : q.eq("phone_number_id", filter.phoneNumberId);
    const { data, error } = await q.maybeSingle();
    if (error) return null; // migration ainda não aplicada etc.: automação fica desligada
    return data;
  } catch {
    return null;
  }
}

const DAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export function storeContext(row: any, lastOrder?: StoreContext["lastOrder"]): StoreContext {
  const cfg = row?.config && typeof row.config === "object" ? row.config : {};
  const local = cfg.entrega?.local || {};
  const retirada = cfg.entrega?.retirada || {};
  const h = cfg.horarios;
  const hoursText = h?.abre && h?.fecha
    ? `${Array.isArray(h.dias) && h.dias.length && h.dias.length < 7 ? h.dias.map((d: number) => DAYS[d]).filter(Boolean).join(", ") + " " : ""}das ${h.abre} às ${h.fecha}`
    : row?.hours_text || "";
  const fees = local.taxaModo === "fixa"
    ? [{ area: "entrega", feeCents: Number(local.fixa ?? local.bairros?.[0]?.taxa ?? row?.delivery_fee_cents ?? 0) || 0, time: local.tempo || "" }]
    : (Array.isArray(local.bairros) ? local.bairros : []).map((b: any) => ({
        area: String(b?.n || "bairro").slice(0, 60),
        feeCents: Number(b?.taxa ?? 0) || 0,
        time: String(b?.tempo || ""),
      }));
  return {
    storeName: String(cfg.nome || row?.name || "nossa loja"),
    menuUrl: row?.slug ? `${appUrl()}/loja/${row.slug}` : "",
    hoursText,
    prepTime: String(cfg.preparo || ""),
    delivery: {
      enabled: local.on !== undefined ? !!local.on : !!row?.allow_delivery,
      minCents: Number(local.minimo ?? row?.min_order_cents ?? 0) || 0,
      freeAboveCents: Number(local.gratisAcima ?? 0) || 0,
      fees,
    },
    pickup: {
      enabled: retirada.on !== undefined ? !!retirada.on : !!row?.allow_pickup,
      address: String(retirada.endereco || row?.address || ""),
      time: String(retirada.tempo || ""),
    },
    payment: {
      pix: true,
      card: !!(cfg.pag?.cartaoEntrega || cfg.receb?.modo === "mp" || row?.accept_card_on_delivery),
      cash: !!(cfg.pag?.dinheiro || row?.accept_cash),
    },
    lastOrder: lastOrder ?? null,
  };
}

async function lastOrderForPhone(db: any, storeId: number, phone: string) {
  const variants = [...new Set([phone, phone.replace(/^55/, "")])];
  const { data } = await db.from("orders")
    .select("id, code, status, total_cents, public_token, created_at")
    .eq("store_id", storeId).in("customer_phone", variants)
    .order("created_at", { ascending: false }).limit(1);
  const o = data?.[0];
  if (!o) return null;
  return {
    code: String(o.code), status: String(o.status), totalCents: Number(o.total_cents) || 0,
    trackingUrl: o.public_token ? `${appUrl()}/pedido/${o.public_token}` : "",
    createdAt: o.created_at,
  };
}

type EnqueueInput = {
  storeId: number;
  connectionId: number;
  conversationId?: number | null;
  orderId?: number | null;
  kind: string;
  dedupeKey: string;
  recipientPhone: string;
  payload: Record<string, unknown>;
  delayMinutes?: number;
};

async function enqueue(db: any, input: EnqueueInput): Promise<boolean> {
  const { error } = await db.from("whatsapp_outbox").insert({
    store_id: input.storeId,
    connection_id: input.connectionId,
    conversation_id: input.conversationId ?? null,
    order_id: input.orderId ?? null,
    kind: input.kind,
    dedupe_key: input.dedupeKey,
    recipient_phone: input.recipientPhone,
    payload: input.payload,
    next_attempt_at: new Date(Date.now() + (input.delayMinutes || 0) * 60_000).toISOString(),
  });
  if (!error) return true;
  if (error.code === "23505") return false; // já enfileirado (idempotência)
  throw error;
}

function orderInput(row: any, order: any) {
  const doc = order?.doc || {};
  const items = (Array.isArray(order?.items) ? order.items : [])
    .map((i: any) => ({ name: String(i.name || i.n || "item"), quantity: Number(i.quantity || i.qtd || 1) }));
  return {
    storeName: String(row?.config?.nome || row?.name || "loja"),
    code: String(doc.dn && doc.numDia ? String(doc.dn).padStart(4, "0") : order?.code || order?.id || ""),
    customerName: String(order?.customer_name || doc.cliente?.n || ""),
    totalCents: Number(order?.total_cents ?? doc.total ?? 0) || 0,
    items,
    fulfillment: String(order?.fulfillment || doc.entrega?.tipo || ""),
    trackingUrl: order?.public_token ? `${appUrl()}/pedido/${order.public_token}` : "",
    menuUrl: row?.slug ? `${appUrl()}/loja/${row.slug}` : "",
  };
}

/**
 * Enfileira avisos de um evento do pedido (cliente + lojista).
 * Nunca lança: falha de WhatsApp não pode quebrar o pedido.
 */
export async function enqueueOrderEvent(db: any, order: any, event: OrderEvent): Promise<{ queued: number }> {
  try {
    if (!order?.store_id || !order?.id) return { queued: 0 };
    const conn = await getConnection(db, { storeId: order.store_id });
    if (!conn?.active || !conn.access_token_enc) return { queued: 0 };
    const settings = normalizeSettings(conn.settings);
    if (!settings.enabled) return { queued: 0 };
    const { data: row } = await db.from("stores").select("*").eq("id", order.store_id).maybeSingle();
    if (!row) return { queued: 0 };
    const input = orderInput(row, order);
    let queued = 0;

    const customerPhone = normalizePhone(order.customer_phone || order.doc?.cliente?.tel);
    if (settings.orderNotifications && customerPhone) {
      const template = settings.templates[event];
      const payload = template
        ? {
            type: "template", name: template, language: settings.templateLanguage,
            // Ordem dos parâmetros documentada em docs/whatsapp-automacao.md
            params: [input.customerName.split(/\s+/)[0] || "cliente", input.code, input.storeName],
            fallbackText: customerOrderMessage(event, input),
          }
        : { type: "text", text: customerOrderMessage(event, input) };
      if (await enqueue(db, {
        storeId: order.store_id, connectionId: conn.id, orderId: order.id,
        kind: `order_${event}`, dedupeKey: `order:${order.id}:${event}:customer`,
        recipientPhone: customerPhone, payload,
      })) queued++;
      // Cliente pediu: cancela follow-up pendente dele.
      await db.from("whatsapp_outbox").update({ status: "cancelled", updated_at: new Date().toISOString() })
        .eq("store_id", order.store_id).eq("recipient_phone", customerPhone)
        .eq("kind", "followup").eq("status", "pending");
    }

    if (event === "created" && settings.merchantNotifications) {
      const merchantPhone = settings.merchantPhone || normalizePhone(row.whatsapp || row.config?.whatsapp);
      const display = normalizePhone(conn.display_phone_number);
      if (merchantPhone && merchantPhone !== display) {
        if (await enqueue(db, {
          storeId: order.store_id, connectionId: conn.id, orderId: order.id,
          kind: "order_created_merchant", dedupeKey: `order:${order.id}:created:merchant`,
          recipientPhone: merchantPhone,
          payload: { type: "text", text: merchantOrderMessage(input) },
        })) queued++;
      }
    }

    if (queued) await processOutbox(db, { limit: 10 }).catch(() => undefined);
    return { queued };
  } catch (e) {
    console.error("whatsapp enqueueOrderEvent", e);
    return { queued: 0 };
  }
}

async function sendViaMeta(conn: any, recipient: string, payload: any): Promise<string> {
  const token = decryptWhatsappToken(conn.access_token_enc);
  const version = process.env.WHATSAPP_GRAPH_VERSION || "v22.0";
  const body: any = { messaging_product: "whatsapp", recipient_type: "individual", to: recipient };
  if (payload?.type === "template" && payload.name) {
    body.type = "template";
    body.template = {
      name: payload.name,
      language: { code: payload.language || "pt_BR" },
      components: Array.isArray(payload.params) && payload.params.length
        ? [{ type: "body", parameters: payload.params.map((p: unknown) => ({ type: "text", text: String(p).slice(0, 120) })) }]
        : [],
    };
  } else {
    body.type = "text";
    body.text = { preview_url: true, body: String(payload?.text || payload?.fallbackText || "").slice(0, 4000) };
  }
  const r = await fetch(`https://graph.facebook.com/${version}/${conn.phone_number_id}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Meta WhatsApp: ${j?.error?.message || r.status}`);
  return String(j?.messages?.[0]?.id || "");
}

const BACKOFF_MIN = [1, 5, 15, 60, 240];

/** Processa a outbox (chamado após enfileirar e pelo cron protegido). */
export async function processOutbox(db: any, opts: { limit?: number } = {}) {
  const limit = Math.max(1, Math.min(100, opts.limit || 25));
  const nowIso = new Date().toISOString();
  // Destrava itens presos em "processing" por uma execução que morreu.
  await db.from("whatsapp_outbox")
    .update({ status: "pending", locked_at: null, updated_at: nowIso })
    .eq("status", "processing").lt("locked_at", new Date(Date.now() - 10 * 60_000).toISOString());

  const { data: due } = await db.from("whatsapp_outbox").select("*")
    .eq("status", "pending").lte("next_attempt_at", nowIso)
    .order("next_attempt_at", { ascending: true }).limit(limit);

  let sent = 0, failed = 0, cancelled = 0;
  for (const item of due ?? []) {
    const { data: claimed } = await db.from("whatsapp_outbox")
      .update({ status: "processing", locked_at: new Date().toISOString(), attempts: (item.attempts || 0) + 1, updated_at: new Date().toISOString() })
      .eq("id", item.id).eq("status", "pending").select("*").maybeSingle();
    if (!claimed) continue;

    try {
      const { data: conn } = await db.from("whatsapp_connections").select("*").eq("id", item.connection_id).maybeSingle();
      if (!conn?.active || !conn.access_token_enc) throw new Error("Conexão de WhatsApp inativa ou sem token.");

      let conversation: any = null;
      if (item.conversation_id) {
        const { data } = await db.from("whatsapp_conversations").select("*").eq("id", item.conversation_id).maybeSingle();
        conversation = data;
      }
      if (item.kind === "followup") {
        const lastOrder = await lastOrderForPhone(db, item.store_id, item.recipient_phone);
        const recentOrder = !!lastOrder && Date.now() - Date.parse(lastOrder.createdAt) < 24 * 60 * 60_000;
        const ok = conversation && shouldFollowUp({
          lastInboundAt: conversation.last_inbound_at ? Date.parse(conversation.last_inbound_at) : null,
          now: Date.now(),
          delayMinutes: 0,
          optedOut: conversation.state === "opted_out",
          handoff: conversation.state === "human",
          alreadySent: !!conversation.followup_sent_at,
          hasRecentOrder: recentOrder,
        });
        if (!ok) {
          await db.from("whatsapp_outbox").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", item.id);
          cancelled++;
          continue;
        }
      }
      if ((item.kind === "auto_reply" || item.kind === "followup") && conversation?.state === "opted_out") {
        await db.from("whatsapp_outbox").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", item.id);
        cancelled++;
        continue;
      }

      const waId = await sendViaMeta(conn, item.recipient_phone, item.payload);
      await db.from("whatsapp_outbox").update({
        status: "sent", sent_at: new Date().toISOString(), wa_message_id: waId || null,
        last_error: null, updated_at: new Date().toISOString(),
      }).eq("id", item.id);
      await db.from("whatsapp_messages").insert({
        store_id: item.store_id, conversation_id: item.conversation_id,
        direction: "outbound", wa_message_id: waId || null,
        message_type: item.payload?.type || "text",
        body: item.payload?.text || item.payload?.fallbackText || item.payload?.name || "",
        status: "sent", payload: { kind: item.kind, orderId: item.order_id },
      }).then(() => undefined, () => undefined);
      if (item.conversation_id) {
        await db.from("whatsapp_conversations").update({
          last_outbound_at: new Date().toISOString(),
          ...(item.kind === "followup" ? { followup_sent_at: new Date().toISOString() } : {}),
          updated_at: new Date().toISOString(),
        }).eq("id", item.conversation_id);
      }
      await db.from("whatsapp_connections").update({ last_error: null, last_verified_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", conn.id);
      sent++;
    } catch (e) {
      const attempts = (item.attempts || 0) + 1;
      const msg = String(e instanceof Error ? e.message : e).slice(0, 500);
      const dead = attempts >= (item.max_attempts || 5);
      await db.from("whatsapp_outbox").update({
        status: dead ? "failed" : "pending",
        locked_at: null,
        next_attempt_at: new Date(Date.now() + (BACKOFF_MIN[Math.min(attempts - 1, BACKOFF_MIN.length - 1)] || 60) * 60_000).toISOString(),
        last_error: msg, updated_at: new Date().toISOString(),
      }).eq("id", item.id);
      await db.from("whatsapp_connections").update({ last_error: msg, updated_at: new Date().toISOString() }).eq("id", item.connection_id);
      failed++;
    }
  }
  return { sent, failed, cancelled, processed: (due ?? []).length };
}

async function upsertConversation(db: any, conn: any, phone: string, name: string) {
  const { data: existing } = await db.from("whatsapp_conversations").select("*")
    .eq("store_id", conn.store_id).eq("customer_phone", phone).maybeSingle();
  if (existing) return existing;
  const { data, error } = await db.from("whatsapp_conversations").insert({
    store_id: conn.store_id, connection_id: conn.id, customer_phone: phone,
    customer_name: name || null,
  }).select("*").single();
  if (error) {
    const { data: again } = await db.from("whatsapp_conversations").select("*")
      .eq("store_id", conn.store_id).eq("customer_phone", phone).maybeSingle();
    if (again) return again;
    throw error;
  }
  return data;
}

function inboundText(msg: any): string {
  if (msg?.type === "text") return String(msg.text?.body || "");
  if (msg?.type === "button") return String(msg.button?.text || "");
  if (msg?.type === "interactive") return String(msg.interactive?.button_reply?.title || msg.interactive?.list_reply?.title || "");
  return "";
}

/** Processa um `value` do webhook da Meta (mensagens recebidas). */
export async function handleInboundValue(db: any, value: any) {
  const phoneNumberId = String(value?.metadata?.phone_number_id || "");
  if (!phoneNumberId || !Array.isArray(value?.messages)) return { handled: 0 };
  const conn = await getConnection(db, { phoneNumberId });
  if (!conn?.active) return { handled: 0 };
  const settings = normalizeSettings(conn.settings);
  const { data: row } = await db.from("stores").select("*").eq("id", conn.store_id).maybeSingle();
  if (!row) return { handled: 0 };
  const contactName = String(value.contacts?.[0]?.profile?.name || "");
  let handled = 0;

  for (const msg of value.messages) {
    const phone = normalizePhone(msg.from);
    if (!phone) continue;
    const text = inboundText(msg);
    const conversation = await upsertConversation(db, conn, phone, contactName);
    const { error: insertError } = await db.from("whatsapp_messages").insert({
      store_id: conn.store_id, conversation_id: conversation.id,
      direction: "inbound", wa_message_id: String(msg.id || "") || null,
      message_type: String(msg.type || "text"), body: text || null,
      status: "received", payload: { timestamp: msg.timestamp || null },
    });
    if (insertError) continue; // duplicado (reenvio da Meta) ou erro: não responde de novo
    handled++;

    const nowIso = new Date().toISOString();
    // Nova mensagem do cliente cancela follow-up antigo; um novo é agendado abaixo.
    await db.from("whatsapp_outbox").update({ status: "cancelled", updated_at: nowIso })
      .eq("conversation_id", conversation.id).eq("kind", "followup").eq("status", "pending");

    if (!settings.enabled || !text) {
      await db.from("whatsapp_conversations").update({ last_inbound_at: nowIso, updated_at: nowIso }).eq("id", conversation.id);
      continue;
    }

    const lower = text.trim().toLowerCase();
    let state = conversation.state;
    if (state === "opted_out" && ["voltar", "quero receber", "ativar"].includes(lower)) state = "bot";

    const lastOrder = await lastOrderForPhone(db, conn.store_id, phone);
    const ctx = storeContext(row, lastOrder);
    const reply = buildAutoReply(text, ctx);

    if (reply.optOut) state = "opted_out";
    else if (reply.handoff) state = "human";

    await db.from("whatsapp_conversations").update({
      state,
      customer_name: contactName || conversation.customer_name,
      last_inbound_at: nowIso,
      opted_out_at: state === "opted_out" ? nowIso : null,
      human_since: state === "human" ? (conversation.human_since || nowIso) : null,
      // Nova conversa reabre a chance de um follow-up único.
      followup_sent_at: null,
      updated_at: nowIso,
    }).eq("id", conversation.id);

    if (settings.autoReply && (conversation.state === "bot" || reply.optOut || (conversation.state === "opted_out" && state === "bot"))) {
      await enqueue(db, {
        storeId: conn.store_id, connectionId: conn.id, conversationId: conversation.id,
        kind: "auto_reply", dedupeKey: `reply:${msg.id}`,
        recipientPhone: phone, payload: { type: "text", text: reply.text },
      }).catch(() => false);
    }
    if (reply.handoff) {
      const merchantPhone = settings.merchantPhone || normalizePhone(row.whatsapp || row.config?.whatsapp);
      const display = normalizePhone(conn.display_phone_number);
      if (merchantPhone && merchantPhone !== display && merchantPhone !== phone) {
        await enqueue(db, {
          storeId: conn.store_id, connectionId: conn.id, conversationId: conversation.id,
          kind: "human_handoff", dedupeKey: `handoff:${msg.id}`,
          recipientPhone: merchantPhone,
          payload: { type: "text", text: `Cliente ${contactName || phone} pediu atendimento humano no WhatsApp de ${ctx.storeName}: "${text.slice(0, 200)}"` },
        }).catch(() => false);
      }
    }

    if (settings.followUpEnabled && state === "bot") {
      await enqueue(db, {
        storeId: conn.store_id, connectionId: conn.id, conversationId: conversation.id,
        kind: "followup", dedupeKey: `followup:${conversation.id}:${msg.id}`,
        recipientPhone: phone,
        payload: { type: "text", text: followUpMessage(ctx) },
        delayMinutes: settings.followUpDelayMinutes,
      }).catch(() => false);
    }
  }

  if (handled) await processOutbox(db, { limit: 10 }).catch(() => undefined);
  return { handled };
}

/** Atualiza status de entrega/leitura vindos do webhook. */
export async function handleStatuses(db: any, value: any) {
  if (!Array.isArray(value?.statuses)) return { handled: 0 };
  let handled = 0;
  for (const st of value.statuses) {
    const waId = String(st.id || "");
    const status = String(st.status || "");
    if (!waId || !status) continue;
    await db.from("whatsapp_messages").update({ status }).eq("wa_message_id", waId);
    await db.from("whatsapp_outbox").update({ status: status === "failed" ? "failed" : "sent", updated_at: new Date().toISOString() })
      .eq("wa_message_id", waId).eq("status", "sent");
    handled++;
  }
  return { handled };
}
