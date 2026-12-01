/** Teste grátis de 18 dias e plano Essencial. */
export const TRIAL_DAYS = 18;
const DAY = 864e5;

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
/** Recursos do Essencial liberados? (pago, ou em atraso dentro da tolerância) */
export function essencial(row: any) { const s = planState(row).st; return s === "pago" || s === "atrasado"; }
/** A loja pode receber pedidos? (teste em andamento ou plano em dia) */
export function lojaAtiva(row: any) { return planState(row).st !== "expirado"; }
