/** Teste grátis, Essencial e Max. Todos os valores em centavos. */
export const TRIAL_DAYS = 18;
const DAY = 864e5;
export const PLAN_PRICES = { essencial: 7990, max: 12990 } as const;
export const formatPlanPrice = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
export const PLAN_PRICES_YEAR = { essencial: PLAN_PRICES.essencial * 10, max: PLAN_PRICES.max * 10 } as const;
export type Tier = keyof typeof PLAN_PRICES;
// O enum plan_tier e a RPC transacional já possuem um nível superior.
export const dbTier = (tier: Tier) => tier === "max" ? "profissional" : "essencial";
export const tierName = (tier: Tier) => tier === "max" ? "Max" : "Essencial";

export type PlanState = { st: "pago" | "atrasado" | "teste" | "expirado"; testeFim: number; venc: number; inicio: number };

export function planState(row: any): PlanState {
  const inicio = Date.parse(row?.created_at ?? "") || Number(row?.config?.criadoEm) || Date.now();
  const testeFim = inicio + TRIAL_DAYS * DAY;
  const venc = row?.plan_paid_until ? new Date(row.plan_paid_until).getTime() : 0;
  const now = Date.now();
  if (row?.plan && row.plan !== "gratis" && venc > now) return { st: "pago", testeFim, venc, inicio };
  if (row?.plan && row.plan !== "gratis" && venc + 3 * DAY > now) return { st: "atrasado", testeFim, venc, inicio };
  if (now < testeFim) return { st: "teste", testeFim, venc, inicio };
  return { st: "expirado", testeFim, venc, inicio };
}
/** Assinatura paga ou em atraso dentro da tolerância (não inclui teste). */
export function essencial(row: any) { const s = planState(row).st; return s === "pago" || s === "atrasado"; }
// Nunca ler a escolha de plano da configuração enviada pelo lojista.
export function max(row: any) { return row?.plan === "profissional" && essencial(row); }
/** Os recursos do Essencial também estão disponíveis durante o teste ativo. */
export function recursosEssencial(row: any) { return !!row && planState(row).st !== "expirado"; }
/** Configuração normalizada no servidor (inclui compatibilidade com demos antigas). */
export function configEssencial(cfg: any) {
  return cfg?.recursosEssencial ?? (cfg?.plano === "Essencial" || cfg?.plano === "Max" || cfg?.max === true);
}
/** A loja pode receber pedidos? (teste em andamento ou plano em dia) */
export function lojaAtiva(row: any) { return planState(row).st !== "expirado"; }
