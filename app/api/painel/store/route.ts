import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { requireUser, requireStore, errorResponse, HttpError } from "@/lib/auth";
import { toMyStore } from "@/lib/myStore";
import { THEMES } from "@/lib/themes";
import { mpConfigured, platformConfigured } from "@/lib/mp";

const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "loja";

export async function GET() {
  try {
    const user = await requireUser();
    const db = adminDb();
    const { data: s } = await db.from("stores").select("*").eq("owner_id", user.id).order("id").limit(1).maybeSingle();
    if (!s) return NextResponse.json({ store: null, email: user.email });
    const { count } = await db.from("products").select("id", { count: "exact", head: true }).eq("store_id", s.id);
    const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
    return NextResponse.json({ store: toMyStore(s), productCount: count ?? 0, isAdmin: prof?.role === "admin", email: user.email, mpAvailable: mpConfigured(), plansAvailable: platformConfigured() });
  } catch (e) { return errorResponse(e); }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const db = adminDb();
    const { data: has } = await db.from("stores").select("id").eq("owner_id", user.id).limit(1);
    if (has?.length) throw new HttpError(400, "Você já tem uma loja.");
    const b = await req.json();
    const name = String(b.name ?? "").trim().slice(0, 60);
    if (name.length < 2) throw new HttpError(400, "Digite o nome da loja.");
    const d = b.delivery ?? {};
    const by = [d.motoboy ? "motoboy" : "", d.mototaxi ? "mototaxi" : ""].filter(Boolean);
    const base = slugify(name);
    let slug = base;
    for (let i = 2; i < 50; i++) {
      const { data } = await db.from("stores").select("id").eq("slug", slug).maybeSingle();
      if (!data) break;
      slug = `${base}-${i}`;
    }
    const template = THEMES[String(b.template)] ? String(b.template) : "vitrine";
    const { data: s, error } = await db.from("stores").insert({
      owner_id: user.id, slug, name, segment: String(b.segment ?? "").slice(0, 40) || null,
      whatsapp: String(b.whatsapp ?? "").replace(/\D/g, "").slice(0, 13) || null,
      city: String(b.city ?? "").trim().slice(0, 60) || null, template,
      allow_pickup: !!d.retirada || by.length === 0 && !d.envio, allow_delivery: by.length > 0, delivery_by: by.length ? by : ["motoboy"],
      allow_shipping: !!d.envio,
    }).select("*").single();
    if (error) throw error;
    return NextResponse.json({ store: toMyStore(s) });
  } catch (e) { return errorResponse(e); }
}

const FIELDS = ["name", "description", "whatsapp", "city", "address", "logo_url", "banner_url", "template", "palette", "segment", "instagram",
  "hours_text", "features", "is_open", "allow_delivery", "allow_pickup", "allow_shipping", "delivery_by", "delivery_fee_cents", "min_order_cents",
  "accept_cash", "accept_card_on_delivery", "receive_mode", "pix_key_type", "pix_key", "pix_name", "pix_city"] as const;

function normalizePixKey(type: string, key: string) {
  if (type === "cpf" || type === "cnpj") return key.replace(/\D/g, "");
  if (type === "telefone") { const d = key.replace(/\D/g, ""); return d.startsWith("55") ? `+${d}` : `+55${d}`; }
  if (type === "email") return key.trim().toLowerCase();
  return key.trim();
}

export async function PATCH(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json();
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const k of FIELDS) if (k in b) patch[k] = b[k];
    if ("template" in patch && !THEMES[String(patch.template)]) throw new HttpError(400, "Modelo inválido.");
    if ("whatsapp" in patch) patch.whatsapp = String(patch.whatsapp ?? "").replace(/\D/g, "") || null;
    if ("features" in patch) patch.features = { ...(store.features ?? {}), ...(patch.features as object) };
    if ("pix_key" in patch && patch.pix_key) patch.pix_key = normalizePixKey(String(b.pix_key_type ?? store.pix_key_type ?? "aleatoria"), String(patch.pix_key));
    if (patch.receive_mode === "mercado_pago" && !store.mp_access_token_enc) throw new HttpError(400, "Conecte o Mercado Pago primeiro.");
    if (patch.receive_mode === "pix_key" && !(patch.pix_key || store.pix_key)) throw new HttpError(400, "Cadastre sua chave Pix primeiro.");
    for (const k of ["delivery_fee_cents", "min_order_cents"]) if (k in patch) patch[k] = Math.max(0, Math.min(1000000, Math.round(Number(patch[k]) || 0)));
    if (b.acceptFee === true && !store.fee_accepted_at) patch.fee_accepted_at = new Date().toISOString();
    const { data, error } = await db.from("stores").update(patch).eq("id", store.id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ store: toMyStore(data) });
  } catch (e) { return errorResponse(e); }
}
