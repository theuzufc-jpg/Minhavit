export type PublicStore = {
  id: number; slug: string; name: string; description: string | null; whatsapp: string | null; city: string | null;
  address: string | null; accent_color: string; logo_url: string | null; banner_url: string | null; template: string;
  palette: { p: string; a: string; bg: string; tx: string } | null; segment: string | null; instagram: string | null;
  hours_text: string | null; features: Record<string, unknown>; is_open: boolean; allow_delivery: boolean;
  allow_pickup: boolean; allow_shipping: boolean; delivery_by: string[]; delivery_fee_cents: number;
  min_order_cents: number; accept_cash: boolean; accept_card_on_delivery: boolean; mp_online: boolean; pix_chave: boolean;
};
export type PublicProduct = {
  id: number; store_id: number; name: string; description: string | null; category: string | null; price_cents: number;
  promo_price_cents: number | null; image_url: string | null; images: string[]; is_featured: boolean; sort_order: number;
  stock: number | null;
};
export type OrderItem = { productId: number; name: string; priceCents: number; quantity: number };
