import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";

const LIMITS: Record<string, number> = { gratis: 15, essencial: 100000, profissional: 100000 };

export async function GET() {
  try {
    const { store, db } = await requireStore();
    const { data } = await db.from("products").select("*").eq("store_id", store.id).order("sort_order").order("id");
    return NextResponse.json({ products: data ?? [] });
  } catch (e) { return errorResponse(e); }
}

export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json();
    const name = String(b.name ?? "").trim().slice(0, 80);
    if (name.length < 2) throw new HttpError(400, "Digite o nome do produto.");
    const price = Math.round(Number(b.price_cents));
    if (!(price > 0)) throw new HttpError(400, "Digite o preço.");
    const promo = b.promo_price_cents ? Math.round(Number(b.promo_price_cents)) : null;
    if (promo !== null && promo >= price) throw new HttpError(400, "O preço promocional precisa ser menor que o normal.");
    const images = (Array.isArray(b.images) ? b.images : []).filter((x: unknown) => typeof x === "string").slice(0, 8);
    const row = {
      name, description: String(b.description ?? "").trim().slice(0, 500) || null, category: String(b.category ?? "").trim().slice(0, 40) || null,
      price_cents: price, promo_price_cents: promo, images, image_url: images[0] ?? null,
      is_active: b.is_active !== false, is_featured: !!b.is_featured,
      stock: b.stock === null || b.stock === "" || b.stock === undefined ? null : Math.max(0, Math.round(Number(b.stock))),
    };
    if (b.id) {
      const { data, error } = await db.from("products").update(row).eq("id", Number(b.id)).eq("store_id", store.id).select("*").single();
      if (error) throw error;
      return NextResponse.json({ product: data });
    }
    const plan = store.plan === "gratis" || !store.plan_paid_until || new Date(store.plan_paid_until).getTime() + 3 * 86400000 < Date.now() ? "gratis" : store.plan;
    const { count } = await db.from("products").select("id", { count: "exact", head: true }).eq("store_id", store.id);
    if ((count ?? 0) >= (LIMITS[plan] ?? 15)) throw new HttpError(400, `Seu plano permite até ${LIMITS[plan]} produtos. Mude de plano para cadastrar mais.`);
    const { data, error } = await db.from("products").insert({ ...row, store_id: store.id, sort_order: (count ?? 0) + 1 }).select("*").single();
    if (error) throw error;
    return NextResponse.json({ product: data });
  } catch (e) { return errorResponse(e); }
}

export async function DELETE(req: Request) {
  try {
    const { store, db } = await requireStore();
    const id = Number(new URL(req.url).searchParams.get("id"));
    await db.from("products").delete().eq("id", id).eq("store_id", store.id);
    return NextResponse.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
