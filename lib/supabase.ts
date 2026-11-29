import { createClient } from "@supabase/supabase-js";

// Chaves públicas (podem ficar no navegador). As secretas ficam só nas variáveis da Vercel.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const publicDb = () => createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false } });
