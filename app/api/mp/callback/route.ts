import { NextResponse } from "next/server";
import { createHmac } from "crypto";
import { adminDb } from "@/lib/admin";
import { currentUser } from "@/lib/supabase-server";
import { enc, oauthToken, appUrl, mpRedirectUri } from "@/lib/mp";
import { mutateConfig } from "@/lib/app/mutateConfig";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const back = (q: string) => NextResponse.redirect(`${appUrl()}/painel?mp=${encodeURIComponent(q)}#painel`);
  try {
    if (u.searchParams.get("error")) return back("negado");
    const code = u.searchParams.get("code"); const state = u.searchParams.get("state") ?? "";
    const [sid, ts, sig] = state.split(".");
    const ok = createHmac("sha256", process.env.MP_CLIENT_SECRET!).update(`${sid}.${ts}`).digest("base64url").slice(0, 22) === sig;
    if (!code || !ok || !Number.isFinite(Number(ts)) || Date.now() - Number(ts) > 10 * 60000 || Number(ts) > Date.now() + 60000) return back("expirou");
    const user = await currentUser();
    const db = adminDb();
    const { data: store } = await db.from("stores").select("id, owner_id, config").eq("id", Number(sid)).maybeSingle();
    if (!store || !user || store.owner_id !== user.id) return back("sessao");
    let t;
    try { t = await oauthToken({ grant_type: "authorization_code", code, redirect_uri: mpRedirectUri() }); }
    catch (e) { console.error("Mercado Pago OAuth token:", e); return back("credenciais"); }
    await mutateConfig(db, store.id, (cfg) => ({ ...cfg, receb: { ...(cfg.receb || {}), modo: "mp", mpOk: true } }), {
      mp_user_id: String(t.user_id), mp_access_token_enc: enc(t.access_token), mp_refresh_token_enc: enc(t.refresh_token),
      mp_token_expires_at: new Date(Date.now() + t.expires_in * 1000).toISOString(), mp_connected_at: new Date().toISOString(), receive_mode: "mercado_pago",
    });
    return back("ok");
  } catch (e) { console.error("Mercado Pago OAuth callback:", e); return back("erro"); }
}
