import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

/**
 * Criptografia do token da Meta por loja (AES-256-GCM).
 * A chave vem só do ambiente do servidor: WHATSAPP_TOKEN_KEY.
 * Aceita 32 bytes em base64/hex ou uma frase longa (derivada com SHA-256).
 * Sem a variável, salvar/ler token falha de forma explícita — nunca cai
 * para texto puro.
 */
function key(): Buffer {
  const raw = process.env.WHATSAPP_TOKEN_KEY;
  if (!raw) throw new Error("Falta configurar WHATSAPP_TOKEN_KEY no servidor para guardar o token do WhatsApp.");
  if (/^[0-9a-fA-F]{64}$/.test(raw)) return Buffer.from(raw, "hex");
  const b64 = Buffer.from(raw, "base64");
  if (b64.length === 32) return b64;
  return createHash("sha256").update(raw).digest();
}

export const whatsappCryptoConfigured = () => !!process.env.WHATSAPP_TOKEN_KEY;

export function encryptWhatsappToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

export function decryptWhatsappToken(blob: string): string {
  const parts = blob.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") throw new Error("Token do WhatsApp em formato inválido.");
  const [, iv, tag, data] = parts.map((p, i) => (i === 0 ? p : Buffer.from(p, "base64url")));
  const decipher = createDecipheriv("aes-256-gcm", key(), iv as Buffer);
  decipher.setAuthTag(tag as Buffer);
  return Buffer.concat([decipher.update(data as Buffer), decipher.final()]).toString("utf8");
}
