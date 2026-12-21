import { pages } from "@/lib/app/pages";
/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { adminDb } from "@/lib/admin";
import { configFromColumns, withServerFields } from "@/lib/app/store";
import { docOf, expireOverdue } from "@/lib/app/orders";
import { mpConfigured, platformConfigured } from "@/lib/mp";
import { pickStore } from "@/lib/curStore";

export async function panelData(user: { id: string; email?: string | null }) {
  const db = adminDb();
  const { row, list } = await pickStore(db, user.id);
  const lojas = list.map((s: any) => ({ id: s.id, nome: s.config?.nome || s.name || "Loja", slug: s.slug, plano: s.plan || "gratis" }));
  const base = { lojas, email: user.email ?? "", isAdmin: false, mpAvailable: mpConfigured(), plansAvailable: platformConfigured() };
  if (!row) return { ...base, store: null, orders: [] as any[] };
  let cfg = row.config;
  if (!cfg) {
    const { data: prods } = await db.from("products").select("*").eq("store_id", row.id).order("sort_order");
    cfg = configFromColumns(row, prods ?? []);
    await db.from("stores").update({ config: cfg }).eq("id", row.id);
  }
  await expireOverdue(db, row.id);
  const ordersSince = Date.now();
  const since = new Date(ordersSince - 90 * 864e5).toISOString();
  const orders=await pages(()=>db.from("orders").select("*").eq("store_id", row.id).not("doc", "is", null).gte("created_at", since).order("created_at", { ascending: false }).order("id"));
  return { ...base, store: withServerFields(cfg, row), ordersSince, orders: (orders ?? []).map((o: any) => docOf(o)) };
}
