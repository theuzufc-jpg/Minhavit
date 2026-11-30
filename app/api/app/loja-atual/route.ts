import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { requireUser, errorResponse, HttpError } from "@/lib/auth";
import { lojaCookie } from "@/lib/curStore";

// Trocar a loja que o painel mostra
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { id } = await req.json();
    const { data } = await adminDb().from("stores").select("id").eq("id", Number(id)).eq("owner_id", user.id).maybeSingle();
    if (!data) throw new HttpError(404, "Loja não encontrada.");
    const res = NextResponse.json({ ok: true });
    res.cookies.set(lojaCookie(data.id));
    return res;
  } catch (e) { return errorResponse(e); }
}
