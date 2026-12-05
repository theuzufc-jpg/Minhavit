"use client";
import { browserDb } from "./supabase-browser";

export async function api<T = unknown>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const r = await fetch(path, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined, cache: "no-store",
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { window.location.href = "/entrar"; throw new Error("Faça login"); }
  if (!r.ok) throw new Error((j as { error?: string }).error ?? "Algo deu errado. Tente de novo.");
  return j as T;
}

/** Diminui a foto no celular antes de enviar (máx. 1400px, JPG). */
async function shrink(file: File, max = 1400): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Escolha uma foto.");
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise((res) => c.toBlob((b) => res(b ?? file), "image/jpeg", 0.85));
}

export async function uploadImage(file: File, max?: number): Promise<string> {
  const blob = await shrink(file, max);
  const { path, token, url } = await api<{ path: string; token: string; url: string }>("/api/painel/upload", { body: { contentType: "image/jpeg" } });
  const { error } = await browserDb().storage.from("public").uploadToSignedUrl(path, token, blob, { contentType: "image/jpeg" });
  if (error) throw new Error("Não deu para enviar a foto.");
  return url;
}

export const toCents = (v: string) => Math.round(Number(String(v).replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")) * 100) || 0;
export const centsToInput = (c: number | null | undefined) => (c ? (c / 100).toFixed(2).replace(".", ",") : "");

/** Entrada monetária em centavos: 2790 digitado vira 27,90. */
export function maskBrlInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);
  return digits ? (Number(digits) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";
}
