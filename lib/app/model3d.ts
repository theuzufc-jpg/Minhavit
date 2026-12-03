import "server-only";
export function publicModelUrl(value: unknown, storeId: number): boolean {
  if (value === "/models/coke_can.glb") return true;
  if (typeof value !== "string" || value.length > 1500) return false;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;
  try {
    const u = new URL(value), root = new URL(base);
    return u.origin === root.origin && !u.search && !u.hash &&
      new RegExp(`^/storage/v1/object/public/public/lojas/${storeId}/[0-9]+-[a-f0-9]{8}\\.glb$`).test(u.pathname);
  } catch { return false; }
}
