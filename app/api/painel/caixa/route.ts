import { pages } from "@/lib/app/pages";
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function summary(db: any, storeId: number, session: any) {
  if (!session) return null;
  const [moves, orders] = await Promise.all([
    pages(()=>db.from("cash_moves").select("*").eq("session_id", session.id).order("created_at").order("id")),
    pages(()=>db.from("orders").select("id, code, customer_name, total_cents, pay_method, pay_status, status, paid_at, created_at").eq("store_id", storeId).eq("cash_session_id", session.id).neq("status", "cancelado").eq("pay_status", "pago").order("id")),
  ]);
  const by: Record<string, number> = { dinheiro: 0, pix_chave: 0, cartao_entrega: 0, mp_pix: 0, mp_cartao: 0 };
  for (const o of orders ?? []) by[o.pay_method] = (by[o.pay_method] ?? 0) + o.total_cents;
  const sup = (moves ?? []).filter((m: { kind: string }) => m.kind === "suprimento").reduce((a: number, m: { amount_cents: number }) => a + m.amount_cents, 0);
  const san = (moves ?? []).filter((m: { kind: string }) => m.kind === "sangria").reduce((a: number, m: { amount_cents: number }) => a + m.amount_cents, 0);
  const expectedCash = session.opening_cents + by.dinheiro + sup - san;
  const total = Object.values(by).reduce((a, b) => a + b, 0);
  return { session, moves: moves ?? [], orders: orders ?? [], by, sup, san, expectedCash, total };
}

export async function GET() {
  try {
    const { store, db } = await requireStore();
    const { data: open } = await db.from("cash_sessions").select("*").eq("store_id", store.id).is("closed_at", null).maybeSingle().throwOnError();
    const { data: past } = await db.from("cash_sessions").select("*").eq("store_id", store.id).not("closed_at", "is", null).order("opened_at", { ascending: false }).limit(10).throwOnError();
    return NextResponse.json({ current: await summary(db, store.id, open), past: past ?? [] });
  } catch (e) { return errorResponse(e); }
}

export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    const b = await req.json();
    const amount = Math.max(0, Math.round(Number(b.amountCents) || 0));
    const { data: open } = await db.from("cash_sessions").select("*").eq("store_id", store.id).is("closed_at", null).maybeSingle().throwOnError();
    if (!Number.isSafeInteger(amount) || !["open","close","move"].includes(b.action)) throw new HttpError(400,"Dados inválidos.");
    if (b.action==="open" ? open : !open) throw new HttpError(409,"Confira se o caixa está aberto.");
    if (b.action==="move" && (!amount || !["sangria","suprimento"].includes(b.kind))) throw new HttpError(400,"Revise a movimentação.");
    const {error}=await db.rpc("mp_cash",{s:store.id,op:b.action==="move"?b.kind:b.action,amount,note:String(b.note??"").slice(0,120),expected:open?.id??null});
    if(error) throw new HttpError(409,"Não foi possível confirmar. Atualize o caixa antes de tentar novamente.");
    return NextResponse.json({ok:true});
  } catch(e){return errorResponse(e);}
}
