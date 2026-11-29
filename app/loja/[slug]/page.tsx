import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicDb } from "@/lib/supabase";
import type { PublicStore, PublicProduct } from "@/lib/types";
import StoreView from "@/components/StoreView";
import { mpConfigured } from "@/lib/mp";

export const revalidate = 30;

async function load(slug: string) {
  const db = publicDb();
  const { data: store } = await db.from("public_stores").select("*").eq("slug", slug).maybeSingle();
  if (!store) return null;
  const { data: products } = await db.from("public_products").select("*").eq("store_id", store.id).order("sort_order").order("id");
  return { store: store as PublicStore, products: (products ?? []) as PublicProduct[] };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = await load((await params).slug);
  if (!r) return { title: "Loja não encontrada | MINHAVIT" };
  return {
    title: `${r.store.name} | MINHAVIT`,
    description: r.store.description ?? `Peça online na ${r.store.name}`,
    openGraph: { images: r.store.banner_url || r.products[0]?.image_url ? [r.store.banner_url || r.products[0]!.image_url!] : [] },
  };
}

export default async function LojaPage({ params }: { params: Promise<{ slug: string }> }) {
  const r = await load((await params).slug);
  if (!r) notFound();
  return <StoreView store={{ ...r.store, mp_online: r.store.mp_online && mpConfigured() }} products={r.products} />;
}
