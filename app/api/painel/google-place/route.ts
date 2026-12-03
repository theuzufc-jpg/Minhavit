import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mapsUrl, resolveGooglePlace } from "@/lib/app/googlePlace";
import { mutateConfig } from "@/lib/app/mutateConfig";

export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    const { url } = await req.json();
    const normalized = mapsUrl(url);
    const previous = store.config?.marketing?.google;
    if (previous?.mapsUrl === normalized && Date.now() - Date.parse(previous.updatedAt) < 24 * 60 * 60 * 1000)
      return NextResponse.json({ google: previous, revision: store.updated_at });
    const google = await resolveGooglePlace(normalized);
    await mutateConfig(db, store.id, (cfg) => {
      cfg.marketing = { ...(cfg.marketing || {}), mapsUrl: normalized, google };
      return cfg;
    });
    const { data, error } = await db.from("stores").select("updated_at").eq("id", store.id).single();
    if (error) throw error;
    return NextResponse.json({ google, revision: data.updated_at });
  } catch (e) {
    if (e instanceof SyntaxError) return errorResponse(new HttpError(400, "Dados inválidos."));
    return errorResponse(e);
  }
}
