/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireStore, errorResponse, HttpError } from "@/lib/auth";
import { mutateConfig } from "@/lib/app/mutateConfig";
import { publicModelUrl } from "@/lib/app/model3d";

export const maxDuration = 60;
const BASE = "https://api.meshy.ai/openapi/v2";
const active = new Set(["preparando", "aguardando", "processando", "importando"]);
const pick = (cfg: any, id: string) => cfg.prods?.find((p: any) => String(p.id) === id);
const result = (job: any) => job ? { status: job.status, progress: job.progress ?? 0, modelUrl: job.modelUrl || null, error: job.error || null, startedAt: job.startedAt } : null;

function key() {
  if (!process.env.MESHY_API_KEY) throw new HttpError(503, "A geração 3D ainda precisa ser ativada pela MINHAVIT. Suas fotos não foram enviadas nem cobradas.");
  return process.env.MESHY_API_KEY;
}
async function meshy(path: string, options?: RequestInit) {
  const response = await fetch(BASE + path, { ...options, headers: { Authorization: `Bearer ${key()}`, ...(options?.body ? { "Content-Type": "application/json" } : {}) }, cache: "no-store", signal: AbortSignal.timeout(20000) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new HttpError(response.status === 402 ? 503 : 502, response.status === 402 ? "Os créditos de geração 3D da MINHAVIT acabaram. Nenhum novo modelo foi criado." : response.status === 429 ? "A geração está ocupada. Aguarde alguns minutos." : "O processador 3D não aceitou a solicitação. Confira as fotos e tente de novo.");
  return data;
}
function image(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 1_100_000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(raw)) throw new HttpError(400, "Envie fotos JPG de até 800 KB cada.");
  const buf = Buffer.from(raw.slice("data:image/jpeg;base64,".length), "base64");
  if (buf.length < 1024 || buf.length > 800_000 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) throw new HttpError(400, "Uma foto está inválida. Selecione-a novamente.");
  return raw;
}
function sameOrigin(req: Request) {
  if (req.headers.get("origin") !== new URL(req.url).origin) throw new HttpError(403, "Solicitação não permitida.");
}

export async function POST(req: Request) {
  let lock = "", productId = "", storeId = 0, db: any, submitted = false;
  try {
    sameOrigin(req); key();
    const auth = await requireStore(); db = auth.db; storeId = auth.store.id;
    const body = await req.json(); productId = String(body?.productId || "");
    if (!productId || productId.length > 80) throw new HttpError(400, "Salve o prato antes de criar o modelo 3D.");
    if (!Array.isArray(body.images) || body.images.length < 1 || body.images.length > 4) throw new HttpError(400, "Selecione de uma a quatro fotos da mesma comida.");
    const images = body.images.map(image);
    lock = randomUUID();
    await mutateConfig(db, storeId, (cfg) => {
      if (cfg.tipo !== "comida") throw new HttpError(400, "A geração 3D está disponível para pratos e bebidas.");
      const p = pick(cfg, productId);
      if (!p) throw new HttpError(404, "Salve este prato primeiro e abra a edição novamente.");
      if (p.modelJob && active.has(p.modelJob.status) && Date.now() - Date.parse(p.modelJob.startedAt) < 60 * 60_000) throw new HttpError(409, "Já existe uma geração em andamento para este prato.");
      if (cfg.prods.some((x: any) => x.id !== p.id && x.modelJob && active.has(x.modelJob.status) && Date.now() - Date.parse(x.modelJob.startedAt) < 60 * 60_000)) throw new HttpError(409, "Aguarde a geração em andamento nesta loja terminar.");
      const now = Date.now();
      cfg.food3dUsage = (cfg.food3dUsage || []).filter((t: number) => t > now - 86400000);
      if (cfg.food3dUsage.length >= 1) throw new HttpError(429, "Limite inicial de uma geração por loja a cada 24 horas. Tente novamente amanhã.");
      cfg.food3dUsage.push(now);
      p.modelJob = { lock, status: "preparando", progress: 0, startedAt: new Date(now).toISOString() };
      return cfg;
    });
    submitted = true;
    const task = await meshy("/multi-image-to-3d", { method: "POST", body: JSON.stringify({ image_urls: images, ai_model: "latest", should_texture: true, texture_model: "meshy-7", target_formats: ["glb"], image_enhancement: true, auto_size: true, origin_at: "bottom" }) });
    if (!/^[a-zA-Z0-9-]{10,80}$/.test(String(task.id || ""))) throw new Error("A geração foi enviada, mas o serviço não retornou um identificador válido. Contate o suporte antes de tentar novamente.");
    await mutateConfig(db, storeId, (cfg) => { const p = pick(cfg, productId); if (!p || p.modelJob?.lock !== lock) return cfg; p.modelJob = { ...p.modelJob, id: task.id, status: "aguardando" }; return cfg; });
    return NextResponse.json({ job: { status: "aguardando", progress: 0 } });
  } catch (error) {
    if (lock && db && storeId) await mutateConfig(db, storeId, (cfg) => {
      const p = pick(cfg, productId);
      if (p?.modelJob?.lock === lock && p.modelJob.status === "preparando") {
        const definiteRejection = error instanceof HttpError;
        p.modelJob = { ...p.modelJob, status: "falhou", error: submitted && !definiteRejection ? "A solicitação pode ter sido enviada, mas não foi possível acompanhar. Contate o suporte antes de repetir." : error instanceof Error ? error.message : "Falha na geração." };
        if (!submitted || definiteRejection) cfg.food3dUsage = (cfg.food3dUsage || []).filter((t: number) => t !== Date.parse(p.modelJob.startedAt));
      }
      return cfg;
    }).catch(() => {});
    return errorResponse(error);
  }
}

async function downloadGLB(raw: unknown) {
  if (typeof raw !== "string") throw new Error("O serviço não retornou um modelo GLB.");
  const u = new URL(raw);
  if (u.protocol !== "https:" || u.username || u.password || !(u.hostname === "meshy.ai" || u.hostname.endsWith(".meshy.ai"))) throw new Error("O endereço do modelo gerado é inválido.");
  const response = await fetch(u, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(30000) });
  if (!response.ok || Number(response.headers.get("content-length") || 0) > 25_000_000 || !response.body) throw new Error("O modelo gerado excedeu 25 MB ou não pôde ser baixado.");
  const reader = response.body.getReader(), chunks: Uint8Array[] = []; let size = 0;
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.byteLength;
    if (size > 25_000_000) { await reader.cancel(); throw new Error("O modelo gerado excedeu 25 MB."); }
    chunks.push(value);
  }
  const buffer = Buffer.concat(chunks.map((x) => Buffer.from(x)));
  if (buffer.length < 20 || buffer.toString("ascii", 0, 4) !== "glTF" || buffer.readUInt32LE(4) !== 2 || buffer.readUInt32LE(8) !== buffer.length) throw new Error("O arquivo 3D recebido está incompleto.");
  return buffer;
}

