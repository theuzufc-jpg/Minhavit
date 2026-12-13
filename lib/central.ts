/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { planState, max, essencial, PLAN_PRICES } from "@/lib/app/plano";

// Central do dono do MINHAVIT: página separada do app, aberta só com a chave secreta (ADMIN_KEY na Vercel).
export const CK = "mvcentral";
const SESSION_MS = 12 * 60 * 60 * 1000;
export function keyOk(t: string | null | undefined) {
  const k = process.env.ADMIN_KEY || "";
  return !!k && !!t && t.length === k.length && timingSafeEqual(Buffer.from(t), Buffer.from(k));
}
export function centralSession() {
  const exp = Date.now() + SESSION_MS;
  const sig = createHmac("sha256", process.env.ADMIN_KEY!).update(String(exp)).digest("base64url");
  return `${exp}.${sig}`;
}
export function reqOk(req: Request) {
  const c = req.headers.get("cookie") || "";
  const m = c.split(/;\s*/).find((x) => x.startsWith(CK + "="));
  const token = m ? decodeURIComponent(m.slice(CK.length + 1)) : "";
  const [raw, sig] = token.split(".");
  const exp = Number(raw);
  if (!process.env.ADMIN_KEY || !Number.isSafeInteger(exp) || exp < Date.now() || exp > Date.now() + SESSION_MS || !sig) return false;
  const expected = createHmac("sha256", process.env.ADMIN_KEY).update(raw).digest("base64url");
  return sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

async function allUsers(db: any) {
  const out: any[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    const l = data?.users ?? []; out.push(...l); if (l.length < 1000) break;
  }
  return out;
}
const mesDe = (d: string | number | Date) => new Date(d).toLocaleDateString("sv-SE", { timeZone: "America/Bahia" }).slice(0, 7);
const tipoDe = (c: any) => (c?.tipo === "comida" ? "cardapio" : c?.tipo ? "vitrine" : "");
const pago = (st: string) => st === "pago" || st === "approved";

export async function dadosCentral(db: any) {
  const now = new Date();
  const meses: string[] = [];
  for (let i = 11; i >= 0; i--) meses.push(mesDe(new Date(now.getFullYear(), now.getMonth() - i, 15)));
  const desde = `${meses[0]}-01T00:00:00-03:00`, mes = meses[11], mesAnt = meses[10];
  const [users, { data: stores }, { data: orders }, { data: plans }, { data: plansAll }] = await Promise.all([
    allUsers(db),
    db.from("stores").select("id, owner_id, slug, name, city, segment, whatsapp, plan, plan_status, plan_paid_until, is_open, created_at, config").order("created_at", { ascending: false }),
    db.from("orders").select("store_id, total_cents, platform_fee_cents, pay_status, status, created_at").gte("created_at", desde).limit(50000),
    db.from("plan_payments").select("store_id, amount_cents, status, created_at").gte("created_at", desde),
    db.from("plan_payments").select("amount_cents, status"),
  ]);

  const hist: Record<string, { ass: number; taxa: number; vendas: number; pedidos: number; lojas: number }> = {};
  for (const m of meses) hist[m] = { ass: 0, taxa: 0, vendas: 0, pedidos: 0, lojas: 0 };
  const perMes: Record<number, { n: number; v: number; fee: number }> = {}, last: Record<number, string> = {}, total: Record<number, number> = {};
  for (const o of orders ?? []) {
    if (o.status === "cancelado") continue;
    const m = mesDe(o.created_at), h = hist[m];
    total[o.store_id] = (total[o.store_id] ?? 0) + 1;
    if (!last[o.store_id] || o.created_at > last[o.store_id]) last[o.store_id] = o.created_at;
    if (h) { h.pedidos++; if (o.pay_status === "pago") { h.vendas += o.total_cents; h.taxa += o.platform_fee_cents ?? 0; } }
    if (m === mes) { const p = (perMes[o.store_id] ??= { n: 0, v: 0, fee: 0 }); p.n++; if (o.pay_status === "pago") { p.v += o.total_cents; p.fee += o.platform_fee_cents ?? 0; } }
  }
  for (const p of plans ?? []) { const h = hist[mesDe(p.created_at)]; if (h && pago(p.status)) h.ass += p.amount_cents; }
  for (const s of stores ?? []) { const h = hist[mesDe(s.created_at)]; if (h) h.lojas++; }
  const totalAss = (plansAll ?? []).filter((p: any) => pago(p.status)).reduce((a: number, p: any) => a + p.amount_cents, 0);
  const totalTaxa = Object.values(hist).reduce((a, h) => a + h.taxa, 0);

  const byOwner: Record<string, any[]> = {};
  // A receita mensal projetada usa o último valor efetivamente contratado.
  const lastPlan: Record<number, { amount_cents: number; created_at: string }> = {};
  for (const p of plans || []) if (pago(p.status) && (!lastPlan[p.store_id] || lastPlan[p.store_id].created_at < p.created_at)) lastPlan[p.store_id] = p;
  let mrr = 0;
  const lojas = (stores ?? []).map((s: any) => {
    const c = s.config || {}, P = planState(s);
    const tier = max(s) ? "Max" : essencial(s) ? "Essencial" : null;
    if (tier) {
      const price = lastPlan[s.id]?.amount_cents || (tier === "Max" ? PLAN_PRICES.max : PLAN_PRICES.essencial);
      mrr += [39000, PLAN_PRICES.max * 10, PLAN_PRICES.essencial * 10].includes(price) ? price / 12 : price;
    }
    const l = {
      id: s.id, owner: s.owner_id, slug: s.slug, nome: c.nome || s.name || "Loja", dono: c.dono || "", cidade: c.cidade || s.city || "",
      segmento: c.segmento || s.segment || "", tipo: tipoDe(c), whatsapp: String(s.whatsapp || c.whatsapp || "").replace(/\D/g, ""),
      logo: typeof c.logo?.img === "string" && !c.logo.img.startsWith("data:") ? c.logo.img : "",
      produtos: Array.isArray(c.prods) ? c.prods.length : 0, recebe: c.receb?.mpOk ? "Mercado Pago" : c.receb?.chave?.v ? "Pix na chave" : "Não configurado",
      plano: P.st, tier, venc: P.venc || null, testeFim: P.testeFim, cartao: c.sub?.status === "authorized",
      criada: s.created_at, ultimoPedido: last[s.id] ?? null, pedidosTotal: total[s.id] ?? 0, mes: perMes[s.id] ?? { n: 0, v: 0, fee: 0 },
      reviewRequest: c.marketing?.reviewRequest ?? null,
      food3dWait: c.food3dWait ?? null,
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
  const ativos = cnt("pago") + cnt("atrasado");
  const hM = hist[mes], hA = hist[mesAnt];
  return {
    contas, lojas,
    historico: meses.map((m) => ({ mes: m, ...hist[m], ganho: hist[m].ass + hist[m].taxa })),
    totals: {
      contas: contas.length, semLoja: contas.filter((c: any) => !c.lojas.length).length, lojas: lojas.length,
      pagantes: cnt("pago"), atrasadas: cnt("atrasado"), teste: cnt("teste"), expiradas: cnt("expirado"), cartao: lojas.filter((l: any) => l.cartao).length,
      ganhoMes: hM.ass + hM.taxa, ganhoMesAnt: hA.ass + hA.taxa, assMes: hM.ass, taxaMes: hM.taxa, vendasMes: hM.vendas, pedidosMes: hM.pedidos,
      ganhoTotal: totalAss + totalTaxa, mrr: Math.round(mrr), ano: Math.round(mrr * 12),
      conversao: lojas.length ? Math.round((ativos / lojas.length) * 100) : 0,
    },
  };
}

export async function darDias(db: any, storeId: number, dias: number) {
  const n = Math.max(-365, Math.min(365, Math.round(dias || 0)));
  if (!n) throw new Error("Informe quantos dias.");
  const { data: s } = await db.from("stores").select("id, plan, plan_paid_until").eq("id", storeId).maybeSingle();
  if (!s) throw new Error("Loja não encontrada.");
  const base = Math.max(Date.now(), s.plan_paid_until ? new Date(s.plan_paid_until).getTime() : 0);
  const { error } = await db.from("stores").update({ plan: max(s) ? "profissional" : "essencial", plan_status: "ativo", plan_paid_until: new Date(base + n * 864e5).toISOString() }).eq("id", s.id);
  if (error) throw error;
}

export async function excluirConta(db: any, uid: string) {
  const { data: ss } = await db.from("stores").select("id").eq("owner_id", uid);
  const ids = (ss ?? []).map((s: any) => s.id);
  if (ids.length) {
    for (const tb of ["cash_moves", "cash_sessions", "plan_payments", "orders", "products"]) {
      const { error } = await db.from(tb).delete().in("store_id", ids);
      if (error && !/column|does not exist/i.test(error.message)) throw new Error(`Erro ao apagar ${tb}: ${error.message}`);
    }
    const { error } = await db.from("stores").delete().in("id", ids);
    if (error) throw new Error("Erro ao apagar a loja: " + error.message);
  }
  await db.from("profiles").delete().eq("id", uid);
  const r = await db.auth.admin.deleteUser(uid);
  if (r.error && !/not found/i.test(r.error.message)) throw new Error("Erro ao apagar o login: " + r.error.message);
  return ids.length;
}
