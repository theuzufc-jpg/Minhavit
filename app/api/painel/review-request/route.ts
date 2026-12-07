import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { directReviewLink } from "@/lib/app/reviewLinks";
import { mapsUrl } from "@/lib/app/googlePlace";
import { mutateConfig } from "@/lib/app/mutateConfig";

const privateResponse = { headers: { "cache-control": "private, no-store" } };

export async function GET() {
  try {
    const { store } = await requireStore();
    const marketing = store.config?.marketing;
    return NextResponse.json({ request: marketing?.reviewRequest ?? null, activeReviewUrl: marketing?.reviewUrl ?? null }, privateResponse);
  } catch (e) { return errorResponse(e); }
}

export async function POST(req: Request) {
  try {
    if (req.headers.get("origin") !== new URL(req.url).origin) throw new HttpError(403, "Solicitação não permitida.");
    const { store, db } = await requireStore();
    const body = await req.json();
    if (body?.action === "activate") {
      const cfg = await mutateConfig(db, store.id, (next) => {
        const m = next.marketing || {};
        const request = m.reviewRequest;
        if (request?.status !== "enviado" || !request.reviewUrl || request.requestedAt !== body.requestedAt) {
          throw new HttpError(409, "A solicitação mudou. Atualize o status e tente de novo.");
        }
        const reviewUrl = directReviewLink(request.reviewUrl);
        if(!reviewUrl) throw new HttpError(400, "Use um link direto de avaliação do Google.");
        const original = mapsUrl(request.mapsUrl);
        if (m.mapsUrl !== original) delete m.google;
        next.marketing = { ...m, mapsUrl: original, reviewUrl };
        return next;
      });
      return NextResponse.json({ request: cfg.marketing.reviewRequest, activeReviewUrl: cfg.marketing.reviewUrl }, privateResponse);
    }
    const url = mapsUrl(body?.mapsUrl);
    const previous = store.config?.marketing?.reviewRequest;
    if (previous?.mapsUrl === url && (previous.status === "pendente" || previous.status === "enviado" && previous.reviewUrl)) {
      return NextResponse.json({ request: previous }, privateResponse);
    }
    const cfg = await mutateConfig(db, store.id, (next) => {
      const m = next.marketing || {};
      const latest = m.reviewRequest;
      if (latest?.mapsUrl === url && (latest.status === "pendente" || latest.status === "enviado" && latest.reviewUrl)) return next;
      next.marketing = { ...m, reviewRequest: { mapsUrl: url, status: "pendente", requestedAt: new Date().toISOString() } };
      return next;
    });
    return NextResponse.json({ request: cfg.marketing.reviewRequest }, privateResponse);
  } catch (e) { return errorResponse(e instanceof SyntaxError ? new HttpError(400, "Dados inválidos.") : e); }
}
