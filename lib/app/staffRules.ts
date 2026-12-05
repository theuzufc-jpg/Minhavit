export const staffRoles = ["cozinha", "garcom", "caixa", "gerente"] as const;
export type StaffRole = (typeof staffRoles)[number];
export const staffRoleName: Record<StaffRole, string> = {cozinha:"Cozinha",garcom:"Garçom",caixa:"Caixa",gerente:"Gerente"};
export function tableNumber(value: unknown) {
  const s = typeof value === "number" || typeof value === "string" ? String(value).trim() : "";
  return /^0*[1-9][0-9]?$/.test(s) ? Number(s) : null;
}
export function tableOptions(config: {rec?: {mesa?: {qtd?: unknown}}} | null | undefined) {
  const count=tableNumber(config?.rec?.mesa?.qtd) || 0;
  return Array.from({length:count},(_,i)=>i+1);
}
export function allowedTables(config: Parameters<typeof tableOptions>[0], assigned: unknown) {
  return tableOptions(config).filter(n => Array.isArray(assigned) && assigned.includes(n));
}
export function canAdvance(role: string, next: number, isTable: boolean) {
  if (role==="caixa") return false;
  if (role==="garcom") return isTable && next===4;
  if (role==="cozinha") return next===2 || next===3;
  return role==="gerente" && (next===2 || next===3 || (isTable && next===4));
}
