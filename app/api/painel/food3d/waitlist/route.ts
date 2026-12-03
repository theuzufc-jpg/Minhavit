import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mutateConfig } from "@/lib/app/mutateConfig";

export const dynamic = "force-dynamic";

async function position(db: Awaited<ReturnType<typeof requireStore>>["db"], storeId: number) {
  // A fila é de interesse (uma inscrição por loja), não de processamento de modelos.
  const { data, error } = await db.from("stores").select("id,config").not("config", "is", null).order("id").limit(1000);
  if (error) throw error;
  const list = (data || []).filter((s) => s.config?.tipo === "comida" && s.config?.food3dWait?.requestedAt)
    .sort((a, b) => String(a.config.food3dWait.requestedAt).localeCompare(String(b.config.food3dWait.requestedAt)) || a.id - b.id);
  const n = list.findIndex((s) => s.id === storeId);
  return n < 0 ? null : n + 1;
}

export async function GET() {
  try {
    const { store, db } = await requireStore();
    const request = store.config?.food3dWait || null;
    return NextResponse.json({ requestedAt: request?.requestedAt || null, position: request ? await position(db, store.id) : null }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) { return errorResponse(e); }
}

export async function POST(req: Request) {
  try {
    if (req.headers.get("origin") !== new URL(req.url).origin) throw new HttpError(403, "Solicitação não permitida.");
    const { store, db } = await requireStore();
    if (store.config?.tipo !== "comida") throw new HttpError(400, "A lista MinhaVit 3D é para cardápios.");
    let requestedAt = store.config.food3dWait?.requestedAt;
    if (!requestedAt) {
      const cfg = await mutateConfig(db, store.id, (cfg) => {
      if (cfg.tipo !== "comida") throw new HttpError(400, "A lista MinhaVit 3D é para cardápios.");
      if (!cfg.food3dWait?.requestedAt) cfg.food3dWait = { requestedAt: new Date().toISOString() };
      return cfg;
      });
      requestedAt = cfg.food3dWait.requestedAt;
    }
    return NextResponse.json({ requestedAt, position: await position(db, store.id) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) { return errorResponse(e); }
}
