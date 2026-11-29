import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./supabase";

/** Acesso do servidor ao banco (chave secreta). Nunca importar em componente do navegador. */
export function adminDb() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Falta configurar SUPABASE_SERVICE_ROLE_KEY na Vercel.");
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
}
