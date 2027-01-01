import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { reqOk, dadosCentral, darDias, excluirConta } from "@/lib/central";
import { directReviewLink } from "@/lib/app/reviewLinks";
import { mutateConfig } from "@/lib/app/mutateConfig";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const no = () => NextResponse.json({ error: "Não encontrado" }, { status: 404 });
const err = (e: unknown) => NextResponse.json({ error: e instanceof Error ? e.message : "Erro" }, { status: 400 });

export async function GET(req: Request) {
  if (!reqOk(req)) return no();
  try {
    const db=adminDb();
    const [base,ps,cs,hs,rs]=await Promise.all([dadosCentral(db),db.from("mv_parceiros").select("*").order("aceite",{ascending:false}),db.from("mv_comissoes").select("*").order("criado",{ascending:false}),db.from("mv_historico").select("*").order("criado",{ascending:false}).limit(50),db.from("mv_indicacoes").select("loja,codigo")]);
    return NextResponse.json({...base,piloto:ps.error||cs.error||hs.error||rs.error?null:{parceiros:ps.data,comissoes:cs.data,historico:hs.data,indicacoes:rs.data}}, { headers: { "cache-control": "no-store" } }); } catch (e) { return err(e); }
}
export async function POST(req: Request) {
  if (!reqOk(req) || req.headers.get("origin") !== new URL(req.url).origin) return no();
  try {
    const b = await req.json().catch(() => ({}));
    if(b.acao==="parceiro"){
      const {error}=await adminDb().rpc("mv_revisar",{cod:String(b.codigo),item:b.item||null,destino:String(b.destino),motivo:String(b.motivo||"").slice(0,180)});
      if(error)throw error;
      return NextResponse.json({ok:true});
    }
    if (b.acao === "dias") { await darDias(adminDb(), Number(b.storeId), Number(b.dias)); return NextResponse.json({ ok: true }); }
    if (b.acao === "avaliacao_publicar") {
      const id = Number(b.storeId), reviewUrl = directReviewLink(b.reviewUrl);
      if (!Number.isSafeInteger(id) || id <= 0) return err(new Error("Loja inválida."));
      if (!reviewUrl) return err(new Error("Cole um link direto válido do Google."));
      const sentAt = new Date().toISOString();
      await mutateConfig(adminDb(), id, (cfg) => {
        const previous=cfg.marketing?.reviewRequest;
        if (!previous || previous.requestedAt !== b.requestedAt || (previous.status !== "pendente" && !(previous.status==="enviado"&&!previous.reviewUrl))) {
          throw new Error("A solicitação mudou. Atualize a página antes de publicar.");
        }
        cfg.marketing.reviewRequest = { ...previous, status: "enviado", reviewUrl, sentAt };
        return cfg;
      });
      return NextResponse.json({ ok: true });
    }
    return err(new Error("Ação desconhecida."));
  } catch (e) { return err(e); }
}
export async function DELETE(req: Request) {
  if (!reqOk(req) || req.headers.get("origin") !== new URL(req.url).origin) return no();
  try {
    const b = await req.json().catch(() => ({}));
    if (!b.userId) return err(new Error("Conta não informada."));
    return NextResponse.json({ ok: true, lojas: await excluirConta(adminDb(), String(b.userId)) });
  } catch (e) { return err(e); }
}
