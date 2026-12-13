/* eslint-disable @typescript-eslint/no-explicit-any */
/* Montadores (hambúrguer, açaí, marmita, poke, salada): o servidor recalcula o preço do que o cliente montou.
   Regra (igual ao app, public/app/montar.js): preço = preço do item + soma das opções escolhidas.
   Em cada etapa, as primeiras N escolhas são grátis ("grátis"), na ordem em que o cliente escolheu. */

export const MT_TIPOS = ["burger", "acai", "marmita", "poke", "salada", "pizza", "sushi"] as const;
const brl = (c: number) => "R$ " + (c / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export type MtSel = { k: string; e: number[][] };

export function precoMontado(s: any, p: any, sel: MtSel): { error: string } | { extra: number; ops: string[]; sel: MtSel } {
  const k = String(sel?.k || "");
  const M = s?.mt?.[k];
  if (!(MT_TIPOS as readonly string[]).includes(k) || (["sushi","pizza"].includes(k) && !s?.max) || !M?.on || p?.mt !== k || s?.tipo !== "comida") return { error: `O item ${p?.n || ""} não pode mais ser montado. Atualize a página.` };
  const etapas: any[] = Array.isArray(M.etapas) ? M.etapas : [];
  const pick: number[][] = Array.isArray(sel.e) ? sel.e : [];
  let extra = 0; const ops: string[] = []; const limpo: number[][] = [];
  for (let i = 0; i < etapas.length; i++) {
    const E = etapas[i] || {}; const L: any[] = Array.isArray(E.ops) ? E.ops : [];
    const raw = Array.isArray(pick[i]) ? pick[i] : [];
    const idx: number[] = [];
    const repeat = k === "sushi" && s.max && !M.classic && E.repeat === true;
    for (const n of raw) {
      if (!Number.isInteger(n) || !L[n] || L[n].off === true || (!repeat && idx.includes(n)))
        return { error: "Uma opção da montagem mudou. Confira o pedido." };
      idx.push(n);
    }
    const min = Math.max(0, Math.floor(Number(E.min) || 0)), max = Math.max(1, Math.floor(Number(E.max) || 1));
    if (idx.length < min) return { error: `Escolha ${min === 1 ? "uma opção" : min + " opções"} em “${E.n}” (${p.n}).` };
    if (idx.length > max) return { error: `Em “${E.n}” escolha no máximo ${max}.` };
    const free = Math.max(0, Math.floor(Number(E.free) || 0));
    const nomes: string[] = [];
    idx.forEach((n, j) => {
      const o = L[n]; const v = j < free ? 0 : Math.max(0, Math.round(Number(o.p) || 0));
      extra += v; nomes.push(o.n + (v ? " (+" + brl(v) + ")" : ""));
    });
    if (nomes.length) ops.push(E.n + ": " + nomes.join(", "));
    limpo.push(idx);
  }
  return { extra, ops, sel: { k, e: limpo } };
}
