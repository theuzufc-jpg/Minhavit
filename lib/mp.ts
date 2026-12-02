import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

export const MP_API = "https://api.mercadopago.com";
export const FEE_CENTS = 49;           // taxa MINHAVIT por pedido online
export const FEE_MIN_ORDER = 2000;     // só em pedidos a partir de R$ 20
export const PLAN_PRICES: Record<string, number> = { essencial: 3900, profissional: 3900 };
export const PLAN_PRICES_YEAR: Record<string, number> = { essencial: 39000, profissional: 39000 };

export const mpConfigured = () => !!(process.env.MP_CLIENT_ID && process.env.MP_CLIENT_SECRET);
export const platformConfigured = () => !!process.env.MP_PLATFORM_ACCESS_TOKEN;
export const appUrl = () => (process.env.APP_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, "");
// A URL cadastrada no aplicativo Mercado Pago precisa ser estática e idêntica nos dois passos do OAuth.
export const mpRedirectUri = () => process.env.MP_OAUTH_REDIRECT_URI || `${appUrl()}/api/mp/callback`;

const key = () => createHash("sha256").update(process.env.MP_TOKEN_KEY ?? `minhavit:${process.env.MP_CLIENT_SECRET ?? ""}`).digest();
export function enc(text: string) {
  const iv = randomBytes(12); const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}
export function dec(blob: string) {
  const [iv, tag, data] = blob.split(".").map((s) => Buffer.from(s, "base64url"));
  const d = createDecipheriv("aes-256-gcm", key(), iv); d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}

export async function mpFetch(path: string, token: string, init?: { method?: string; body?: unknown; idem?: string }) {
  const r = await fetch(`${MP_API}${path}`, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init?.idem ? { "X-Idempotency-Key": init.idem } : {}) },
    body: init?.body ? JSON.stringify(init.body) : undefined, cache: "no-store",
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Mercado Pago: ${j?.message ?? r.status}`);
  return j;
}

export function oauthUrl(state: string) {
  const u = new URL("https://auth.mercadopago.com/authorization");
  u.searchParams.set("client_id", process.env.MP_CLIENT_ID!); u.searchParams.set("response_type", "code");
  u.searchParams.set("platform_id", "mp"); u.searchParams.set("state", state); u.searchParams.set("redirect_uri", mpRedirectUri());
  return u.toString();
}

export async function oauthToken(params: Record<string, string>) {
  const r = await fetch(`${MP_API}/oauth/token`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: process.env.MP_CLIENT_ID, client_secret: process.env.MP_CLIENT_SECRET, ...params }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.message ?? "Falha ao conectar o Mercado Pago");
  return j as { access_token: string; refresh_token: string; user_id: number; expires_in: number };
}

/** Token do lojista, renovando quando estiver perto de vencer. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function sellerToken(db: any, store: any): Promise<string> {
  if (!store.mp_access_token_enc) throw new Error("Mercado Pago não conectado");
  const exp = store.mp_token_expires_at ? new Date(store.mp_token_expires_at).getTime() : 0;
  if (exp - Date.now() > 7 * 86400000 || !store.mp_refresh_token_enc) return dec(store.mp_access_token_enc);
  const t = await oauthToken({ grant_type: "refresh_token", refresh_token: dec(store.mp_refresh_token_enc) });
  await db.from("stores").update({ mp_access_token_enc: enc(t.access_token), mp_refresh_token_enc: enc(t.refresh_token), mp_token_expires_at: new Date(Date.now() + t.expires_in * 1000).toISOString() }).eq("id", store.id);
  return t.access_token;
}

export const feeFor = (store: { fee_accepted_at: string | null }, totalCents: number) => (store.fee_accepted_at && totalCents >= FEE_MIN_ORDER ? FEE_CENTS : 0);
