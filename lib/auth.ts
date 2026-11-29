import "server-only";
import { NextResponse } from "next/server";
import { adminDb } from "./admin";
import { currentUser } from "./supabase-server";

export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

export async function requireUser() {
  const u = await currentUser();
  if (!u) throw new HttpError(401, "Faça login para continuar.");
  return u;
}

/** Loja do usuário logado (linha completa do banco). */
export async function requireStore() {
  const user = await requireUser();
  const db = adminDb();
  const { data: store } = await db.from("stores").select("*").eq("owner_id", user.id).order("id").limit(1).maybeSingle();
  if (!store) throw new HttpError(404, "Você ainda não criou sua loja.");
  return { user, store, db };
}

export function errorResponse(e: unknown) {
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  console.error(e);
  return NextResponse.json({ error: e instanceof Error ? e.message : "Erro" }, { status: 500 });
}
