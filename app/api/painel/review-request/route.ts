import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mapsUrl } from "@/lib/app/googlePlace";
import { mutateConfig } from "@/lib/app/mutateConfig";
export async function POST(req: Request) {
  try {
    if (req.headers.get("origin") !== new URL(req.url).origin) throw new HttpError(403, "Solicitação não permitida.");
    const { store, db } = await requireStore();
    const url = mapsUrl((await req.json())?.mapsUrl);
    const previous = store.config?.marketing?.reviewRequest;
    if (previous?.status === "pendente" && previous.mapsUrl === url) return NextResponse.json({ request: previous });
    const request = { mapsUrl: url, status: "pendente", requestedAt: new Date().toISOString() };
    await mutateConfig(db, store.id, (cfg) => {
      cfg.marketing = { ...(cfg.marketing || {}), mapsUrl: url, reviewRequest: request };
      delete cfg.marketing.google;
      return cfg;
    });
    return NextResponse.json({ request });
  } catch (e) { return errorResponse(e instanceof SyntaxError ? new HttpError(400, "Dados inválidos.") : e); }
}
