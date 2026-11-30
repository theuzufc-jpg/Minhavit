/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { timingSafeEqual } from "crypto";

/** A loja tem o plano pago em dia (com 3 dias de tolerância)? */
export function planoPago(row: any) {
  if (!row || row.plan === "gratis") return false;
  const ate = row.plan_paid_until ? new Date(row.plan_paid_until).getTime() : 0;
  return ate + 3 * 864e5 > Date.now();
}

export type Drv = { id: string; nome: string; tel?: string; token: string; ativo?: boolean; criado?: string };
/** Entregadores da loja (o link antigo vira o entregador "d0"). */
export function drvList(cfg: any): Drv[] {
  const D = cfg?.drv || {};
  const l: Drv[] = Array.isArray(D.list) ? D.list.slice() : [];
  if (D.token && !l.some((x) => x.token === D.token)) l.unshift({ id: "d0", nome: "Entregador", token: D.token, ativo: true, criado: D.criado });
  return l;
}
export function findDriver(row: any, k: string | null): Drv | null {
  if (!k) return null;
  for (const d of drvList(row?.config)) {
    if (d.ativo === false || !d.token || d.token.length !== k.length) continue;
    if (timingSafeEqual(Buffer.from(d.token), Buffer.from(k))) return d;
  }
  return null;
}
export function tokenOk(row: any, k: string | null) { return !!findDriver(row, k); }
/** Quanto o entregador ganha por entrega: a taxa de entrega ou um valor fixo. */
export function ganho(cfg: any, frete: number) { const P = cfg?.drv?.pago || {}; return P.modo === "fixo" ? Number(P.v) || 0 : frete || 0; }

type T = { n: string; dc: string; hd: string; bg: string; sf: string; tx: string; mt: string; ln: string; dark?: boolean };
export const DRV_THEMES: Record<string, T> = {
  padrao: { n: "Padrão MINHAVIT", dc: "#1D4ED8", hd: "#0B1B4D", bg: "#F3F6FD", sf: "#FFFFFF", tx: "#0B1020", mt: "#5B6478", ln: "#E3E8F3" },
  verde: { n: "Verde Turbo", dc: "#0E9F6E", hd: "#0B1020", bg: "#F4F6FB", sf: "#FFFFFF", tx: "#0B1020", mt: "#5B6478", ln: "#E3E7F0" },
  noite: { n: "Noite Neon", dc: "#22D3EE", hd: "#000000", bg: "#0B1020", sf: "#141A2E", tx: "#E8ECF7", mt: "#8A93A8", ln: "#263052", dark: true },
  brasa: { n: "Brasa", dc: "#E11D48", hd: "#1A0B0F", bg: "#FFF5F6", sf: "#FFFFFF", tx: "#1A0B0F", mt: "#6B5257", ln: "#F3DDE1" },
  lima: { n: "Lima", dc: "#B8F33A", hd: "#0B0B0B", bg: "#F4F5F0", sf: "#FFFFFF", tx: "#0B0B0B", mt: "#5D6152", ln: "#E4E7DA" },
  laranja: { n: "Express", dc: "#F97316", hd: "#111111", bg: "#FFF7F0", sf: "#FFFFFF", tx: "#111111", mt: "#6B5A4D", ln: "#F3E3D6" },
  roxo: { n: "Açaí", dc: "#7C3AED", hd: "#1E0B3B", bg: "#F7F3FF", sf: "#FFFFFF", tx: "#1E0B3B", mt: "#62577A", ln: "#E7DFF7" },
  rosa: { n: "Rosa Doce", dc: "#EC4899", hd: "#3B0A24", bg: "#FFF5FA", sf: "#FFFFFF", tx: "#3B0A24", mt: "#7A5468", ln: "#F7DCEA" },
  grafite: { n: "Grafite Premium", dc: "#D4AF37", hd: "#0A0A0A", bg: "#121212", sf: "#1C1C1C", tx: "#F2EEE3", mt: "#9C978A", ln: "#2E2E2E", dark: true },
  oceano: { n: "Oceano", dc: "#0891B2", hd: "#082F3A", bg: "#F0FAFC", sf: "#FFFFFF", tx: "#082F3A", mt: "#4F6E77", ln: "#D6EDF2" },
};
const lum = (h: string) => { const n = parseInt(h.replace("#", "").slice(0, 6), 16); if (isNaN(n)) return 1; return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

/** Cores do app do entregador da loja (modelo escolhido ou as cores da própria loja). */
export function drvTheme(cfg: any): T & { on: string } {
  const k = cfg?.drvTheme;
  let t: T;
  if (k === "loja" && cfg?.pal?.p) {
    const P = cfg.pal, dark = lum(P.bg || "#fff") < 0.3;
    t = dark ? { n: "Cores da loja", dc: P.p, hd: "#000000", bg: P.bg, sf: `color-mix(in srgb, ${P.bg} 85%, #fff)`, tx: P.tx, mt: `color-mix(in srgb, ${P.tx} 60%, transparent)`, ln: `color-mix(in srgb, ${P.tx} 18%, transparent)`, dark: true }
      : { n: "Cores da loja", dc: P.p, hd: P.tx || "#0B1020", bg: `color-mix(in srgb, ${P.p} 6%, #fff)`, sf: "#FFFFFF", tx: "#0B1020", mt: "#5B6478", ln: "#E3E7F0" };
  } else t = DRV_THEMES[k] ?? DRV_THEMES.padrao;
  return { ...t, on: lum(t.dc) > 0.6 ? "#0B0B0B" : "#FFFFFF" };
}
