import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";

// Gera um endereço para o navegador enviar a foto direto ao Supabase (sem passar pelo servidor).
export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    const { contentType } = await req.json();
    const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "model/gltf-binary": "glb" } as Record<string, string>)[String(contentType)];
    if (!ext) throw new HttpError(400, "Use foto JPG/PNG/WEBP, vídeo MP4/WEBM ou modelo GLB.");
    const path = `lojas/${store.id}/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;
    const { data, error } = await db.storage.from("public").createSignedUploadUrl(path);
    if (error) throw error;
    const { data: pub } = db.storage.from("public").getPublicUrl(path);
    return NextResponse.json({ path, token: data.token, url: pub.publicUrl });
  } catch (e) { return errorResponse(e); }
}
