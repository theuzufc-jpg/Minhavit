/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { adminDb } from "@/lib/admin";
import { configFromColumns, withServerFields } from "@/lib/app/store";
import { docOf, expireOverdue } from "@/lib/app/orders";
import { mpConfigured, platformConfigured } from "@/lib/mp";
import { pickStore } from "@/lib/curStore";

export async function panelData(user: { id: string; email?: string | null }) {
  const db = adminDb();
  const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const { row, list } = await pickStore(db, user.id);
  const lojas = list.map((s: any) => ({ id: s.id, nome: s.config?.nome || s.name || "Loja", slug: s.slug, plano: s.plan || "gratis" }));
  const base = { lojas, email: user.email ?? "", isAdmin: prof?.role === "admin", mpAvailable: mpConfigured(), plansAvailable: platformConfigured() };
  if (!row) return { ...base, store: null, orders: [] as any[] };
  let cfg = row.config;
  if (!cfg) {
    const { data: prods } = await db.from("products").select("*").eq("store_id", row.id).order("sort_order");
    cfg = configFromColumns(row, prods ?? []);
    await db.from("stores").update({ config: cfg }).eq("id", row.id);
  }
  await expireOverdue(db, row.id);
  const since = new Date(Date.now() - 90 * 864e5).toISOString();
  const { data: orders } = await db.from("orders").select("*").eq("store_id", row.id).not("doc", "is", null).gte("created_at", since).order("created_at", { ascending: false }).limit(500);
  return { ...base, store: withServerFields(cfg, row), orders: (orders ?? []).map((o: any) => docOf(o)) };
}
