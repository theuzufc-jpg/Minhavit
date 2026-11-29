// Loja como o lojista vê no painel (sem tokens secretos).
export type MyStore = {
  id: number; slug: string; name: string; description: string | null; whatsapp: string | null; city: string | null;
  address: string | null; logo_url: string | null; banner_url: string | null; template: string;
  palette: { p: string; a: string; bg: string; tx: string } | null; segment: string | null; instagram: string | null;
  hours_text: string | null; features: Record<string, unknown>; is_open: boolean; allow_delivery: boolean; allow_pickup: boolean;
  allow_shipping: boolean; delivery_by: string[]; delivery_fee_cents: number; min_order_cents: number; accept_cash: boolean;
  accept_card_on_delivery: boolean; receive_mode: "none" | "pix_key" | "mercado_pago"; pix_key_type: string | null;
  pix_key: string | null; pix_name: string | null; pix_city: string | null; mp_connected: boolean; fee_accepted: boolean;
  plan: string; plan_status: string; plan_paid_until: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toMyStore(s: any): MyStore {
  const { mp_access_token_enc, mp_refresh_token_enc, mp_user_id, mp_token_expires_at, mp_preapproval_id, fee_accepted_at, owner_id, ...rest } = s;
  void mp_refresh_token_enc; void mp_user_id; void mp_token_expires_at; void mp_preapproval_id; void owner_id;
  return { ...rest, mp_connected: !!mp_access_token_enc, fee_accepted: !!fee_accepted_at, delivery_by: Array.isArray(s.delivery_by) ? s.delivery_by : [] };
}
