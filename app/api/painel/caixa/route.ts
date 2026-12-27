import { recursosEssencial } from "@/lib/app/plano";
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function summary(db: any, storeId: number, session: any) {
  if (!session) return null;
  const [{ data: moves }, { data: orders }] = await Promise.all([
    db.from("cash_moves").select("*").eq("session_id", session.id).order("created_at"),
    db.from("orders").select("id, code, customer_name, total_cents, pay_method, pay_status, status, paid_at, created_at").eq("store_id", storeId).eq("cash_session_id", session.id).neq("status", "cancelado").eq("pay_status", "pago"),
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
    if (!recursosEssencial(store)) throw new HttpError(403, "Reative sua loja para acessar este recurso.");
    const { data: open } = await db.from("cash_sessions").select("*").eq("store_id", store.id).is("closed_at", null).maybeSingle();
    const { data: past } = await db.from("cash_sessions").select("*").eq("store_id", store.id).not("closed_at", "is", null).order("opened_at", { ascending: false }).limit(10);
    return NextResponse.json({ current: await summary(db, store.id, open), past: past ?? [] });
  } catch (e) { return errorResponse(e); }
}

export async function POST(req: Request) {
  try {
    const { store, db } = await requireStore();
    if (!recursosEssencial(store)) throw new HttpError(403, "Reative sua loja para acessar este recurso.");
    const b = await req.json();
    const amount = Math.max(0, Math.round(Number(b.amountCents) || 0));
    const { data: open } = await db.from("cash_sessions").select("*").eq("store_id", store.id).is("closed_at", null).maybeSingle();
    if (b.action === "open") {
      if (open) throw new HttpError(400, "O caixa já está aberto.");
      const { data: s, error } = await db.from("cash_sessions").insert({ store_id: store.id, opening_cents: amount }).select("*").single();
      if (error) throw error;
      // pedidos pagos de hoje que ainda não estão em nenhum caixa entram neste
      const start = new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "America/Bahia" }) + "T00:00:00-03:00").toISOString();
      await db.from("orders").update({ cash_session_id: s.id }).eq("store_id", store.id).is("cash_session_id", null).eq("pay_status", "pago").gte("paid_at", start);
      return NextResponse.json({ ok: true });
    }
    if (!open) throw new HttpError(400, "Abra o caixa primeiro.");
    if (b.action === "move") {
      if (!["sangria", "suprimento"].includes(b.kind) || !amount) throw new HttpError(400, "Digite o valor.");
      await db.from("cash_moves").insert({ session_id: open.id, store_id: store.id, kind: b.kind, amount_cents: amount, note: String(b.note ?? "").slice(0, 120) || null });
      return NextResponse.json({ ok: true });
    }
    if (b.action === "close") {
      await db.from("cash_sessions").update({ closed_at: new Date().toISOString(), counted_cents: amount, notes: String(b.note ?? "").slice(0, 300) || null }).eq("id", open.id);
      return NextResponse.json({ ok: true });
    }
    throw new HttpError(400, "Ação inválida");
  } catch (e) { return errorResponse(e); }
}
