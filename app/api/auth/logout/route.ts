import { NextResponse } from "next/server";
import { sessionDb } from "@/lib/supabase-server";

export async function POST() {
  const db = await sessionDb();
  await db.auth.signOut();
  return NextResponse.json({ ok: true });
}
