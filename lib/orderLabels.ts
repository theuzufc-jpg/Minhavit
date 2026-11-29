export type Order = {
  id: number; code: string; public_token: string; customer_name: string; customer_phone: string; fulfillment: string; address: string | null;
  notes: string | null; items: { productId: number; name: string; priceCents: number; quantity: number }[]; subtotal_cents: number;
  delivery_fee_cents: number; discount_cents: number; total_cents: number; change_for_cents: number | null; pay_method: string; pay_status: string;
  status: string; proof_url: string | null; proofViewUrl?: string | null; proof_check: { verdict?: string; reasons?: string[] } | null;
  paid_at: string | null; paid_late: boolean; platform_fee_cents: number; source: string | null; created_at: string;
};
export const PAY: Record<string, string> = { mp_pix: "Pix online", mp_cartao: "Cartão online", pix_chave: "Pix na chave", dinheiro: "Dinheiro", cartao_entrega: "Cartão na entrega" };
export const PAYST: Record<string, [string, string]> = {
  aguardando: ["Aguardando Pix", "wait"], comprovante_enviado: ["Comprovante enviado", "wait"], pago: ["Pago", "ok"], expirado: ["Pix venceu", "bad"], na_entrega: ["Paga na entrega", "wait"],
};
export const ST: Record<string, string> = { novo: "Novo", preparando: "Preparando", saiu: "Saiu / pronto", concluido: "Concluído", cancelado: "Cancelado" };
export const FUL: Record<string, string> = { entrega: "Entrega", retirada: "Retirada", mesa: "Mesa", envio: "Envio" };
export const isSale = (o: Order) => o.status !== "cancelado" && (o.pay_status === "pago" || (o.pay_status === "na_entrega" && o.status === "concluido"));
export const dayKey = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "America/Bahia" });
export const timeBR = (iso: string) => new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Bahia", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
