/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { cookies } from "next/headers";

export const LOJA_COOKIE = "mv_loja";

/** Loja escolhida pelo dono (cookie), ou a primeira dele. */
export async function pickStore(db: any, userId: string, cols = "*") {
  const { data: list } = await db.from("stores").select(cols).eq("owner_id", userId).order("id");
  if (!list?.length) return { row: null as any, list: [] as any[] };
  let want = 0;
  try { want = Number((await cookies()).get(LOJA_COOKIE)?.value || 0); } catch { /* fora de requisição */ }
  const row = list.find((s: any) => s.id === want) || list[0];
  return { row, list };
}
export const lojaCookie = (id: number) => ({ name: LOJA_COOKIE, value: String(id), httpOnly: true, sameSite: "lax" as const, secure: true, path: "/", maxAge: 60 * 60 * 24 * 365 });
