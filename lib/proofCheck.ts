import "server-only";
import { getVercelOidcToken } from "@vercel/oidc";

const MODEL = "google/gemini-3.5-flash-lite";
type Read = { isPixReceipt: boolean; amountBRL: number | null; paidAtISO: string | null; receiverName: string | null; receiverKey: string | null };
const norm = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9@.+]/g, "");

async function gatewayToken() {
  if (process.env.AI_GATEWAY_API_KEY) return process.env.AI_GATEWAY_API_KEY;
  try { return await getVercelOidcToken(); } catch { return null; }
}

/** Lê o comprovante com IA e confere valor, data e recebedor. Se bater, marca o pedido como pago. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function checkProof(db: any, orderId: number) {
  const { data: o } = await db.from("orders").select("*").eq("id", orderId).single();
  const { data: s } = await db.from("stores").select("name, pix_key, pix_name").eq("id", o.store_id).single();
  if (!o?.proof_url) return { verdict: "sem_comprovante" };
  const token = await gatewayToken();
  if (!token) return { verdict: "manual", reasons: ["Conferência automática indisponível. Confira no seu banco."] };

  const file = await db.storage.from("comprovantes").download(o.proof_url);
  if (file.error) return { verdict: "manual" };
  const buf = Buffer.from(await file.data.arrayBuffer());
  const mime = file.data.type || (o.proof_url.endsWith(".pdf") ? "application/pdf" : "image/jpeg");
  const part = mime === "application/pdf"
    ? { type: "file", file: { filename: "comprovante.pdf", file_data: `data:application/pdf;base64,${buf.toString("base64")}` } }
    : { type: "image_url", image_url: { url: `data:${mime};base64,${buf.toString("base64")}` } };

  let read: Read | null = null;
  try {
    const r = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL, temperature: 0,
        messages: [{ role: "user", content: [{ type: "text", text: "Leia este comprovante de Pix brasileiro. Responda só com JSON. amountBRL = valor pago em reais (número). paidAtISO = data e hora do pagamento em ISO 8601 com fuso -03:00. receiverName = nome de quem RECEBEU. receiverKey = chave Pix de quem recebeu, se aparecer. isPixReceipt = true só se for mesmo um comprovante de Pix concluído." }, part] }],
        response_format: { type: "json_schema", json_schema: { name: "pix", strict: true, schema: { type: "object", additionalProperties: false, required: ["isPixReceipt", "amountBRL", "paidAtISO", "receiverName", "receiverKey"], properties: { isPixReceipt: { type: "boolean" }, amountBRL: { type: ["number", "null"] }, paidAtISO: { type: ["string", "null"] }, receiverName: { type: ["string", "null"] }, receiverKey: { type: ["string", "null"] } } } } },
      }),
    });
    const j = await r.json();
    const txt = j?.choices?.[0]?.message?.content ?? "";
    read = JSON.parse(String(txt).replace(/^```(json)?|```$/g, "").trim());
  } catch (e) { console.error("proofCheck", e); }
  if (!read) { const pc = { verdict: "manual", reasons: ["Não consegui ler o comprovante. Confira no seu banco."] }; await db.from("orders").update({ proof_check: pc }).eq("id", o.id); return pc; }

  const reasons: string[] = [];
  if (!read.isPixReceipt) reasons.push("Não parece um comprovante de Pix");
  if (read.amountBRL === null || Math.abs(Math.round(read.amountBRL * 100) - o.total_cents) > 1) reasons.push(`Valor diferente (${read.amountBRL ?? "?"})`);
  const t = read.paidAtISO ? new Date(read.paidAtISO).getTime() : NaN;
  if (!Number.isFinite(t) || t < new Date(o.created_at).getTime() - 10 * 60000 || t > Date.now() + 10 * 60000) reasons.push("Data/hora não bate com o pedido");
  const nameOk = !!read.receiverName && !!s?.pix_name && (norm(read.receiverName).includes(norm(s.pix_name).slice(0, 8)) || norm(s.pix_name).includes(norm(read.receiverName).slice(0, 8)));
  const keyOk = !!read.receiverKey && !!s?.pix_key && norm(read.receiverKey).replace(/\D/g, "").slice(-6) === norm(s.pix_key).replace(/\D/g, "").slice(-6) && /\d/.test(s.pix_key);
  if (!nameOk && !keyOk) reasons.push("Recebedor não confere");
  if (read.paidAtISO) {
    const { data: dup } = await db.from("orders").select("id").eq("store_id", o.store_id).neq("id", o.id).contains("proof_check", { read: { paidAtISO: read.paidAtISO, amountBRL: read.amountBRL } }).limit(1);
    if (dup?.length) reasons.push("Comprovante já usado em outro pedido");
  }
  const verdict = reasons.length ? "suspeito" : "ok";
  const pc = { verdict, reasons, read, model: MODEL, at: new Date().toISOString() };
  const patch: Record<string, unknown> = { proof_check: pc };
  if (verdict === "ok" && o.pay_status !== "pago") { patch.pay_status = "pago"; patch.paid_at = new Date().toISOString(); patch.paid_late = o.pay_status === "expirado"; }
  await db.from("orders").update(patch).eq("id", o.id);
  return pc;
}
