import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON } from "./supabase";

/** Cliente com a sessão do usuário logado (cookies). */
export async function sessionDb() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* em Server Component não dá para gravar */ } },
    },
  });
}

export async function currentUser() {
  const db = await sessionDb();
  const { data } = await db.auth.getUser();
  const user = data.user;
  if (user?.app_metadata?.provider === "email" && !user.email_confirmed_at) return null;
  return user ?? null;
}
