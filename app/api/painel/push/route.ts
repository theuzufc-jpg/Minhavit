/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { pushOne, vapidPublic } from "@/lib/push";
import { mutateConfig } from "@/lib/app/mutateConfig";

export async function GET(req: Request) {
  try { const { store } = await requireStore(); const endpoint = new URL(req.url).searchParams.get("endpoint"); return NextResponse.json({ key: vapidPublic(), n: (store.config?.pushSubs || []).length, registered: !!endpoint && (store.config?.pushSubs || []).some((s: any) => s.endpoint === endpoint) }); }
  catch (e) { return errorResponse(e); }
}
// Liga (POST) ou testa (PUT) os avisos neste aparelho
export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json();
    const sub = b.sub; if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint)) throw new HttpError(400, "Aparelho inválido.");
    const result = await pushOne(sub);
    if (!result.delivered) throw new HttpError(result.expired ? 400 : 502, result.reason || "Não foi possível testar os avisos neste aparelho.");
    const cfg = await mutateConfig(db, store.id, (cfg) => {
      const list = (cfg.pushSubs || []).filter((x: any) => x.endpoint !== sub.endpoint);
      list.unshift({ endpoint: sub.endpoint, keys: sub.keys || {}, t: Date.now() });
      cfg.pushSubs = list.slice(0, 10);
      return cfg;
    });
    return NextResponse.json({ ok: true, n: cfg.pushSubs.length });
  } catch (e) { return errorResponse(e); }
}