export async function GET(req: Request) {
  try {
    const { store, db } = await requireStore();
    const productId = new URL(req.url).searchParams.get("productId") || "";
    const job = pick(store.config, productId)?.modelJob;
    if (!job) return NextResponse.json({ configured: !!process.env.MESHY_API_KEY, job: null });
    if (["pronto", "falhou"].includes(job.status)) return NextResponse.json({ configured: !!process.env.MESHY_API_KEY, job: result(job) });
    if (job.status === "preparando" || job.status === "importando" && Date.now() - Date.parse(job.importAt || job.startedAt) < 120000) return NextResponse.json({ configured: true, job: result(job) });
    if (!/^[a-zA-Z0-9-]{10,80}$/.test(job.id || "")) return NextResponse.json({ configured: true, job: result(job) });
    const task = await meshy("/tasks/" + encodeURIComponent(job.id));
    if (task.status === "FAILED" || task.status === "CANCELED") {
      const cfg = await mutateConfig(db, store.id, (cfg) => { const p = pick(cfg, productId); if (p?.modelJob?.id === job.id) p.modelJob = { ...p.modelJob, status: "falhou", error: "Não foi possível gerar este modelo. Tente fotos mais nítidas, com a comida isolada." }; return cfg; });
      return NextResponse.json({ configured: true, job: result(pick(cfg, productId)?.modelJob) });
    }
    if (task.status !== "SUCCEEDED") {
      const cfg = await mutateConfig(db, store.id, (cfg) => { const p = pick(cfg, productId); if (p?.modelJob?.id === job.id) p.modelJob = { ...p.modelJob, status: task.status === "IN_PROGRESS" ? "processando" : "aguardando", progress: Math.max(0, Math.min(99, Number(task.progress) || 0)) }; return cfg; });
      return NextResponse.json({ configured: true, job: result(pick(cfg, productId)?.modelJob) });
    }
    const locked = await mutateConfig(db, store.id, (cfg) => { const p = pick(cfg, productId); if (p?.modelJob?.id === job.id && p.modelJob.status !== "pronto") p.modelJob = { ...p.modelJob, status: "importando", progress: 99, importAt: new Date().toISOString() }; return cfg; });
    if (pick(locked, productId)?.modelJob?.status === "pronto") return NextResponse.json({ configured: true, job: result(pick(locked, productId).modelJob) });
    try {
      const buffer = await downloadGLB(task.output?.model_urls?.glb);
      const path = `lojas/${store.id}/${Date.now()}-${randomBytes(4).toString("hex")}.glb`;
      const { error } = await db.storage.from("public").upload(path, buffer, { contentType: "model/gltf-binary", upsert: false });
      if (error) throw error;
      const { data } = db.storage.from("public").getPublicUrl(path);
      if (!publicModelUrl(data.publicUrl, store.id)) throw new Error("URL do modelo inválida.");
      const cfg = await mutateConfig(db, store.id, (cfg) => { const p = pick(cfg, productId); if (p?.modelJob?.id === job.id) p.modelJob = { ...p.modelJob, status: "pronto", progress: 100, modelUrl: data.publicUrl }; return cfg; });
      return NextResponse.json({ configured: true, job: result(pick(cfg, productId)?.modelJob) });
    } catch (e) {
      const cfg = await mutateConfig(db, store.id, (cfg) => { const p = pick(cfg, productId); if (p?.modelJob?.id === job.id) p.modelJob = { ...p.modelJob, status: "erro_importacao", error: "O 3D foi gerado, mas não pôde ser salvo. Toque em atualizar para tentar novamente." }; return cfg; });
      return NextResponse.json({ configured: true, job: result(pick(cfg, productId)?.modelJob) });
    }
  } catch (e) { return errorResponse(e); }
}
