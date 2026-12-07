import { appShell, html } from "@/lib/app/shell";
import { GET as getOrder } from "@/app/api/app/pedido/[token]/route";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const r = await getOrder(req, ctx);
  if (!r.ok) return html(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pedido não encontrado</title></head><body style="font-family:system-ui;padding:40px;text-align:center"><h1>Pedido não encontrado</h1><a href="/">Mypeddi</a></body></html>`, 404);
  const data = await r.json();
  return html(appShell({ title: `Pedido #${data.order.num} · ${data.store.nome} | Mypeddi`, mode: "pedido", data, hash: "#pedido", noindex: true }));
}
