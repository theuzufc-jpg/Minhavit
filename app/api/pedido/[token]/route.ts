import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const db = adminDb();
    const { data: o } = await db.from("orders").select("*").eq("public_token", token).maybeSingle();
    if (!o) return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
    if (o.pay_status === "aguardando" && o.pix_expires_at && new Date(o.pix_expires_at).getTime() < Date.now()) {
      await db.from("orders").update({ pay_status: "expirado" }).eq("id", o.id);
      o.pay_status = "expirado";
    }
    const { data: s } = await db.from("stores").select("name, slug, whatsapp, template, palette, pix_key, pix_name").eq("id", o.store_id).single();
    return NextResponse.json({
      order: {
        code: o.code, status: o.status, payStatus: o.pay_status, payMethod: o.pay_method, items: o.items,
        subtotalCents: o.subtotal_cents, deliveryFeeCents: o.delivery_fee_cents, totalCents: o.total_cents,
        fulfillment: o.fulfillment, address: o.address, pixCopyPaste: o.pix_copy_paste, checkoutUrl: o.mp_checkout_url, pixExpiresAt: o.pix_expires_at,
        createdAt: o.created_at,
      },
      store: { name: s?.name, slug: s?.slug, whatsapp: s?.whatsapp, template: s?.template, palette: s?.palette, pixName: s?.pix_name },
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Erro" }, { status: 500 });
  }
}
