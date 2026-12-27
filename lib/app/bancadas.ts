import { configEssencial } from "./plano";
/* eslint-disable @typescript-eslint/no-explicit-any */
export const TIPOS_BANCADA = ["burger", "pizza", "sushi"] as const;
const fronts = {
  burger: { name: "Monte seu hambúrguer", img: "/apresentacao/duplo.webp" },
  pizza: { name: "Monte sua pizza", img: "/midia-demonstracao/1262851ac031a1d5f5434e47.webp" },
  sushi: { name: "Monte seu combinado", img: "/montadores/sushi/img/a0.webp" },
};
export const isBancadaId = (v: unknown) => typeof v === "string" && /^mx-builder-(burger|pizza|sushi)$/.test(v);
export function modeloBancada(s: any, k: string) {
  if (!configEssencial(s) || s.tipo !== "comida" || !(TIPOS_BANCADA as readonly string[]).includes(k)) return null;
  const M = s.bancadas?.[k] ?? s.mt?.[k];
  return M?.on === true && M.bancada === true && M.classic !== true && Array.isArray(M.etapas) && M.etapas.length ? M : null;
}
export function produtoBancada(s: any, id: unknown) {
  if (!isBancadaId(id)) return null;
  const k = (id as string).slice(11) as keyof typeof fronts;
  const M = modeloBancada(s, k);
  return M ? { id, mt: k, n: fronts[k].name, img: fronts[k].img, preco: Math.max(0, Math.min(100000000, Math.round(Number(M.bancadaBase) || 0))), ativo: true } : null;
}
/** O checkbox antigo serve só para a montagem simples de um produto. */
export function modeloProduto(s: any, p: any) {
  if (isBancadaId(p?.id)) return modeloBancada(s, p?.mt);
  const M = s?.mt?.[p?.mt];
  if (p?.mtSimples === true) {
    if (M?.bancada === true) {
      const etapas = M.simples?.etapas ?? M.bancadaBackup?.etapas;
      return Array.isArray(etapas) && etapas.length ? { on: M.on, classic: true, etapas } : null;
    }
    return M ? { ...M, classic: true } : null;
  }
  return M;
}
