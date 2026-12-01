import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CK, keyOk } from "@/lib/central";
import Central from "@/components/Central";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Central do dono · MINHAVIT", robots: { index: false, follow: false } };

export default async function Page() {
  const k = (await cookies()).get(CK)?.value;
  if (!keyOk(k)) notFound();
  return <Central />;
}
