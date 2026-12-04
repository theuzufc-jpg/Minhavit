/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { createPrivateKey, sign } from "crypto";

/** Aviso no celular do lojista (Web Push sem conteúdo: o celular mostra "Novo pedido"). */
export const vapidPublic = () => process.env.VAPID_PUBLIC || "";

function jwt(aud: string) {
  const pub = Buffer.from(vapidPublic(), "base64url");
  const key = createPrivateKey({ key: { kty: "EC", crv: "P-256", x: pub.subarray(1, 33).toString("base64url"), y: pub.subarray(33, 65).toString("base64url"), d: process.env.VAPID_PRIVATE || "" }, format: "jwk" });
  const b = (o: any) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const data = b({ typ: "JWT", alg: "ES256" }) + "." + b({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:contato@minhavit.app" });
  return data + "." + sign("sha256", Buffer.from(data), { key, dsaEncoding: "ieee-p1363" }).toString("base64url");
}

/** Envia um Web Push e distingue aceite, falha temporária e inscrição expirada. */
export async function pushOne(s: any): Promise<{ delivered: boolean; expired: boolean; reason?: string }> {
  if (!process.env.VAPID_PRIVATE || !vapidPublic()) return { delivered: false, expired: false, reason: "Servidor de notificações sem configuração." };
  try {
    const u = new URL(s.endpoint);
    if (u.protocol !== "https:") return { delivered: false, expired: true, reason: "Endereço do aparelho inválido." };
    const r = await fetch(s.endpoint, { method: "POST", headers: { TTL: "900", Urgency: "high", "Content-Length": "0", Authorization: `vapid t=${jwt(u.origin)}, k=${vapidPublic()}` }, signal: AbortSignal.timeout(6000) });
    if (r.ok) return { delivered: true, expired: false };
    if (r.status === 404 || r.status === 410) return { delivered: false, expired: true, reason: "A inscrição deste aparelho expirou. Ligue os avisos novamente." };
    return { delivered: false, expired: false, reason: `O serviço de notificações recusou o envio (${r.status}).` };
  } catch (e) {
    console.error("Falha ao enviar Web Push", e);
    return { delivered: false, expired: false, reason: "Não foi possível alcançar o serviço de notificações. Tente novamente." };
  }
}

/** Manda o aviso para todos os aparelhos da loja; devolve os que ainda valem. */
export async function pushAll(subs: any[]): Promise<any[]> {
  if (!subs?.length) return [];
  const keep: any[] = [];
  await Promise.all(subs.map(async (s) => {
    const result = await pushOne(s);
    if (!result.expired) keep.push(s);
    if (!result.delivered) console.warn("Aviso de pedido não entregue:", result.reason);
  }));
  return keep;
}
