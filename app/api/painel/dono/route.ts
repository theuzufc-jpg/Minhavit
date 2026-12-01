/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { requireUser, errorResponse, HttpError } from "@/lib/auth";
import { isAdmin } from "@/lib/isAdmin";
import { planState } from "@/lib/app/plano";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function guard() {
  const user = await requireUser();
  const db = adminDb();
  if (!(await isAdmin(db, user))) throw new HttpError(403, "Só o dono do MINHAVIT pode ver esta tela.");
  return { user, db };
}

async function allUsers(db: any) {
  const out: any[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    const l = data?.users ?? []; out.push(...l); if (l.length < 1000) break;
  }
  return out;
}

const tipoDe = (c: any) => (c?.tipo === "comida" ? "cardapio" : c?.tipo ? "vitrine" : "");

// Painel do dono do MINHAVIT: contas, lojas, contato, assinaturas e números do mês.
export async function GET() {
  try {
    const { db } = await guard();
    const month = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Bahia" }).slice(0, 7);
    const since = `${month}-01T00:00:00-03:00`;
    const [users, { data: stores }, { data: orders }, { data: plans }, { data: lastOrders }] = await Promise.all([
      allUsers(db),
      db.from("stores").select("id, owner_id, slug, name, city, segment, whatsapp, plan, plan_status, plan_paid_until, is_open, receive_mode, created_at, config").order("created_at", { ascending: false }),
      db.from("orders").select("store_id, total_cents, platform_fee_cents, pay_status, status, created_at").gte("created_at", since),
      db.from("plan_payments").select("store_id, amount_cents, status, created_at").gte("created_at", since),
      db.from("orders").select("store_id, created_at").order("created_at", { ascending: false }).limit(3000),
    ]);
    const per: Record<number, { n: number; v: number; fee: number }> = {};
    let fees = 0, gmv = 0, nPed = 0;
    for (const o of orders ?? []) {
      if (o.status === "cancelado") continue;
      const p = (per[o.store_id] ??= { n: 0, v: 0, fee: 0 }); p.n++; nPed++;
      if (o.pay_status === "pago") { p.v += o.total_cents; gmv += o.total_cents; p.fee += o.platform_fee_cents ?? 0; fees += o.platform_fee_cents ?? 0; }
    }
    const last: Record<number, string> = {}, total: Record<number, number> = {};
    for (const o of lastOrders ?? []) { last[o.store_id] ??= o.created_at; total[o.store_id] = (total[o.store_id] ?? 0) + 1; }
    const subs = (plans ?? []).filter((p: any) => p.status === "pago" || p.status === "approved").reduce((a: number, p: any) => a + p.amount_cents, 0);
    const byOwner: Record<string, any[]> = {};
    const lojas = (stores ?? []).map((s: any) => {
      const c = s.config || {}, P = planState(s);
      const l = {
        id: s.id, owner: s.owner_id, slug: s.slug, nome: c.nome || s.name || "Loja", dono: c.dono || "", cidade: c.cidade || s.city || "",
        segmento: c.segmento || s.segment || "", tipo: tipoDe(c), whatsapp: String(s.whatsapp || c.whatsapp || "").replace(/\D/g, ""),
        logo: typeof c.logo?.img === "string" && !c.logo.img.startsWith("data:") ? c.logo.img : "",
        produtos: Array.isArray(c.prods) ? c.prods.length : 0, aberto: s.is_open !== false,
        recebe: c.receb?.mpOk ? "Mercado Pago" : c.receb?.chave?.v ? "Pix na chave" : "Não configurado",
        plano: P.st, venc: P.venc || null, testeFim: P.testeFim, cartao: c.sub?.status === "authorized",
        criada: s.created_at, ultimoPedido: last[s.id] ?? null, pedidosTotal: total[s.id] ?? 0, mes: per[s.id] ?? { n: 0, v: 0, fee: 0 },
      };
      (byOwner[s.owner_id] ??= []).push(l);
      return l;
    });
    const contas = users.map((u: any) => {
      const m = u.user_metadata || {};
      return {
        id: u.id, email: u.email || "", nome: m.full_name || m.name || "", foto: m.avatar_url || m.picture || "",
        tel: String(u.phone || m.phone || "").replace(/\D/g, ""), via: u.app_metadata?.provider || "email",
        criada: u.created_at, ultimoAcesso: u.last_sign_in_at || null, lojas: (byOwner[u.id] ?? []).map((l: any) => l.id),
      };
    }).sort((a: any, b: any) => (b.criada || "").localeCompare(a.criada || ""));
    const cnt = (st: string) => lojas.filter((l: any) => l.plano === st).length;
    return NextResponse.json({
      contas, lojas,
      totals: { contas: contas.length, semLoja: contas.filter((c: any) => !c.lojas.length).length, lojas: lojas.length, pagantes: cnt("pago"), atrasadas: cnt("atrasado"), teste: cnt("teste"), expiradas: cnt("expirado"), cartao: lojas.filter((l: any) => l.cartao).length, subs, fees, gmv, pedidos: nPed, mrr: (cnt("pago") + cnt("atrasado")) * 3900 },
    });
  } catch (e) { return errorResponse(e); }
}

// Ações do dono: dar dias de Essencial a uma loja.
export async function POST(req: Request) {
  try {
    const { db } = await guard();
    const b = await req.json().catch(() => ({}));
    if (b.acao === "dias") {
      const dias = Math.max(-365, Math.min(365, Math.round(Number(b.dias) || 0)));
      if (!dias) throw new HttpError(400, "Informe quantos dias.");
      const { data: s } = await db.from("stores").select("id, plan_paid_until").eq("id", Number(b.storeId)).maybeSingle();
      if (!s) throw new HttpError(404, "Loja não encontrada.");
      const base = Math.max(Date.now(), s.plan_paid_until ? new Date(s.plan_paid_until).getTime() : 0);
      await db.from("stores").update({ plan: "essencial", plan_status: "ativo", plan_paid_until: new Date(base + dias * 864e5).toISOString() }).eq("id", s.id);
      return NextResponse.json({ ok: true });
    }
    throw new HttpError(400, "Ação desconhecida.");
  } catch (e) { return errorResponse(e); }
}

// Excluir uma conta com tudo: lojas, pedidos, produtos, caixa, pagamentos e o login.
export async function DELETE(req: Request) {
  try {
    const { user, db } = await guard();
    const b = await req.json().catch(() => ({}));
    const uid = String(b.userId || "");
    if (!uid) throw new HttpError(400, "Conta não informada.");
    if (uid === user.id) throw new HttpError(400, "Você não pode excluir a sua própria conta por aqui.");
    const { data: ss } = await db.from("stores").select("id").eq("owner_id", uid);
    const ids = (ss ?? []).map((s: any) => s.id);
    if (ids.length) {
      for (const tb of ["cash_moves", "cash_sessions", "plan_payments", "orders", "products"]) {
        const { error } = await db.from(tb).delete().in("store_id", ids);
        if (error && !/column|does not exist/i.test(error.message)) throw new HttpError(500, `Erro ao apagar ${tb}: ${error.message}`);
      }
      const { error } = await db.from("stores").delete().in("id", ids);
      if (error) throw new HttpError(500, "Erro ao apagar a loja: " + error.message);
    }
    await db.from("profiles").delete().eq("id", uid);
    const r = await db.auth.admin.deleteUser(uid);
    if (r.error && !/not found/i.test(r.error.message)) throw new HttpError(500, "Erro ao apagar o login: " + r.error.message);
    return NextResponse.json({ ok: true, lojas: ids.length });
  } catch (e) { return errorResponse(e); }
}
